import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { SubjectTag } from "@/components/SubjectTag";
import { TeachingMode } from "@/components/TeachingMode";
import { TutorBadges } from "@/components/TutorBadges";
import { db } from "@/lib/db";
import { getThumbsCounts } from "@/lib/reputation";
import { requireOnboardedUser } from "@/lib/session";
import { normalize } from "@/lib/text";

export default async function TutorsPage({ searchParams }: PageProps<"/doucovatele">) {
  const user = await requireOnboardedUser();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const subjectSlug = typeof params.predmet === "string" ? params.predmet : "";

  const [subjects, tutors] = await Promise.all([
    db.subject.findMany({ orderBy: { order: "asc" } }),
    db.user.findMany({
      where: {
        isTutor: true,
        id: { not: user.id },
        ...(subjectSlug && { subjects: { some: { subject: { slug: subjectSlug } } } }),
      },
      include: { subjects: { include: { subject: true } } },
      orderBy: { name: "asc" },
    }),
  ]);

  // Hledání bez ohledu na diakritiku a velikost písmen. Pro počet žáků jedné školy
  // stačí filtrovat v paměti; při velkém množství dat by se přesunulo do databáze.
  const needle = normalize(query);
  const results = needle
    ? tutors.filter((t) =>
        normalize([t.name, t.bio, ...t.subjects.map((s) => s.subject.name)].join(" ")).includes(needle),
      )
    : tutors;
  const thumbs = await getThumbsCounts(results.map((t) => t.id));

  return (
    <div>
      <h1 className="font-display text-xl">Najít doučovatele</h1>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Hledat podle jména nebo předmětu…"
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        {subjectSlug && <input type="hidden" name="predmet" value={subjectSlug} />}
        <button className="rounded-xl bg-brand-500 px-5 py-2.5 font-semibold text-slate-900 hover:bg-brand-600">
          Hledat
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        <FilterChip href={filterHref(query, "")} active={!subjectSlug} label="Všechny předměty" />
        {subjects.map((s) => (
          <FilterChip key={s.id} href={filterHref(query, s.slug)} active={s.slug === subjectSlug} label={s.name} />
        ))}
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
          Žádný doučovatel neodpovídá hledání. Zkus jiný předmět.
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {results.map((tutor) => (
            <li key={tutor.id}>
              <Link
                href={`/doucovatele/${tutor.id}`}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={tutor.name} />
                  <div className="min-w-0">
                    <div className="font-semibold">{tutor.name}</div>
                    {tutor.grade && <div className="text-sm text-slate-500">{tutor.grade}</div>}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <TutorBadges isTeacher={tutor.isTeacher} thumbs={thumbs.get(tutor.id) ?? 0} />
                  <TeachingMode individually={tutor.teachesIndividually} groups={tutor.teachesGroups} />
                </div>
                {tutor.bio && <p className="mt-3 line-clamp-2 text-sm text-slate-600">{tutor.bio}</p>}
                <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {tutor.subjects.map(({ subject }) => (
                    <SubjectTag key={subject.id} name={subject.name} />
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function filterHref(query: string, subjectSlug: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (subjectSlug) params.set("predmet", subjectSlug);
  const qs = params.toString();
  return qs ? `/doucovatele?${qs}` : "/doucovatele";
}

function FilterChip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1.5 text-sm transition ${
        active
          ? "border-brand-600 bg-brand-500 text-slate-900"
          : "border-slate-300 bg-white text-slate-700 hover:border-brand-300"
      }`}
    >
      {label}
    </Link>
  );
}
