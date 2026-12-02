"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { mergeRanges, type MinuteRange } from "@/lib/time";

export type AvailabilityState = { error?: string; saved?: boolean };

const MAX_PER_DAY = 6;

/** Uloží týdenní volné časy (přepíše původní). Data přicházejí jako JSON { "1": [{startMinute, endMinute}], … }. */
export async function saveAvailability(_prev: AvailabilityState, formData: FormData): Promise<AvailabilityState> {
  const user = await getCurrentUser();
  if (!user) redirect("/prihlaseni");
  if (!user.isTutor) return { error: "Volné časy zadává jen doučovatel." };

  let parsed: unknown;
  try {
    parsed = JSON.parse(String(formData.get("slots") ?? "{}"));
  } catch {
    return { error: "Neplatná data." };
  }
  if (!parsed || typeof parsed !== "object") return { error: "Neplatná data." };

  const rows: { userId: string; weekday: number; startMinute: number; endMinute: number }[] = [];
  for (let weekday = 1; weekday <= 7; weekday++) {
    const day = (parsed as Record<string, unknown>)[weekday] ?? [];
    if (!Array.isArray(day)) return { error: "Neplatná data." };

    const ranges: MinuteRange[] = [];
    for (const r of day) {
      const startMinute = Number(r?.startMinute);
      const endMinute = Number(r?.endMinute);
      if (!Number.isInteger(startMinute) || !Number.isInteger(endMinute)) return { error: "Neplatný čas." };
      if (startMinute < 0 || endMinute > 24 * 60 || endMinute <= startMinute)
        return { error: "Konec musí být později než začátek." };
      ranges.push({ startMinute, endMinute });
    }
    const merged = mergeRanges(ranges);
    if (merged.length > MAX_PER_DAY) return { error: `Na jeden den můžeš mít nejvýš ${MAX_PER_DAY} časů.` };
    rows.push(...merged.map((r) => ({ userId: user.id, weekday, ...r })));
  }

  await db.$transaction([
    db.availabilitySlot.deleteMany({ where: { userId: user.id } }),
    db.availabilitySlot.createMany({ data: rows }),
  ]);
  revalidatePath("/", "layout");
  return { saved: true };
}
