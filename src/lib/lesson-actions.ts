// Vytváření a změny stavu doučování (jen na serveru).
import type { Conversation, User } from "@prisma/client";
import { getConversationFor, postMessage } from "@/lib/conversations";
import { db } from "@/lib/db";
import {
  LESSON_DURATIONS,
  LESSON_LIMITS,
  LESSON_STATUS,
  LESSON_REPEAT_MAX,
  describeLesson,
  describeSeries,
  lessonSelect,
  toLessonDTO,
} from "@/lib/lessons";
import { addDays, parseDateKey, pragueToDate, timeToMinutes } from "@/lib/time";

type LessonDTO = ReturnType<typeof toLessonDTO>;
// `lessons` = všechny termíny série (u opakovaného doučování), aby je prohlížeč mohl aktualizovat najednou.
type Result = { error: string } | { lesson: LessonDTO; lessons?: LessonDTO[]; message?: unknown };

/** Předměty, ze kterých lze v konverzaci vybírat: předměty doučovatele, jinak všechny. */
export async function subjectsForConversation(conversation: Conversation) {
  const tutorSubjects = await db.subject.findMany({
    where: { tutors: { some: { userId: conversation.tutorId } } },
    orderBy: { order: "asc" },
    select: { id: true, name: true },
  });
  if (tutorSubjects.length > 0) return tutorSubjects;
  return db.subject.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } });
}

export type ProposeInput = {
  repeat?: unknown; // kolik týdnů za sebou (1 = jen jednou)
  subjectId?: unknown;
  date?: unknown;
  time?: unknown;
  duration?: unknown;
  topic?: unknown;
  place?: unknown;
};

export async function proposeLesson(user: User, conversation: Conversation, input: ProposeInput): Promise<Result> {
  const date = parseDateKey(String(input.date ?? ""));
  const minutes = timeToMinutes(String(input.time ?? ""));
  const duration = Number(input.duration);
  const topic = String(input.topic ?? "").trim();
  const place = String(input.place ?? "").trim();
  const repeat = input.repeat === undefined ? 1 : Number(input.repeat);

  if (!Number.isInteger(repeat) || repeat < 1 || repeat > LESSON_REPEAT_MAX)
    return { error: `Opakovat jde nejvýš ${LESSON_REPEAT_MAX}× za sebou.` };
  if (!date || minutes === null) return { error: "Vyber datum a čas." };
  if (!LESSON_DURATIONS.includes(duration)) return { error: "Neplatná délka doučování." };
  if (topic.length < 3) return { error: "Napiš, co přesně chceš probrat." };
  if (topic.length > LESSON_LIMITS.topic) return { error: "Popis je moc dlouhý." };
  if (place.length > LESSON_LIMITS.place) return { error: "Místo je moc dlouhé." };

  const tutor = await db.user.findUnique({ where: { id: conversation.tutorId } });
  if (tutor && !tutor.teachesIndividually)
    return { error: `${tutor.name} doučuje jen ve skupině – podívej se na skupiny.` };

  const subjects = await subjectsForConversation(conversation);
  const subject = subjects.find((s) => s.id === input.subjectId);
  if (!subject) return { error: "Vyber předmět." };

  const startsAt = pragueToDate(date, minutes);
  if (startsAt.getTime() <= Date.now()) return { error: "Termín musí být v budoucnosti." };

  // Opakované doučování = jeden termín za každý týden, všechny se stejným seriesId.
  const seriesId = repeat > 1 ? crypto.randomUUID() : null;
  const lessons = await db.$transaction(
    Array.from({ length: repeat }, (_, i) =>
      db.lesson.create({
        data: {
          conversationId: conversation.id,
          proposerId: user.id,
          subjectId: subject.id,
          // Stejný čas v českém pásmu i přes změnu letního času.
          startsAt: pragueToDate(addDays(date, 7 * i), minutes),
          endsAt: new Date(pragueToDate(addDays(date, 7 * i), minutes).getTime() + duration * 60_000),
          topic,
          place,
          seriesId,
        },
        select: lessonSelect,
      }),
    ),
  );
  const first = lessons[0];
  const message = await postMessage(
    conversation,
    user.id,
    `Návrh doučování: ${describeSeries(first, lessons.length)}`,
    first.id,
  );
  return { lesson: toLessonDTO(first), lessons: lessons.map(toLessonDTO), message };
}

