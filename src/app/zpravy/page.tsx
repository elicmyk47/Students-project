import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { listConversations } from "@/lib/conversations";
import { requireOnboardedUser } from "@/lib/session";
import { formatShortTime } from "@/lib/text";

export default async function MessagesPage() {
  const user = await requireOnboardedUser();
  const conversations = await listConversations(user.id);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Zprávy</h1>

      {conversations.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
          Zatím tu nic není.{" "}
          <Link href="/doucovatele" className="font-medium text-indigo-600 hover:underline">
            Najdi doučovatele
          </Link>{" "}
          a napiš mu.
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {conversations.map((c) => (
            <li key={c.id}>
              <Link href={`/zpravy/${c.id}`} className="flex items-center gap-3 p-4 hover:bg-slate-50">
                <Avatar name={c.other.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className={`truncate ${c.unread ? "font-bold" : "font-medium"}`}>{c.other.name}</span>
                    <span className="shrink-0 text-xs text-slate-400">
                      {c.myRole === "learner" ? "doučovatel" : "doučovaný"}
                    </span>
                  </div>
                  <p className={`truncate text-sm ${c.unread ? "text-slate-900" : "text-slate-500"}`}>
                    {c.lastMessage
                      ? `${c.lastMessage.senderId === user.id ? "Ty: " : ""}${c.lastMessage.body}`
                      : "Zatím bez zpráv"}
                  </p>
                </div>
                {c.lastMessage && (
                  <span className="shrink-0 text-xs text-slate-400">{formatShortTime(c.lastMessage.createdAt)}</span>
                )}
                {c.unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
