import { NextResponse } from "next/server";
import { LIMITS } from "@/lib/config";
import { getConversationFor, markRead } from "@/lib/conversations";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

type Context = { params: Promise<{ id: string }> };

async function authorize(context: Context) {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: "Nepřihlášen" }, { status: 401 }) };
  const { id } = await context.params;
  const conversation = await getConversationFor(id, user.id);
  if (!conversation) return { error: NextResponse.json({ error: "Nenalezeno" }, { status: 404 }) };
  return { user, conversation };
}

/** Nové zprávy od zadaného času (`?after=ISO`). Zároveň označí konverzaci jako přečtenou. */
export async function GET(request: Request, context: Context) {
  const auth = await authorize(context);
  if (auth.error) return auth.error;

  const after = new URL(request.url).searchParams.get("after");
  const afterDate = after ? new Date(after) : null;
  const messages = await db.message.findMany({
    where: {
      conversationId: auth.conversation.id,
      ...(afterDate && !isNaN(afterDate.getTime()) && { createdAt: { gt: afterDate } }),
    },
    orderBy: { createdAt: "asc" },
    take: 500,
  });
  if (messages.length > 0) await markRead(auth.conversation, auth.user.id);

  return NextResponse.json({ messages });
}

export async function POST(request: Request, context: Context) {
  const auth = await authorize(context);
  if (auth.error) return auth.error;

  const payload = await request.json().catch(() => null);
  const body = typeof payload?.body === "string" ? payload.body.trim() : "";
  if (!body || body.length > LIMITS.message) {
    return NextResponse.json({ error: "Neplatná zpráva" }, { status: 400 });
  }

  const now = new Date();
  const readField = auth.conversation.learnerId === auth.user.id ? "learnerLastReadAt" : "tutorLastReadAt";
  const [message] = await db.$transaction([
    db.message.create({
      data: { conversationId: auth.conversation.id, senderId: auth.user.id, body, createdAt: now },
    }),
    db.conversation.update({
      where: { id: auth.conversation.id },
      data: { lastMessageAt: now, [readField]: now },
    }),
  ]);

  return NextResponse.json({ message }, { status: 201 });
}
