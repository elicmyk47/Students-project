import Link from "next/link";
import { Icon } from "@/components/Icon";
import { canCreateGroups, listUpcomingGroups } from "@/lib/groups";
import { requireOnboardedUser } from "@/lib/session";
import { GroupCard } from "./GroupCard";

export default async function GroupsPage({ searchParams }: PageProps<"/skupiny">) {
  const user = await requireOnboardedUser();
  const { predmet } = await searchParams;
  const subjectSlug = typeof predmet === "string" ? predmet : "";

  const all = await listUpcomingGroups();
  // Filtr nabízí jen předměty, ze kterých nějaká skupina je.
  const subjects = [...new Map(all.map((g) => [g.subject.slug, g.subject])).values()];
  const groups = subjectSlug ? all.filter((g) => g.subject.slug === subjectSlug) : all;
  const mine = groups.filter((g) => g.tutorId === user.id || g.participants.some((p) => p.userId === user.id));
  const others = groups.filter((g) => !mine.includes(g));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl">Skupinové doučování</h1>
          <p className="mt-1 text-slate-600">Doučování pro víc lidí najednou – stačí se přihlásit.</p>
        </div>
        {canCreateGroups(user) && (
          <Link
            href="/skupiny/nova"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-5 py-2.5 font-semibold text-slate-900 hover:bg-brand-600"
          >
            <Icon name="plus" />
            Vypsat skupinu
          </Link>
        )}
      </div>

      {user.isTutor && !user.teachesGroups && (
        <p className="mt-4 rounded-xl bg-white px-4 py-3 text-sm text-slate-600">
          Chceš doučovat víc lidí najednou? Zapni si v{" "}
          <Link href="/profil" className="font-medium text-brand-800 underline">
            profilu
          </Link>{" "}
          doučování ve skupině.
        </p>
      )}

      {subjects.length > 1 && (
        <div className="mt-5 flex flex-wrap gap-2">
          <Chip href="/skupiny" active={!subjectSlug} label="Všechny předměty" />
          {subjects.map((s) => (
            <Chip key={s.slug} href={`/skupiny?predmet=${s.slug}`} active={s.slug === subjectSlug} label={s.name} />
          ))}
        </div>
      )}

      {mine.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-semibold">Moje skupiny</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {mine.map((g) => (
              <li key={g.id}>
                <GroupCard group={g} userId={user.id} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        {mine.length > 0 && <h2 className="mb-3 font-semibold">Další skupiny</h2>}
        {others.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
            Zatím tu žádné skupiny nejsou.
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {others.map((g) => (
              <li key={g.id}>
                <GroupCard group={g} userId={user.id} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Chip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1.5 text-sm transition ${
        active
          ? "border-brand-500 bg-brand-500 font-medium text-slate-900"
          : "border-slate-300 bg-white text-slate-700 hover:border-brand-300"
      }`}
    >
      {label}
    </Link>
  );
}
