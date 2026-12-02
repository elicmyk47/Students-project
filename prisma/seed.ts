import { PrismaClient } from "@prisma/client";
import { DEMO_CONVERSATIONS, DEMO_GROUPS, DEMO_PAST_LESSONS, DEMO_USERS } from "../src/lib/demo-data";
import { LESSON_STATUS, describeLesson, describeSeries } from "../src/lib/lessons";
import { addDays, nextOccurrence, pragueParts, pragueToDate, timeToMinutes } from "../src/lib/time";

// Použití:
//   npx prisma db seed                       jen seznam předmětů
//   npx prisma db seed -- --demo             + ukázkoví uživatelé a konverzace
//   npx prisma db seed -- --demo --reset     nejdřív smaže všechny uživatele a zprávy

const prisma = new PrismaClient();

const SUBJECTS: [name: string, slug: string][] = [
  ["Matematika", "matematika"],
  ["Český jazyk a literatura", "cesky-jazyk"],
  ["Anglický jazyk", "anglictina"],
  ["Německý jazyk", "nemcina"],
  ["Španělský jazyk", "spanelstina"],
  ["Fyzika", "fyzika"],
  ["Chemie", "chemie"],
  ["Biologie", "biologie"],
  ["Zeměpis", "zemepis"],
  ["Dějepis", "dejepis"],
  ["Základy společenských věd", "zsv"],
  ["Informatika", "informatika"],
  ["Hudební výchova", "hudebni-vychova"],
  ["Výtvarná výchova", "vytvarna-vychova"],
];

async function seedSubjects() {
  for (const [index, [name, slug]] of SUBJECTS.entries()) {
    await prisma.subject.upsert({
      where: { slug },
      update: { name, order: index },
      create: { name, slug, order: index },
    });
  }
  // Předměty, které ze seznamu zmizely, smažeme (i u doučovatelů, kteří je měli).
  const { count } = await prisma.subject.deleteMany({
    where: { slug: { notIn: SUBJECTS.map(([, slug]) => slug) } },
  });
  if (count > 0) console.log(`Odebrané předměty: ${count}`);
  console.log(`Předměty: ${SUBJECTS.length}`);
}

