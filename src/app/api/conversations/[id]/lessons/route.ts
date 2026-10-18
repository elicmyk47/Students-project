import { NextResponse } from "next/server";
import { getConversationFor } from "@/lib/conversations";
import { proposeLesson } from "@/lib/lesson-actions";
import { getCurrentUser } from "@/lib/session";

/** Návrh nového doučování v konverzaci. */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const { id } = await context.params;
  const conversation = await getConversationFor(id, user.id);
  if (!conversation) return NextResponse.json({ error: "Nenalezeno" }, { status: 404 });

  const input = await request.json().catch(() => ({}));
  const result = await proposeLesson(user, conversation, input ?? {});
  if ("error" in result) return NextResponse.json(result, { status: 400 });
  return NextResponse.json(result, { status: 201 });
}
