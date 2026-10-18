import type { Conversation } from "@prisma/client";
import { db } from "@/lib/db";

export function isParticipant(conversation: Conversation, userId: string) {
  return conversation.learnerId === userId || conversation.tutorId === userId;
}

/** Načte konverzaci jen tehdy, když v ní uživatel je. */
export async function getConversationFor(conversationId: string, userId: string) {
  const conversation = await db.conversation.findUnique({ where: { id: conversationId } });
  if (!conversation || !isParticipant(conversation, userId)) return null;
  return conversation;
}

export async function markRead(conversation: Conversation, userId: string) {
  const field = conversation.learnerId === userId ? "learnerLastReadAt" : "tutorLastReadAt";
  await db.conversation.update({
    where: { id: conversation.id },
    data: { [field]: new Date() },
  });
}

/** Konverzace uživatele seřazené od nejnovější, s poslední zprávou a příznakem nepřečtení. */
export async function listConversations(userId: string) {
  const conversations = await db.conversation.findMany({
    where: { OR: [{ learnerId: userId }, { tutorId: userId }] },
    orderBy: { lastMessageAt: "desc" },
    include: {
      learner: { select: { id: true, name: true } },
      tutor: { select: { id: true, name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return conversations.map((c) => {
    const iAmLearner = c.learnerId === userId;
    const lastMessage = c.messages[0] ?? null;
    const lastRead = iAmLearner ? c.learnerLastReadAt : c.tutorLastReadAt;
    return {
      id: c.id,
      other: iAmLearner ? c.tutor : c.learner,
      // Moje role v této konverzaci.
      myRole: iAmLearner ? ("learner" as const) : ("tutor" as const),
      lastMessage,
      unread: !!lastMessage && lastMessage.senderId !== userId && lastMessage.createdAt > lastRead,
    };
  });
}

export async function countUnread(userId: string) {
  const conversations = await listConversations(userId);
  return conversations.filter((c) => c.unread).length;
}

/** Uloží zprávu do konverzace a označí ji odesílateli jako přečtenou. */
export async function postMessage(
  conversation: Conversation,
  senderId: string,
  body: string,
  lessonId: string | null = null,
) {
  const now = new Date();
  const readField = conversation.learnerId === senderId ? "learnerLastReadAt" : "tutorLastReadAt";
  const [message] = await db.$transaction([
    db.message.create({
      data: { conversationId: conversation.id, senderId, body, lessonId, createdAt: now },
    }),
    db.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: now, [readField]: now },
    }),
  ]);
  return message;
}
