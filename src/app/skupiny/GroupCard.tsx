import Link from "next/link";
import { Icon } from "@/components/Icon";
import { MemberStack } from "@/components/MemberStack";
import { SubjectTag } from "@/components/SubjectTag";
import type { GroupWithDetails } from "@/lib/groups";
import { dayFormat, timeFormat } from "@/lib/text";

/** Skupina v seznamu. */
export function GroupCard({ group, userId }: { group: GroupWithDetails; userId: string }) {
  const taken = group.participants.length;
  const isMine = group.tutorId === userId;
  const joined = group.participants.some((p) => p.userId === userId);
  const full = taken >= group.capacity;

  return (
    <Link
      href={`/skupiny/${group.id}`}
      className="flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <SubjectTag name={group.subject.name} />
        {isMine ? (
          <Status className="bg-slate-800 text-white">Tvoje skupina</Status>
        ) : joined ? (
          <Status className="bg-brand-500 text-slate-900">Přihlášen(a)</Status>
        ) : full ? (
          <Status className="bg-slate-100 text-slate-500">Plno</Status>
        ) : null}
      </div>
      <div>
        <div className="font-semibold">{group.topic}</div>
        <div className="mt-1 text-sm text-slate-600">
          {dayFormat.format(group.startsAt)} · {timeFormat.format(group.startsAt)}–{timeFormat.format(group.endsAt)}
        </div>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
        <span className="inline-flex items-center gap-1">
          {group.tutor.isTeacher && <Icon name="teacher" className="h-4 w-4 text-slate-700" />}
          {group.tutor.name}
        </span>
        {group.place && (
          <span className="inline-flex items-center gap-1">
            <Icon name="pin" className="h-3.5 w-3.5" />
            {group.place}
          </span>
        )}
        <span className="ml-auto inline-flex items-center gap-2">
          <MemberStack names={group.participants.map((p) => p.user.name)} max={3} />
          {taken}/{group.capacity}
        </span>
      </div>
    </Link>
  );
}

function Status({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium ${className}`}>{children}</span>;
}