async function seedDemo() {
  const ids = new Map<string, string>();

  for (const demo of DEMO_USERS) {
    const data = {
      name: demo.name,
      grade: demo.grade,
      bio: demo.bio,
      isLearner: demo.isLearner,
      isTutor: demo.isTutor,
      isTeacher: demo.isTeacher ?? false,
      teachesIndividually: demo.teachesIndividually ?? true,
      teachesGroups: demo.teachesGroups ?? false,
    };
    const user = await prisma.user.upsert({
      where: { email: demo.email },
      update: data,
      create: { email: demo.email, ...data },
    });
    ids.set(demo.email, user.id);

    const subjects = await prisma.subject.findMany({ where: { slug: { in: demo.subjects ?? [] } } });
    await prisma.tutorSubject.deleteMany({ where: { userId: user.id } });
    await prisma.tutorSubject.createMany({
      data: subjects.map((s) => ({ userId: user.id, subjectId: s.id })),
    });

    await prisma.availabilitySlot.deleteMany({ where: { userId: user.id } });
    await prisma.availabilitySlot.createMany({
      data: demo.free.map(([weekday, from, to]) => ({
        userId: user.id,
        weekday,
        startMinute: timeToMinutes(from)!,
        endMinute: timeToMinutes(to)!,
      })),
    });
  }

  const subjectIds = new Map((await prisma.subject.findMany()).map((s) => [s.slug, s.id]));
  const now = Date.now();
  const minutesAgo = (minutes: number) => new Date(now - minutes * 60_000);
  const beforeEverything = minutesAgo(30 * 24 * 60);

  for (const demo of DEMO_CONVERSATIONS) {
    const learnerId = ids.get(demo.learner)!;
    const tutorId = ids.get(demo.tutor)!;
    const lastMessageAt = minutesAgo(Math.min(...demo.messages.map((m) => m.minutesAgo)));

    // Konverzaci vždy vytvoříme znovu, aby demo začínalo ve stejném stavu.
    await prisma.conversation.deleteMany({ where: { learnerId, tutorId } });
    const conversation = await prisma.conversation.create({
      data: {
        learnerId,
        tutorId,
        createdAt: minutesAgo(Math.max(...demo.messages.map((m) => m.minutesAgo))),
        lastMessageAt,
        learnerLastReadAt: demo.learnerHasRead ? new Date(now) : beforeEverything,
        tutorLastReadAt: demo.tutorHasRead ? new Date(now) : beforeEverything,
      },
    });

    let lastLesson: { id: string; subject: { name: string }; startsAt: Date; endsAt: Date } | null = null;

    let lastRepeat = 1;
    for (const m of demo.messages) {
      const senderId = m.from === "learner" ? learnerId : tutorId;
      const createdAt = minutesAgo(m.minutesAgo);

      if ("lesson" in m) {
        // Opakované doučování (`repeat` týdnů) = jeden termín za týden se stejným seriesId.
        const repeat = m.lesson.repeat ?? 1;
        const seriesId = repeat > 1 ? crypto.randomUUID() : null;
        const first = nextOccurrence(m.lesson.weekday, timeToMinutes(m.lesson.time)!);
        const firstDay = pragueParts(first);
        for (let i = 0; i < repeat; i++) {
          const startsAt = pragueToDate(addDays(firstDay, 7 * i), timeToMinutes(m.lesson.time)!);
          const created = await prisma.lesson.create({
            data: {
              conversationId: conversation.id,
              proposerId: senderId,
              subjectId: subjectIds.get(m.lesson.subject)!,
              startsAt,
              endsAt: new Date(startsAt.getTime() + m.lesson.duration * 60_000),
              topic: m.lesson.topic,
              place: m.lesson.place,
              status: m.lesson.accepted ? LESSON_STATUS.accepted : LESSON_STATUS.proposed,
              seriesId,
              createdAt,
            },
            select: { id: true, subject: { select: { name: true } }, startsAt: true, endsAt: true },
          });
          if (i === 0) lastLesson = created;
        }
        lastRepeat = repeat;
        await prisma.message.create({
          data: {
            conversationId: conversation.id,
            senderId,
            body: `Návrh doučování: ${describeSeries(lastLesson!, repeat)}`,
            lessonId: lastLesson!.id,
            createdAt,
          },
        });
      } else {
        const body =
          "confirmsLesson" in m ? `Doučování potvrzeno: ${describeSeries(lastLesson!, lastRepeat)}` : m.text;
        await prisma.message.create({ data: { conversationId: conversation.id, senderId, body, createdAt } });
      }
    }
  }

  // Proběhlá doučování s palci nahoru – každá dvojice dostane krátkou konverzaci.
  const today = pragueParts(new Date(now));
  const pastAt = (daysAgo: number, time: string) => pragueToDate(addDays(today, -daysAgo), timeToMinutes(time)!);
  const pastPairs = new Map<string, typeof DEMO_PAST_LESSONS>();
  for (const l of DEMO_PAST_LESSONS) {
    const key = `${l.learner}|${l.tutor}`;
    pastPairs.set(key, [...(pastPairs.get(key) ?? []), l]);
  }
  for (const [key, list] of pastPairs) {
    const [learnerEmail, tutorEmail] = key.split("|");
    const learnerId = ids.get(learnerEmail)!;
    const tutorId = ids.get(tutorEmail)!;
    const sorted = [...list].sort((a, b) => b.daysAgo - a.daysAgo);
    const first = pastAt(sorted[0].daysAgo + 2, "18:00");
    const last = pastAt(sorted.at(-1)!.daysAgo, "20:00");

    await prisma.conversation.deleteMany({ where: { learnerId, tutorId } });
    const conversation = await prisma.conversation.create({
      data: { learnerId, tutorId, createdAt: first, lastMessageAt: last, learnerLastReadAt: new Date(now), tutorLastReadAt: new Date(now) },
    });
    const message = (senderId: string, body: string, createdAt: Date, lessonId?: string) =>
      prisma.message.create({ data: { conversationId: conversation.id, senderId, body, createdAt, lessonId } });

    await message(learnerId, `Ahoj, šlo by doučování? Potřebuju pomoct: ${sorted[0].topic.toLowerCase()}.`, first);
    await message(tutorId, "Jasně, pošlu ti návrh termínu.", new Date(first.getTime() + 20 * 60_000));
    for (const l of sorted) {
      const startsAt = pastAt(l.daysAgo, l.time);
      const proposedAt = pastAt(l.daysAgo + 2, "19:00");
      const lesson = await prisma.lesson.create({
        data: {
          conversationId: conversation.id,
          proposerId: tutorId,
          subjectId: subjectIds.get(l.subject)!,
          startsAt,
          endsAt: new Date(startsAt.getTime() + l.duration * 60_000),
          topic: l.topic,
          place: "Školní knihovna",
          status: LESSON_STATUS.accepted,
          thumbsUp: l.thumbsUp,
          createdAt: proposedAt,
        },
        select: { id: true, subject: { select: { name: true } }, startsAt: true, endsAt: true },
      });
      await message(tutorId, `Návrh doučování: ${describeLesson(lesson)}`, proposedAt, lesson.id);
      await message(learnerId, `Doučování potvrzeno: ${describeLesson(lesson)}`, new Date(proposedAt.getTime() + 30 * 60_000));
    }
    await message(learnerId, "Díky moc, hodně to pomohlo!", last);
  }

  // Skupinová doučování (staré skupiny demo doučovatelů nejdřív smažeme).
  const groupTutorIds = [...new Set(DEMO_GROUPS.map((g) => ids.get(g.tutor)!))];
  await prisma.groupSession.deleteMany({ where: { tutorId: { in: groupTutorIds } } });
  for (const g of DEMO_GROUPS) {
    const startsAt =
      "weekday" in g.when ? nextOccurrence(g.when.weekday, timeToMinutes(g.time)!) : pastAt(g.when.daysAgo, g.time);
    await prisma.groupSession.create({
      data: {
        tutorId: ids.get(g.tutor)!,
        subjectId: subjectIds.get(g.subject)!,
        startsAt,
        endsAt: new Date(startsAt.getTime() + g.duration * 60_000),
        topic: g.topic,
        place: g.place,
        capacity: g.capacity,
        participants: {
          create: g.participants.map((p) => ({ userId: ids.get(p.email)!, thumbsUp: p.thumbsUp ?? false })),
        },
      },
    });
  }

  console.log(
    `Ukázkoví uživatelé: ${DEMO_USERS.length}, konverzace: ${DEMO_CONVERSATIONS.length + pastPairs.size}, skupiny: ${DEMO_GROUPS.length}`,
  );
}

async function main() {
  if (process.argv.includes("--reset")) {
    // Zprávy a předměty doučovatelů se smažou kaskádově spolu s uživateli.
    const { count } = await prisma.user.deleteMany();
    console.log(`Smazáno uživatelů: ${count}`);
  }

  await seedSubjects();
  if (process.argv.includes("--demo")) await seedDemo();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
