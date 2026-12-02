// Dostupnost a společný volný čas (jen na serveru).
import { db } from "@/lib/db";
import { GROUP_STATUS } from "@/lib/groups";
import { LESSON_STATUS } from "@/lib/lessons";
import {
  addDays,
  mergeRanges,
  pragueParts,
  pragueToDate,
  subtractRanges,
  weekdayOf,
  type MinuteRange,
} from "@/lib/time";

/** Volné časy uživatele seskupené podle dne v týdnu (1–7). */
export async function getWeeklyAvailability(userId: string) {
  const slots = await db.availabilitySlot.findMany({
    where: { userId },
    orderBy: [{ weekday: "asc" }, { startMinute: "asc" }],
  });
  const byWeekday = new Map<number, MinuteRange[]>();
  for (const slot of slots) {
    const list = byWeekday.get(slot.weekday) ?? [];
    list.push({ startMinute: slot.startMinute, endMinute: slot.endMinute });
    byWeekday.set(slot.weekday, list);
  }
  return byWeekday;
}

/**
 * Kdy jsou uživatelé obsazení v daném období: individuální doučování (navržená
 * i potvrzená) a skupiny, které vedou nebo na které jsou přihlášení.
 */
export async function getBusyTimes(userIds: string[], from: Date, to: Date) {
  const inPeriod = { startsAt: { lt: to }, endsAt: { gt: from } };
  const [lessons, groups] = await Promise.all([
    db.lesson.findMany({
      where: {
        ...inPeriod,
        status: { in: [LESSON_STATUS.proposed, LESSON_STATUS.accepted] },
        conversation: { OR: [{ learnerId: { in: userIds } }, { tutorId: { in: userIds } }] },
      },
      select: { startsAt: true, endsAt: true },
    }),
    db.groupSession.findMany({
      where: {
        ...inPeriod,
        status: GROUP_STATUS.active,
        OR: [{ tutorId: { in: userIds } }, { participants: { some: { userId: { in: userIds } } } }],
      },
      select: { startsAt: true, endsAt: true },
    }),
  ]);
  return [...lessons, ...groups];
}

export type FreeTime = { start: string; end: string };

const MIN_LENGTH = 30;
const DAYS_AHEAD = 14;

/**
 * Časy v příštích dvou týdnech, kdy má doučovatel volno (volné časy zadává
 * jen doučovatel) a kdy ani jeden z dvojice nemá jiné doučování nebo skupinu.
 * Výsledek je seřazený od nejbližšího.
 */
export async function getTutorFreeTimes(tutorId: string, learnerId: string, now = new Date()): Promise<FreeTime[]> {
  const today = pragueParts(now);
  const until = pragueToDate(addDays(today, DAYS_AHEAD), 0);
  const [availability, busyTimes] = await Promise.all([
    getWeeklyAvailability(tutorId),
    getBusyTimes([tutorId, learnerId], now, until),
  ]);

  // Začátek nejdřív za hodinu, zaokrouhleno na čtvrthodinu.
  const earliest = Math.ceil((today.minutes + 60) / 15) * 15;
  const result: FreeTime[] = [];

  for (let i = 0; i < DAYS_AHEAD; i++) {
    const date = addDays(today, i);
    const weekday = weekdayOf(date);
    let free = mergeRanges(availability.get(weekday) ?? []);
    if (i === 0) free = subtractRanges(free, [{ startMinute: 0, endMinute: earliest }]);

    const dayStart = pragueToDate(date, 0).getTime();
    const busy = busyTimes
      .map((l) => ({
        startMinute: Math.floor((l.startsAt.getTime() - dayStart) / 60_000),
        endMinute: Math.ceil((l.endsAt.getTime() - dayStart) / 60_000),
      }))
      .filter((r) => r.endMinute > 0 && r.startMinute < 24 * 60);
    free = subtractRanges(free, busy);

    for (const range of free) {
      if (range.endMinute - range.startMinute < MIN_LENGTH) continue;
      result.push({
        start: pragueToDate(date, range.startMinute).toISOString(),
        end: pragueToDate(date, range.endMinute).toISOString(),
      });
    }
  }
  return result;
}

/** Počet návrhů doučování, které čekají na odpověď uživatele (opakovaná série = jeden návrh). */
export async function countPendingProposals(userId: string) {
  const pending = await db.lesson.findMany({
    where: {
      status: LESSON_STATUS.proposed,
      proposerId: { not: userId },
      startsAt: { gt: new Date() },
      conversation: { OR: [{ learnerId: userId }, { tutorId: userId }] },
    },
    select: { id: true, seriesId: true },
  });
  return new Set(pending.map((l) => l.seriesId ?? l.id)).size;
}
