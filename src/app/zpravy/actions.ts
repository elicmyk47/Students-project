"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

/** Otevře (nebo založí) konverzaci s doučovatelem a přesměruje do ní. */
export async function startConversation(tutorId: string) {
  const user = await getCurrentUser();
  if (!user) redirect("/prihlaseni");

  const tutor = await db.user.findUnique({ where: { id: tutorId } });
  if (!tutor || !tutor.isTutor || tutor.id === user.id) redirect("/doucovatele");

  const conversation = await db.conversation.upsert({
    where: { learnerId_tutorId: { learnerId: user.id, tutorId } },
    update: {},
    create: { learnerId: user.id, tutorId },
  });
  redirect(`/zpravy/${conversation.id}`);
}
