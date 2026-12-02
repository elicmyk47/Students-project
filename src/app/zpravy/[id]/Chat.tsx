"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { LIMITS } from "@/lib/config";
import type { LessonDTO } from "@/lib/lessons";
import type { FreeTime } from "@/lib/schedule";
import { dayFormat, dayKey, timeFormat } from "@/lib/text";
import { LessonCard } from "./LessonCard";
import { ProposeLesson } from "./ProposeLesson";
import { Icon } from "@/components/Icon";

export type ChatMessage = {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
  lessonId?: string | null;
};

function byId(lessons: LessonDTO[]) {
  return Object.fromEntries(lessons.map((l) => [l.id, l]));
}

// Jednoduchá varianta: nové zprávy se načítají každých pár sekund.
// Později lze nahradit WebSockety bez změny zbytku aplikace.
const POLL_INTERVAL_MS = 4000;

export function Chat(props: {
  conversationId: string;
  currentUserId: string;
  initialMessages: ChatMessage[];
  initialLessons: LessonDTO[];
  subjects: { id: string; name: string }[];
  freeTimes: FreeTime[];
  iAmTutor: boolean;
  // Id doučovatele, který doučuje jen ve skupině – návrh individuálního doučování se nenabízí.
  groupsOnlyTutor: string | null;
  hint: string;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState(props.initialMessages);
  const [lessons, setLessons] = useState(() => byId(props.initialLessons));
  const [proposing, setProposing] = useState(false);
  // Aktuální čas pro karty doučování (co už proběhlo); obnovuje se s každým načtením zpráv.
  const [now, setNow] = useState(() => Date.now());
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
      setNow(Date.now());
      if (!response?.ok) return;
      const data = await response.json();
      addMessages(data.messages);
      setLessons(byId(data.lessons));
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [url, lastCreatedAt, addMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  // Po vytvoření nebo změně doučování: uložit stav, přidat zprávu a přepočítat
  // společný volný čas (router.refresh načte stránku znovu ze serveru).
  // `series` = všechny termíny opakovaného doučování, které server vrátil spolu se změnou.
  function lessonChanged(lesson: LessonDTO, message?: ChatMessage, series: LessonDTO[] = []) {
    setLessons((current) => ({ ...current, ...byId(series), [lesson.id]: lesson }));
    if (message) addMessages([message]);
    router.refresh();
  }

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
          const lesson = message.lessonId ? lessons[message.lessonId] : undefined;
          return (
            <div key={message.id}>
              {newDay && (
                <div className="py-2 text-center text-xs font-medium text-slate-400">{dayFormat.format(date)}</div>
              )}
              <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                {lesson ? (
                  <LessonCard
                    lesson={lesson}
                    series={
                      lesson.seriesId ? Object.values(lessons).filter((l) => l.seriesId === lesson.seriesId) : [lesson]
                    }
                    currentUserId={props.currentUserId}
                    now={now}
                    onChanged={lessonChanged}
                  />
                ) : (
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                      mine ? "rounded-br-sm bg-brand-500 text-on-brand" : "rounded-bl-sm border border-slate-200 bg-white"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{message.body}</p>
                    <p className={`mt-0.5 text-right text-[11px] ${mine ? "text-on-brand/70" : "text-slate-400"}`}>
                      {timeFormat.format(date)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {proposing && (
        <ProposeLesson
          conversationId={props.conversationId}
          subjects={props.subjects}
          freeTimes={props.freeTimes}
          iAmTutor={props.iAmTutor}
          onClose={() => setProposing(false)}
          onCreated={(lesson, message, series) => {
            lessonChanged(lesson, message, series);
            setProposing(false);
          }}
        />
      )}

      <form
        className="border-t border-slate-200 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
        {props.groupsOnlyTutor && (
          <p className="mb-2 text-sm text-slate-500">
            Doučuje jen ve skupině –{" "}
            <Link href={`/doucovatele/${props.groupsOnlyTutor}`} className="font-medium text-brand-800 underline">
              podívej se na vypsané skupiny
            </Link>
            .
          </p>
        )}
        <div className="flex items-end gap-2">
          {!props.groupsOnlyTutor && (
            <button
              type="button"
              onClick={() => setProposing((p) => !p)}
              title="Navrhnout doučování"
              aria-label="Navrhnout doučování"
              className={`rounded-xl border px-3 py-3 text-slate-600 transition ${
                proposing ? "border-brand-500 bg-brand-100" : "border-slate-300 hover:bg-slate-50"
              }`}
            >
              <Icon name="calendar" className="h-5 w-5" />
            </button>
          )}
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
            className="max-h-32 flex-1 resize-none rounded-xl border border-slate-300 px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <button
            disabled={sending || !draft.trim()}
            className="rounded-xl bg-brand-500 px-5 py-2.5 font-semibold text-on-brand hover:bg-brand-600 disabled:opacity-50"
          >
            Odeslat
          </button>
        </div>
      </form>
    </>
  );
}
