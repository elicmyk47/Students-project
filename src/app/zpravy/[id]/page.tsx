import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { getConversationFor, markRead } from "@/lib/conversations";
import { db } from "@/lib/db";
import { requireOnboardedUser } from "@/lib/session";
import { Chat } from "./Chat";

export default async function ConversationPage({ params }: PageProps<"/zpravy/[id]">) {
  const user = await requireOnboardedUser();
  const { id } = await params;
  const conversation = await getConversationFor(id, user.id);
  if (!conversation) notFound();

  const iAmLearner = conversation.learnerId === user.id;
  const [other, messages] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: iAmLearner ? conversation.tutorId : conversation.learnerId },
    }),
    db.message.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: "asc" },
      take: 500,
    }),
  ]);
  await markRead(conversation, user.id);

  return (
    <div className="mx-auto flex h-[calc(100dvh-8rem)] max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-200 p-4">
        <Link href="/zpravy" className="text-slate-400 hover:text-slate-700" aria-label="Zpět na zprávy">
          ←
        </Link>
        <Avatar name={other.name} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{other.name}</div>
          <div className="text-xs text-slate-500">
            {iAmLearner ? "Doučovatel" : "Doučovaný"}
            {other.grade && ` · ${other.grade}`}
          </div>
        </div>
        {iAmLearner && other.isTutor && (
          <Link href={`/doucovatele/${other.id}`} className="text-sm text-indigo-600 hover:underline">
            Profil
          </Link>
        )}
      </div>

      <Chat
        conversationId={id}
        currentUserId={user.id}
        hint={iAmLearner ? "Představ se a napiš, s čím potřebuješ pomoct." : `${other.name} ti zatím nenapsal(a).`}
        initialMessages={messages.map((m) => ({
          id: m.id,
          senderId: m.senderId,
          body: m.body,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
