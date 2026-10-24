// Data pro „Můj kalendář“: individuální doučování i skupiny v jednom seznamu (jen na serveru).
import { db } from "@/lib/db";
import { GROUP_STATUS } from "@/lib/groups";
import { LESSON_STATUS } from "@/lib/lessons";

export type CalendarEvent = {
  key: string;
  kind: "lesson" | "group";
  href: string;
  startsAt: Date;
  endsAt: Date;
  subject: string;
  topic: string;
  place: string;
  proposed: boolean; // individuální návrh, který ještě nikdo nepotvrdil
  label: string; // s kým, např. „Doučuje tě: Jana Nováková“
};

const lessonInclude = {
  subject: { select: { name: true } },
  conversation: {
    select: { learnerId: true, tutorId: true, learner: { select: { name: true } }, tutor: { select: { name: true } } },
  },
};

const groupInclude = {
  subject: { select: { name: true } },
  tutor: { select: { name: true } },
  _count: { select: { participants: true } },
};

function mine(userId: string) {
  return { OR: [{ learnerId: userId }, { tutorId: userId }] };
}

function myGroups(userId: string) {
  return { OR: [{ tutorId: userId }, { participants: { some: { userId } } }] };
}

/**
 * Události uživatele, které začínají v daném období.
 * `acceptedOnly` vynechá individuální návrhy, které ještě nikdo nepotvrdil.
 */
export async function getCalendarEvents(
  userId: string,
  range: { from: Date; to?: Date },
  options: { acceptedOnly?: boolean; take?: number } = {},
): Promise<CalendarEvent[]> {
  const startsAt = { gte: range.from, ...(range.to && { lt: range.to }) };
  const statuses = options.acceptedOnly
    ? [LESSON_STATUS.accepted]
    : [LESSON_STATUS.proposed, LESSON_STATUS.accepted];

  const [lessons, groups] = await Promise.all([
    db.lesson.findMany({
      where: { startsAt, status: { in: statuses }, conversation: mine(userId) },
      include: lessonInclude,
      orderBy: { startsAt: "asc" },
      take: options.take,
    }),
    db.groupSession.findMany({
      where: { startsAt, status: GROUP_STATUS.active, ...myGroups(userId) },
      include: groupInclude,
      orderBy: { startsAt: "asc" },
      take: options.take,
    }),
  ]);

  const events: CalendarEvent[] = [
    ...lessons.map((l) => ({
      key: `lesson-${l.id}`,
      kind: "lesson" as const,
      href: `/zpravy/${l.conversationId}`,
      startsAt: l.startsAt,
      endsAt: l.endsAt,
      subject: l.subject.name,
      topic: l.topic,
      place: l.place,
      proposed: l.status === LESSON_STATUS.proposed,
      label:
        l.conversation.tutorId === userId
          ? `Doučuješ: ${l.conversation.learner.name}`
          : `Doučuje tě: ${l.conversation.tutor.name}`,
    })),
    ...groups.map((g) => ({
      key: `group-${g.id}`,
      kind: "group" as const,
      href: `/skupiny/${g.id}`,
      startsAt: g.startsAt,
      endsAt: g.endsAt,
      subject: g.subject.name,
      topic: g.topic,
      place: g.place,
      proposed: false,
      label:
        g.tutorId === userId
          ? `Vedeš skupinu (${g._count.participants}/${g.capacity})`
          : `Skupina – vede ${g.tutor.name}`,
    })),
  ].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());

  return options.take ? events.slice(0, options.take) : events;
}

/** Proběhlá doučování za poslední měsíc, která uživatel ještě neohodnotil palcem. */
export async function getUnratedSessions(userId: string) {
  const now = new Date();
  const monthAgo = new Date(now.getTime() - 30 * 24 * 3600_000);
  const ended = { endsAt: { lte: now, gte: monthAgo } };

  const [lessons, groups] = await Promise.all([
    db.lesson.findMany({
      where: { ...ended, status: LESSON_STATUS.accepted, thumbsUp: false, conversation: { learnerId: userId } },
      include: lessonInclude,
      orderBy: { startsAt: "desc" },
    }),
    db.groupParticipant.findMany({
      where: { userId, thumbsUp: false, groupSession: { ...ended, status: GROUP_STATUS.active } },
      include: { groupSession: { include: groupInclude } },
      orderBy: { groupSession: { startsAt: "desc" } },
    }),
  ]);

  return [
    ...lessons.map((l) => ({
      key: `lesson-${l.id}`,
      kind: "lesson" as const,
      id: l.id,
      startsAt: l.startsAt,
      subject: l.subject.name,
      tutor: l.conversation.tutor.name,
    })),
    ...groups.map(({ groupSession: g }) => ({
      key: `group-${g.id}`,
      kind: "group" as const,
      id: g.id,
      startsAt: g.startsAt,
      subject: g.subject.name,
      tutor: g.tutor.name,
    })),
  ].sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime());
}