export type LessonAction = "accept" | "decline" | "cancel";

export async function changeLessonStatus(user: User, lessonId: string, action: unknown): Promise<Result> {
  const lesson = await db.lesson.findUnique({ where: { id: lessonId }, select: lessonSelect });
  const conversation = lesson && (await getConversationFor(lesson.conversationId, user.id));
  if (!lesson || !conversation) return { error: "Nenalezeno" };

  const isProposer = lesson.proposerId === user.id;
  const isFuture = lesson.startsAt.getTime() > Date.now();
  let status: string;
  let text: string;

  if (action === "accept" && lesson.status === LESSON_STATUS.proposed && !isProposer && isFuture) {
    status = LESSON_STATUS.accepted;
    text = "Doučování potvrzeno";
  } else if (action === "decline" && lesson.status === LESSON_STATUS.proposed && !isProposer) {
    status = LESSON_STATUS.declined;
    text = "Návrh doučování odmítnut";
  } else if (action === "cancel" && lesson.status === LESSON_STATUS.proposed && isProposer) {
    status = LESSON_STATUS.cancelled;
    text = "Návrh doučování stažen";
  } else if (action === "cancel" && lesson.status === LESSON_STATUS.accepted && isFuture) {
    status = LESSON_STATUS.cancelled;
    text = "Doučování zrušeno";
  } else {
    return { error: "Tuhle akci teď nejde provést." };
  }

  if (!lesson.seriesId) {
    const updated = await db.lesson.update({ where: { id: lesson.id }, data: { status }, select: lessonSelect });
    const message = await postMessage(conversation, user.id, `${text}: ${describeLesson(updated)}`);
    return { lesson: toLessonDTO(updated), message };
  }

  // Série: změna platí pro všechny termíny ve stejném stavu; u zrušení potvrzené série jen pro ty budoucí.
  const now = new Date();
  await db.lesson.updateMany({
    where: {
      seriesId: lesson.seriesId,
      status: lesson.status,
      ...((status === LESSON_STATUS.accepted || lesson.status === LESSON_STATUS.accepted) && { startsAt: { gt: now } }),
    },
    data: { status },
  });
  const series = await db.lesson.findMany({
    where: { seriesId: lesson.seriesId },
    select: lessonSelect,
    orderBy: { startsAt: "asc" },
  });
  const changed = series.filter((l) => l.status === status);
  const label = changed.length > 0 ? describeSeries(changed[0], changed.length) : describeLesson(lesson);
  const message = await postMessage(conversation, user.id, `${text}: ${label}`);
  const updated = series.find((l) => l.id === lesson.id)!;
  return { lesson: toLessonDTO(updated), lessons: series.map(toLessonDTO), message };
}

/**
 * Palec nahoru (nebo jeho zrušení). Dává ho jen doučovaný, a to až po skončení
 * potvrzeného doučování. Doučovatel nedostane žádnou zprávu – nic negativního.
 */
export async function setLessonThumbs(user: User, lessonId: string, value: boolean): Promise<Result> {
  const lesson = await db.lesson.findUnique({ where: { id: lessonId }, select: lessonSelect });
  if (!lesson || lesson.conversation.learnerId !== user.id) return { error: "Nenalezeno" };
  if (lesson.status !== LESSON_STATUS.accepted || lesson.endsAt.getTime() > Date.now())
    return { error: "Hodnotit jde až po skončení doučování." };

  const updated = await db.lesson.update({ where: { id: lesson.id }, data: { thumbsUp: value }, select: lessonSelect });
  return { lesson: toLessonDTO(updated) };
}
