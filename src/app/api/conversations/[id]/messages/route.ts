import { NextResponse } from "next/server";
import { LIMITS } from "@/lib/config";
import { getConversationFor, markRead, postMessage } from "@/lib/conversations";
import { db } from "@/lib/db";
import { lessonSelect, toLessonDTO } from "@/lib/lessons";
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

  // Stav doučování (potvrzeno, odmítnuto…) se může změnit i u starších zpráv,
  // proto posíláme vždy všechna doučování v konverzaci.
  const lessons = await db.lesson.findMany({
    where: { conversationId: auth.conversation.id },
    select: lessonSelect,
  });

  return NextResponse.json({ messages, lessons: lessons.map(toLessonDTO) });
}

export async function POST(request: Request, context: Context) {
  const auth = await authorize(context);
  if (auth.error) return auth.error;

  const payload = await request.json().catch(() => null);
  const body = typeof payload?.body === "string" ? payload.body.trim() : "";
  if (!body || body.length > LIMITS.message) {
    return NextResponse.json({ error: "Neplatná zpráva" }, { status: 400 });
  }

  const message = await postMessage(auth.conversation, auth.user.id, body);
  return NextResponse.json({ message }, { status: 201 });
}
