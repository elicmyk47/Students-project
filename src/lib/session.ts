import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

/** Přihlášený uživatel z databáze, nebo null. */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) return null;
  return db.user.findUnique({ where: { id } });
}

/** Pro stránky, které vyžadují přihlášení. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/prihlaseni");
  return user;
}

/** Jako requireUser, ale navíc musí mít uživatel zvolenou roli. */
export async function requireOnboardedUser() {
  const user = await requireUser();
  if (!user.isLearner && !user.isTutor) redirect("/profil?vitejte=1");
  return user;
}
