// Typy a popisky pro doučování – používá server i prohlížeč (žádný přístup k databázi).
import { dayFormat, timeFormat } from "@/lib/text";
import { pragueParts } from "@/lib/time";

export const LESSON_STATUS = {
  proposed: "PROPOSED",
  accepted: "ACCEPTED",
  declined: "DECLINED",
  cancelled: "CANCELLED",
} as const;

export type LessonStatus = (typeof LESSON_STATUS)[keyof typeof LESSON_STATUS];

export const LESSON_DURATIONS = [30, 45, 60, 90, 120];

export const LESSON_LIMITS = { topic: 300, place: 100 };

// Opakované doučování: nejvýš tolik týdnů za sebou.
export const LESSON_REPEAT_MAX = 12;

const EVERY_WEEKDAY = [
  "každé pondělí",
  "každé úterý",
  "každou středu",
  "každý čtvrtek",
  "každý pátek",
  "každou sobotu",
  "každou neděli",
];

/** „každé úterý“ podle dne v týdnu daného termínu (v českém čase). */
export function everyWeekday(date: string | Date) {
  return EVERY_WEEKDAY[pragueParts(new Date(date)).weekday - 1];
}

/** Doučování tak, jak se posílá do prohlížeče. */
export type LessonDTO = {
  id: string;
  conversationId: string;
  proposerId: string;
  subject: { id: string; name: string };
  startsAt: string;
  endsAt: string;
  topic: string;
  place: string;
  status: LessonStatus;
  learnerId: string; // doučovaný v konverzaci – jen on dává palec nahoru
  thumbsUp: boolean;
  seriesId: string | null; // opakované doučování: stejné u všech termínů série
};

export const lessonSelect = {
  id: true,
  conversationId: true,
  proposerId: true,
  subject: { select: { id: true, name: true } },
  startsAt: true,
  endsAt: true,
  topic: true,
  place: true,
  status: true,
  thumbsUp: true,
  seriesId: true,
  conversation: { select: { learnerId: true } },
} as const;

type LessonRow = Omit<LessonDTO, "startsAt" | "endsAt" | "status" | "learnerId"> & {
  startsAt: Date;
  endsAt: Date;
  status: string;
  conversation: { learnerId: string };
};

export function toLessonDTO({ conversation, ...lesson }: LessonRow): LessonDTO {
  return {
    ...lesson,
    learnerId: conversation.learnerId,
    startsAt: lesson.startsAt.toISOString(),
    endsAt: lesson.endsAt.toISOString(),
    status: lesson.status as LessonStatus,
  };
}

/** "Matematika, středa 22. října 14:15–15:15" */
export function describeLesson(lesson: { subject: { name: string }; startsAt: string | Date; endsAt: string | Date }) {
  const start = new Date(lesson.startsAt);
  const end = new Date(lesson.endsAt);
  return `${lesson.subject.name}, ${dayFormat.format(start)} ${timeFormat.format(start)}–${timeFormat.format(end)}`;
}

/** "Matematika, každé úterý 14:00–15:00, 6× od středy 4. listopadu" – popis celé série. */
export function describeSeries(
  first: { subject: { name: string }; startsAt: string | Date; endsAt: string | Date },
  count: number,
) {
  if (count <= 1) return describeLesson(first);
  const start = new Date(first.startsAt);
  const end = new Date(first.endsAt);
  return `${first.subject.name}, ${everyWeekday(start)} ${timeFormat.format(start)}–${timeFormat.format(end)}, ${count}× od ${dayFormat.format(start)}`;
}
