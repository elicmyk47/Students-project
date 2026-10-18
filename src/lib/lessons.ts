// Typy a popisky pro doučování – používá server i prohlížeč (žádný přístup k databázi).
import { dayFormat, timeFormat } from "@/lib/text";

export const LESSON_STATUS = {
  proposed: "PROPOSED",
  accepted: "ACCEPTED",
  declined: "DECLINED",
  cancelled: "CANCELLED",
} as const;

export type LessonStatus = (typeof LESSON_STATUS)[keyof typeof LESSON_STATUS];

export const LESSON_DURATIONS = [30, 45, 60, 90, 120];

export const LESSON_LIMITS = { topic: 300, place: 100 };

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
} as const;

type LessonRow = Omit<LessonDTO, "startsAt" | "endsAt" | "status"> & {
  startsAt: Date;
  endsAt: Date;
  status: string;
};

export function toLessonDTO(lesson: LessonRow): LessonDTO {
  return {
    ...lesson,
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
