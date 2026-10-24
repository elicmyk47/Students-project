// Skupinové doučování (jen na serveru).
import type { Prisma, User } from "@prisma/client";
import { db } from "@/lib/db";
import { parseDateKey, pragueToDate, timeToMinutes } from "@/lib/time";

export const GROUP_STATUS = { active: "ACTIVE", cancelled: "CANCELLED" } as const;

export const GROUP_DURATIONS = [45, 60, 90, 120];
export const GROUP_CAPACITY = { min: 2, max: 20 };
export const GROUP_LIMITS = { topic: 300, place: 100 };

export const groupInclude = {
  subject: { select: { id: true, name: true, slug: true } },
  tutor: { select: { id: true, name: true, isTeacher: true } },
  participants: {
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: "asc" },
  },
} satisfies Prisma.GroupSessionInclude;

export type GroupWithDetails = Prisma.GroupSessionGetPayload<{ include: typeof groupInclude }>;

/** Nadcházející (neproběhlé) skupiny, volitelně jen z jednoho předmětu nebo od jednoho doučovatele. */
export function listUpcomingGroups(filter: { subjectSlug?: string; tutorId?: string } = {}) {
  return db.groupSession.findMany({
    where: {
      status: GROUP_STATUS.active,
      endsAt: { gt: new Date() },
      ...(filter.subjectSlug && { subject: { slug: filter.subjectSlug } }),
      ...(filter.tutorId && { tutorId: filter.tutorId }),
    },
    include: groupInclude,
    orderBy: { startsAt: "asc" },
  });
}

export function getGroup(id: string) {
  return db.groupSession.findUnique({ where: { id }, include: groupInclude });
}

export function canCreateGroups(user: User) {
  return user.isTutor && user.teachesGroups;
}

export type GroupInput = {
  subjectId: string;
  date: string;
  time: string;
  duration: number;
  capacity: number;
  topic: string;
  place: string;
};

/** Vytvoří skupinu; vrací chybu jako text, nebo id nové skupiny. */
export async function createGroup(user: User, input: GroupInput): Promise<{ error: string } | { id: string }> {
  if (!canCreateGroups(user)) return { error: "Skupiny může vypisovat jen doučovatel, který doučuje ve skupině." };

  const date = parseDateKey(input.date);
  const minutes = timeToMinutes(input.time);
  const topic = input.topic.trim();
  const place = input.place.trim();
  if (!date || minutes === null) return { error: "Vyber datum a čas." };
  if (!GROUP_DURATIONS.includes(input.duration)) return { error: "Neplatná délka." };
  if (!Number.isInteger(input.capacity) || input.capacity < GROUP_CAPACITY.min || input.capacity > GROUP_CAPACITY.max)
    return { error: `Počet míst musí být ${GROUP_CAPACITY.min}–${GROUP_CAPACITY.max}.` };
  if (topic.length < 3) return { error: "Napiš, co se bude probírat." };
  if (topic.length > GROUP_LIMITS.topic) return { error: "Popis je moc dlouhý." };
  if (place.length > GROUP_LIMITS.place) return { error: "Místo je moc dlouhé." };

  const ownSubject = await db.tutorSubject.findUnique({
    where: { userId_subjectId: { userId: user.id, subjectId: input.subjectId } },
  });
  if (!ownSubject) return { error: "Vyber jeden ze svých předmětů." };

  const startsAt = pragueToDate(date, minutes);
  if (startsAt.getTime() <= Date.now()) return { error: "Termín musí být v budoucnosti." };

  const group = await db.groupSession.create({
    data: {
      tutorId: user.id,
      subjectId: input.subjectId,
      startsAt,
      endsAt: new Date(startsAt.getTime() + input.duration * 60_000),
      topic,
      place,
      capacity: input.capacity,
    },
  });
  return { id: group.id };
}

/** Přihlášení na skupinu; vrací chybu jako text, nebo null. */
export async function joinGroup(user: User, groupId: string) {
  const group = await getGroup(groupId);
  if (!group || group.status !== GROUP_STATUS.active) return "Skupina neexistuje.";
  if (group.tutorId === user.id) return "Na vlastní skupinu se nepřihlašuješ.";
  if (group.startsAt.getTime() <= Date.now()) return "Skupina už začala.";
  if (group.participants.some((p) => p.userId === user.id)) return null;
  if (group.participants.length >= group.capacity) return "Skupina je plná.";
  await db.groupParticipant.create({ data: { groupSessionId: groupId, userId: user.id } });
  return null;
}

export async function leaveGroup(user: User, groupId: string) {
  const group = await db.groupSession.findUnique({ where: { id: groupId } });
  if (!group || group.startsAt.getTime() <= Date.now()) return "Odhlásit se jde jen před začátkem.";
  await db.groupParticipant.deleteMany({ where: { groupSessionId: groupId, userId: user.id } });
  return null;
}

export async function cancelGroup(user: User, groupId: string) {
  const group = await db.groupSession.findUnique({ where: { id: groupId } });
  if (!group || group.tutorId !== user.id) return "Skupinu může zrušit jen ten, kdo ji vypsal.";
  if (group.startsAt.getTime() <= Date.now()) return "Skupina už začala.";
  await db.groupSession.update({ where: { id: groupId }, data: { status: GROUP_STATUS.cancelled } });
  return null;
}

/** Palec nahoru od účastníka po skončení skupiny. */
export async function setGroupThumbs(user: User, groupId: string, value: boolean) {
  const group = await db.groupSession.findUnique({ where: { id: groupId } });
  if (!group || group.status !== GROUP_STATUS.active || group.endsAt.getTime() > Date.now())
    return "Hodnotit jde až po skončení.";
  const { count } = await db.groupParticipant.updateMany({
    where: { groupSessionId: groupId, userId: user.id },
    data: { thumbsUp: value },
  });
  return count === 0 ? "Nejsi přihlášen(a) na tuto skupinu." : null;
}
