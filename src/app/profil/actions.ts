"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { LIMITS } from "@/lib/config";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export type ProfileState = { error?: string; saved?: boolean };

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await getCurrentUser();
  if (!user) redirect("/prihlaseni");

  const wasOnboarded = user.isLearner || user.isTutor;
  const name = text(formData, "name");
  const grade = text(formData, "grade");
  const bio = text(formData, "bio");
  const isLearner = formData.get("isLearner") === "on";
  const isTutor = formData.get("isTutor") === "on";
  const teachesIndividually = formData.get("teachesIndividually") === "on";
  const teachesGroups = formData.get("teachesGroups") === "on";
  const subjectIds = formData.getAll("subjects").map(String);

  if (!name) return { error: "Vyplň své jméno." };
  if (name.length > LIMITS.name) return { error: "Jméno je moc dlouhé." };
  if (grade.length > LIMITS.grade) return { error: "Třída je moc dlouhá." };
  if (bio.length > LIMITS.bio) return { error: `Text o sobě může mít nejvýš ${LIMITS.bio} znaků.` };
  if (!isLearner && !isTutor) return { error: "Vyber alespoň jednu roli." };
  if (isTutor && !teachesIndividually && !teachesGroups)
    return { error: "Vyber, jestli doučuješ jednotlivě, ve skupině, nebo obojí." };
  if (isTutor && subjectIds.length === 0)
    return { error: "Jako doučovatel vyber alespoň jeden předmět." };

  // Uložíme jen předměty, které opravdu existují. Ukládají se i bez role doučovatele,
  // aby o ně uživatel nepřišel, když roli dočasně vypne.
  const validSubjects = await db.subject.findMany({
    where: { id: { in: subjectIds } },
    select: { id: true },
  });

  await db.$transaction([
    db.user.update({
      where: { id: user.id },
      data: { name, grade: grade || null, bio, isLearner, isTutor, teachesIndividually, teachesGroups },
    }),
    db.tutorSubject.deleteMany({ where: { userId: user.id } }),
    db.tutorSubject.createMany({
      data: validSubjects.map((s) => ({ userId: user.id, subjectId: s.id })),
    }),
  ]);

  revalidatePath("/", "layout");
  // Po prvním nastavení rovnou ukážeme doučovatele.
  if (!wasOnboarded) redirect("/doucovatele");
  return { saved: true };
}
