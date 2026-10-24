"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  cancelGroup,
  createGroup,
  joinGroup,
  leaveGroup,
  setGroupThumbs,
} from "@/lib/groups";
import { getCurrentUser } from "@/lib/session";

export type CreateGroupState = { error?: string };

async function currentUserOrLogin() {
  const user = await getCurrentUser();
  if (!user) redirect("/prihlaseni");
  return user;
}

export async function createGroupAction(_prev: CreateGroupState, formData: FormData): Promise<CreateGroupState> {
  const user = await currentUserOrLogin();
  const result = await createGroup(user, {
    subjectId: String(formData.get("subjectId") ?? ""),
    date: String(formData.get("date") ?? ""),
    time: String(formData.get("time") ?? ""),
    duration: Number(formData.get("duration")),
    capacity: Number(formData.get("capacity")),
    topic: String(formData.get("topic") ?? ""),
    place: String(formData.get("place") ?? ""),
  });
  if ("error" in result) return result;
  revalidatePath("/", "layout");
  redirect(`/skupiny/${result.id}`);
}

// Akce volané tlačítky. Chybu předáme do adresy, stránka ji zobrazí.
async function run(groupId: string, action: () => Promise<string | null>) {
  const error = await action();
  revalidatePath("/", "layout");
  redirect(`/skupiny/${groupId}${error ? `?chyba=${encodeURIComponent(error)}` : ""}`);
}

export async function joinGroupAction(groupId: string) {
  const user = await currentUserOrLogin();
  await run(groupId, () => joinGroup(user, groupId));
}

export async function leaveGroupAction(groupId: string) {
  const user = await currentUserOrLogin();
  await run(groupId, () => leaveGroup(user, groupId));
}

export async function cancelGroupAction(groupId: string) {
  const user = await currentUserOrLogin();
  await run(groupId, () => cancelGroup(user, groupId));
}

/** Palec nahoru – volá se i z kalendáře, proto se vrací na stránku, odkud přišel. */
export async function groupThumbsAction(groupId: string, value: boolean, returnTo: string) {
  const user = await currentUserOrLogin();
  await setGroupThumbs(user, groupId, value);
  revalidatePath("/", "layout");
  // Jen adresy v rámci aplikace.
  redirect(returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/kalendar");
}
