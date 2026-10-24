import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { SubjectTag } from "@/components/SubjectTag";
import { TeachingMode } from "@/components/TeachingMode";
import { TutorBadges } from "@/components/TutorBadges";
import { db } from "@/lib/db";
import { listUpcomingGroups } from "@/lib/groups";
import { getThumbsCounts } from "@/lib/reputation";
import { getWeeklyAvailability } from "@/lib/schedule";
import { requireOnboardedUser } from "@/lib/session";
import { WEEKDAYS_LONG, minutesToTime } from "@/lib/time";
import { startConversation } from "@/app/zpravy/actions";
import { GroupCard } from "@/app/skupiny/GroupCard";
import { Icon } from "@/components/Icon";

export default async function TutorProfilePage({ params }: PageProps<"/doucovatele/[id]">) {
  const user = await requireOnboardedUser();
  const { id } = await params;
  const tutor = await db.user.findUnique({
    where: { id },
    include: { subjects: { include: { subject: true }, orderBy: { subject: { order: "asc" } } } },
  });
  if (!tutor || !tutor.isTutor) notFound();

  const isMe = tutor.id === user.id;
  const [availability, thumbs, groups] = await Promise.all([
    getWeeklyAvailability(tutor.id),
    getThumbsCounts([tutor.id]),
    listUpcomingGroups({ tutorId: tutor.id }),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/doucovatele" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <Icon name="left" />
        Zpět na doučovatele
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <Avatar name={tutor.name} size="lg" />
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{tutor.name}</h1>
            {tutor.grade && <p className="text-slate-500">{tutor.isTeacher ? tutor.grade : `Třída ${tutor.grade}`}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <TutorBadges isTeacher={tutor.isTeacher} thumbs={thumbs.get(tutor.id) ?? 0} size="md" />
              <TeachingMode individually={tutor.teachesIndividually} groups={tutor.teachesGroups} />
            </div>
          </div>
          {isMe ? (
            <Link href="/profil" className="rounded-xl border border-slate-300 px-5 py-2.5 font-medium hover:bg-slate-50">
              Upravit profil
            </Link>
          ) : (
            <form action={startConversation.bind(null, tutor.id)}>
              <button className="rounded-xl bg-brand-500 px-5 py-2.5 font-semibold text-slate-900 hover:bg-brand-600">
                Napsat zprávu
              </button>
            </form>
          )}
        </div>

        <Section title="Doučuje">
          <div className="flex flex-wrap gap-2">
            {tutor.subjects.map(({ subject }) => (
              <SubjectTag key={subject.id} name={subject.name} />
            ))}
          </div>
        </Section>

        {tutor.bio && (
          <Section title="O mně">
            <p className="whitespace-pre-line text-slate-700">{tutor.bio}</p>
          </Section>
        )}

        {availability.size > 0 && (
          <Section title="Kdy má čas">
            <ul className="space-y-1 text-slate-700">
              {[...availability].map(([weekday, ranges]) => (
                <li key={weekday} className="flex gap-3">
                  <span className="w-20 font-medium">{WEEKDAYS_LONG[weekday - 1]}</span>
                  <span>
                    {ranges.map((r) => `${minutesToTime(r.startMinute)}–${minutesToTime(r.endMinute)}`).join(", ")}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>

      {groups.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 font-semibold">Vypsané skupiny</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {groups.map((g) => (
              <li key={g.id}>
                <GroupCard group={g} userId={user.id} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 border-t border-slate-100 pt-6">
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h2>
      {children}
    </section>
  );
}
