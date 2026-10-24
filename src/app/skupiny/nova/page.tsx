import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/Icon";
import { db } from "@/lib/db";
import { canCreateGroups } from "@/lib/groups";
import { requireOnboardedUser } from "@/lib/session";
import { NewGroupForm } from "./NewGroupForm";

export default async function NewGroupPage() {
  const user = await requireOnboardedUser();
  if (!canCreateGroups(user)) redirect("/skupiny");

  const subjects = await db.subject.findMany({
    where: { tutors: { some: { userId: user.id } } },
    orderBy: { order: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/skupiny" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <Icon name="left" />
        Zpět na skupiny
      </Link>
      <h1 className="font-display mt-4 text-xl">Vypsat skupinové doučování</h1>
      <p className="mt-1 text-slate-600">Ostatní uvidí termín v seznamu skupin a můžou se přihlásit.</p>
      <NewGroupForm subjects={subjects} />
    </div>
  );
}
