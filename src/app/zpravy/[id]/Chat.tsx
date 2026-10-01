"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LIMITS } from "@/lib/config";
import { dayFormat, dayKey, timeFormat } from "@/lib/text";

export type ChatMessage = { id: string; senderId: string; body: string; createdAt: string };

// Jednoduchá varianta: nové zprávy se načítají každých pár sekund.
// Později lze nahradit WebSockety bez změny zbytku aplikace.
const POLL_INTERVAL_MS = 4000;

export function Chat(props: {
  conversationId: string;
  currentUserId: string;
  initialMessages: ChatMessage[];
  hint: string;
}) {
  const [messages, setMessages] = useState(props.initialMessages);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const url = `/api/conversations/${props.conversationId}/messages`;

  const addMessages = useCallback((incoming: ChatMessage[]) => {
    if (incoming.length === 0) return;
    setMessages((current) => {
      const known = new Set(current.map((m) => m.id));
      const fresh = incoming.filter((m) => !known.has(m.id));
      return fresh.length ? [...current, ...fresh] : current;
    });
  }, []);

  const lastCreatedAt = messages.at(-1)?.createdAt;

  useEffect(() => {
    const timer = setInterval(async () => {
      const query = lastCreatedAt ? `?after=${encodeURIComponent(lastCreatedAt)}` : "";
      const response = await fetch(url + query).catch(() => null);
      if (response?.ok) addMessages((await response.json()).messages);
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [url, lastCreatedAt, addMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  async function send() {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    }).catch(() => null);
    setSending(false);
    if (!response?.ok) {
      setError("Zprávu se nepodařilo odeslat. Zkus to znovu.");
      return;
    }
    addMessages([(await response.json()).message]);
    setDraft("");
  }

  return (
    <>
      <div className="flex-1 space-y-2 overflow-y-auto bg-slate-50 p-4">
        {messages.length === 0 && <p className="py-10 text-center text-sm text-slate-500">{props.hint}</p>}
        {messages.map((message, i) => {
          const mine = message.senderId === props.currentUserId;
          const date = new Date(message.createdAt);
          const previous = messages[i - 1];
          const newDay = !previous || dayKey(new Date(previous.createdAt)) !== dayKey(date);
          return (
            <div key={message.id}>
              {newDay && (
                <div className="py-2 text-center text-xs font-medium text-slate-400">{dayFormat.format(date)}</div>
              )}
              <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                    mine ? "rounded-br-sm bg-indigo-600 text-white" : "rounded-bl-sm border border-slate-200 bg-white"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{message.body}</p>
                  <p className={`mt-0.5 text-right text-[11px] ${mine ? "text-indigo-200" : "text-slate-400"}`}>
                    {timeFormat.format(date)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form
        className="border-t border-slate-200 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            maxLength={LIMITS.message}
            rows={1}
            placeholder="Napiš zprávu…"
            className="max-h-32 flex-1 resize-none rounded-xl border border-slate-300 px-4 py-2.5 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            disabled={sending || !draft.trim()}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Odeslat
          </button>
        </div>
      </form>
    </>
  );
}
