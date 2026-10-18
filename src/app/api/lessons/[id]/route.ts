import { NextResponse } from "next/server";
import { changeLessonStatus } from "@/lib/lesson-actions";
import { getCurrentUser } from "@/lib/session";

/** Potvrzení, odmítnutí nebo zrušení doučování: body { action: "accept" | "decline" | "cancel" }. */
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Nepřihlášen" }, { status: 401 });
  const { id } = await context.params;

  const payload = await request.json().catch(() => null);
  const result = await changeLessonStatus(user, id, payload?.action);
  if ("error" in result) {
    return NextResponse.json(result, { status: result.error === "Nenalezeno" ? 404 : 400 });
  }
  return NextResponse.json(result);
}
