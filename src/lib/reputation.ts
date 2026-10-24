// Palce nahoru pro doučovatele (jen na serveru).
import { RECOMMENDED_THRESHOLD } from "@/lib/config";
import { db } from "@/lib/db";

/** Počet palců nahoru pro každého z doučovatelů (z individuálních i skupinových doučování). */
export async function getThumbsCounts(tutorIds: string[]) {
  const [lessons, groups] = await Promise.all([
    db.lesson.findMany({
      where: { thumbsUp: true, conversation: { tutorId: { in: tutorIds } } },
      select: { conversation: { select: { tutorId: true } } },
    }),
    db.groupParticipant.findMany({
      where: { thumbsUp: true, groupSession: { tutorId: { in: tutorIds } } },
      select: { groupSession: { select: { tutorId: true } } },
    }),
  ]);
  const counts = new Map<string, number>();
  const add = (id: string) => counts.set(id, (counts.get(id) ?? 0) + 1);
  lessons.forEach((l) => add(l.conversation.tutorId));
  groups.forEach((g) => add(g.groupSession.tutorId));
  return counts;
}

export function isRecommended(thumbs: number) {
  return thumbs >= RECOMMENDED_THRESHOLD;
}
