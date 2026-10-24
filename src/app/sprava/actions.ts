"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { isAdminEmail } from "@/lib/config";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

/** Přidá nebo odebere odznak „Vyučující“ (jen pro správce). */
export async function setTeacher(userId: string, isTeacher: boolean) {
  const user = await getCurrentUser();
  if (!user || !isAdminEmail(user.email)) notFound();
  await db.user.update({ where: { id: userId }, data: { isTeacher } });
  revalidatePath("/", "layout");
}
