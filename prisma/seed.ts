import { PrismaClient } from "@prisma/client";
import { DEMO_CONVERSATIONS, DEMO_USERS } from "../src/lib/demo-data";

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
      availability: demo.availability ?? "",
      isLearner: demo.isLearner,
      isTutor: demo.isTutor,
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
  }

  const now = Date.now();
  const minutesAgo = (minutes: number) => new Date(now - minutes * 60_000);
  const beforeEverything = minutesAgo(30 * 24 * 60);

  for (const demo of DEMO_CONVERSATIONS) {
    const learnerId = ids.get(demo.learner)!;
    const tutorId = ids.get(demo.tutor)!;
    const lastMessageAt = minutesAgo(Math.min(...demo.messages.map((m) => m.minutesAgo)));

    // Konverzaci vždy vytvoříme znovu, aby demo začínalo ve stejném stavu.
    await prisma.conversation.deleteMany({ where: { learnerId, tutorId } });
    await prisma.conversation.create({
      data: {
        learnerId,
        tutorId,
        createdAt: minutesAgo(Math.max(...demo.messages.map((m) => m.minutesAgo))),
        lastMessageAt,
        learnerLastReadAt: demo.learnerHasRead ? new Date(now) : beforeEverything,
        tutorLastReadAt: demo.tutorHasRead ? new Date(now) : beforeEverything,
        messages: {
          create: demo.messages.map((m) => ({
            senderId: m.from === "learner" ? learnerId : tutorId,
            body: m.text,
            createdAt: minutesAgo(m.minutesAgo),
          })),
        },
      },
    });
  }

  console.log(`Ukázkoví uživatelé: ${DEMO_USERS.length}, konverzace: ${DEMO_CONVERSATIONS.length}`);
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
