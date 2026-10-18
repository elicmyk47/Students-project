// Dostupnost a společný volný čas (jen na serveru).
import { db } from "@/lib/db";
import { LESSON_STATUS } from "@/lib/lessons";
import {
  addDays,
  intersectRanges,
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

/** Doučování, kterých se uživatel účastní (navržená i potvrzená) v daném období. */
export function getActiveLessons(userIds: string[], from: Date, to: Date) {
  return db.lesson.findMany({
    where: {
      status: { in: [LESSON_STATUS.proposed, LESSON_STATUS.accepted] },
      startsAt: { lt: to },
      endsAt: { gt: from },
      conversation: { OR: [{ learnerId: { in: userIds } }, { tutorId: { in: userIds } }] },
    },
  });
}

export type FreeTime = { start: string; end: string };

const MIN_LENGTH = 30;
const DAYS_AHEAD = 14;

/**
 * Časy v příštích dvou týdnech, kdy mají oba uživatelé volno a nemají
 * jiné doučování. Výsledek je seřazený od nejbližšího.
 */
export async function getCommonFreeTimes(userA: string, userB: string, now = new Date()): Promise<FreeTime[]> {
  const today = pragueParts(now);
  const until = pragueToDate(addDays(today, DAYS_AHEAD), 0);
  const [availA, availB, lessons] = await Promise.all([
    getWeeklyAvailability(userA),
    getWeeklyAvailability(userB),
    getActiveLessons([userA, userB], now, until),
  ]);

  // Začátek nejdřív za hodinu, zaokrouhleno na čtvrthodinu.
  const earliest = Math.ceil((today.minutes + 60) / 15) * 15;
  const result: FreeTime[] = [];

  for (let i = 0; i < DAYS_AHEAD; i++) {
    const date = addDays(today, i);
    const weekday = weekdayOf(date);
    let free = intersectRanges(
      mergeRanges(availA.get(weekday) ?? []),
      mergeRanges(availB.get(weekday) ?? []),
    );
    if (i === 0) free = subtractRanges(free, [{ startMinute: 0, endMinute: earliest }]);

    const dayStart = pragueToDate(date, 0).getTime();
    const busy = lessons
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

/** Počet návrhů doučování, které čekají na odpověď uživatele. */
export function countPendingProposals(userId: string) {
  return db.lesson.count({
    where: {
      status: LESSON_STATUS.proposed,
      proposerId: { not: userId },
      startsAt: { gt: new Date() },
      conversation: { OR: [{ learnerId: userId }, { tutorId: userId }] },
    },
  });
}
