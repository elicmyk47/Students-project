import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { MemberStack } from "@/components/MemberStack";
import { SubjectTag } from "@/components/SubjectTag";
import { ThumbsButton } from "@/components/ThumbsButton";
import { TutorBadges } from "@/components/TutorBadges";
import { GROUP_STATUS, getGroup } from "@/lib/groups";
import { getThumbsCounts } from "@/lib/reputation";
import { requireOnboardedUser } from "@/lib/session";
import { dayFormat, timeFormat } from "@/lib/text";
import { startConversation } from "@/app/zpravy/actions";
import { cancelGroupAction, groupThumbsAction, joinGroupAction, leaveGroupAction } from "../actions";

export default async function GroupPage({ params, searchParams }: PageProps<"/skupiny/[id]">) {
  const user = await requireOnboardedUser();
  const { id } = await params;
  const { chyba } = await searchParams;
  const group = await getGroup(id);
  if (!group) notFound();

  const thumbs = await getThumbsCounts([group.tutorId]);
  const now = new Date().getTime();
  const isTutor = group.tutorId === user.id;
  const me = group.participants.find((p) => p.userId === user.id);
  const taken = group.participants.length;
  const full = taken >= group.capacity;
  const cancelled = group.status === GROUP_STATUS.cancelled;
  const started = group.startsAt.getTime() <= now;
  const finished = group.endsAt.getTime() <= now;
  const liked = group.participants.filter((p) => p.thumbsUp).length;

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/skupiny" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <Icon name="left" />
        Zpět na skupiny
      </Link>

      {typeof chyba === "string" && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{chyba}</p>
      )}

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <SubjectTag name={group.subject.name} />
          <span className="inline-flex items-center gap-1 text-sm text-slate-500">
            <Icon name="users" className="h-4 w-4" />
            Skupinové doučování
          </span>
          {cancelled && <span className="rounded-md bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">Zrušeno</span>}
        </div>

        <h1 className="mt-3 text-2xl font-bold">{group.topic}</h1>
        <p className="mt-1 text-slate-700">
          {dayFormat.format(group.startsAt)} · {timeFormat.format(group.startsAt)}–{timeFormat.format(group.endsAt)}
        </p>
        {group.place && (
          <p className="mt-1 inline-flex items-center gap-1 text-slate-600">
            <Icon name="pin" className="h-4 w-4" />
            {group.place}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
          <Avatar name={group.tutor.name} />
          <div className="min-w-0 flex-1">
            <Link href={`/doucovatele/${group.tutorId}`} className="font-semibold hover:underline">
              {group.tutor.name}
            </Link>
            <div className="mt-1">
              <TutorBadges isTeacher={group.tutor.isTeacher} thumbs={thumbs.get(group.tutorId) ?? 0} />
            </div>
          </div>
          {!isTutor && (
            <form action={startConversation.bind(null, group.tutorId)}>
              <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50">
                Napsat zprávu
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Přihlášení</h2>
            <span className="text-sm text-slate-600">
              {taken} / {group.capacity} míst
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full bg-brand-500" style={{ width: `${Math.min(100, (taken / group.capacity) * 100)}%` }} />
          </div>
          {taken === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Zatím nikdo – buď první.</p>
          ) : (
            <div className="mt-3 flex items-center gap-3">
              <MemberStack names={group.participants.map((p) => p.user.name)} />
              <p className="min-w-0 text-sm text-slate-600">
                {group.participants.map((p) => (p.userId === user.id ? "Ty" : p.user.name)).join(", ")}
              </p>
            </div>
          )}
          {isTutor && finished && liked > 0 && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-brand-800">
              <Icon name="thumbsUp" className="h-3.5 w-3.5" />
              Líbilo se {liked} z {taken}
            </p>
          )}
        </div>

        {!cancelled && (
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
            {isTutor && !started && (
              <form action={cancelGroupAction.bind(null, group.id)}>
                <button className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm text-slate-600 hover:bg-red-50 hover:text-red-700">
                  Zrušit skupinu
                </button>
              </form>
            )}
            {!isTutor && !me && !started && (
              <form action={joinGroupAction.bind(null, group.id)}>
                <button
                  disabled={full}
                  className="rounded-xl bg-brand-500 px-6 py-3 font-semibold text-slate-900 hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {full ? "Skupina je plná" : "Přihlásit se"}
                </button>
              </form>
            )}
            {me && !started && (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium text-brand-800">
                  <Icon name="check" />
                  Jsi přihlášen(a)
                </span>
                <form action={leaveGroupAction.bind(null, group.id)}>
                  <button className="rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100">Odhlásit se</button>
                </form>
              </>
            )}
            {me && finished && (
              <form
                action={groupThumbsAction.bind(null, group.id, !me.thumbsUp, `/skupiny/${group.id}`)}
                className="flex items-center gap-3"
              >
                <span className="text-sm text-slate-600">Líbilo se ti doučování?</span>
                <ThumbsButton active={me.thumbsUp} />
              </form>
            )}
            {started && !finished && <span className="text-sm text-slate-500">Právě probíhá.</span>}
          </div>
        )}
      </div>
    </div>
  );
}
