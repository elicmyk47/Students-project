"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { setLessonThumbs } from "@/lib/lesson-actions";
import { getCurrentUser } from "@/lib/session";

/** Palec nahoru za proběhlé individuální doučování (z kalendáře). */
export async function rateLessonAction(lessonId: string) {
  const user = await getCurrentUser();
  if (!user) redirect("/prihlaseni");
  await setLessonThumbs(user, lessonId, true);
  revalidatePath("/", "layout");
  redirect("/kalendar");
}
