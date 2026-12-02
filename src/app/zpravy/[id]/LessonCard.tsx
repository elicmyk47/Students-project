"use client";

import { useState } from "react";
import { LESSON_STATUS, everyWeekday, type LessonDTO } from "@/lib/lessons";
import { dayFormat, shortDayFormat, timeFormat } from "@/lib/text";
import { Icon } from "@/components/Icon";
import type { ChatMessage } from "./Chat";

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  [LESSON_STATUS.proposed]: { label: "Čeká na potvrzení", className: "bg-amber-100 text-amber-800" },
  [LESSON_STATUS.accepted]: { label: "Potvrzeno", className: "bg-brand-100 text-brand-800" },
  [LESSON_STATUS.declined]: { label: "Odmítnuto", className: "bg-slate-100 text-slate-500" },
  [LESSON_STATUS.cancelled]: { label: "Zrušeno", className: "bg-slate-100 text-slate-500" },
};

/** Karta s návrhem doučování uvnitř chatu. */
export function LessonCard(props: {
  lesson: LessonDTO;
  series: LessonDTO[]; // všechny termíny opakovaného doučování (u jednorázového jen tento)
  currentUserId: string;
  now: number;
  onChanged: (lesson: LessonDTO, message?: ChatMessage, series?: LessonDTO[]) => void;
}) {
  const { lesson } = props;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = new Date(lesson.startsAt);
  const end = new Date(lesson.endsAt);
  const isProposer = lesson.proposerId === props.currentUserId;
  const isFuture = start.getTime() > props.now;
  const finished = lesson.status === LESSON_STATUS.accepted && end.getTime() <= props.now;
  const isLearner = lesson.learnerId === props.currentUserId;
  const repeating = props.series.length > 1;
  const last = repeating ? props.series.reduce((a, b) => (a.startsAt > b.startsAt ? a : b)) : lesson;
  const status = finished ? { label: "Proběhlo", className: "bg-slate-100 text-slate-600" } : STATUS_LABELS[lesson.status];
  const inactive = lesson.status === LESSON_STATUS.declined || lesson.status === LESSON_STATUS.cancelled;

  async function act(action: "accept" | "decline" | "cancel" | "like" | "unlike") {
    setBusy(true);
    setError(null);
    const response = await fetch(`/api/lessons/${lesson.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    }).catch(() => null);
    setBusy(false);
    const data = await response?.json().catch(() => null);
    if (!response?.ok) {
      setError(data?.error ?? "Nepovedlo se, zkus to znovu.");
      return;
    }
    props.onChanged(data.lesson, data.message, data.lessons);
  }

  return (
    <div
      className={`w-full max-w-sm rounded-2xl border-2 bg-white p-4 shadow-sm ${
        inactive ? "border-slate-200 opacity-70" : lesson.status === LESSON_STATUS.accepted ? "border-brand-500" : "border-amber-300"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Doučování</span>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}>{status.label}</span>
      </div>
      <div className={`mt-2 text-lg font-semibold ${inactive ? "line-through" : ""}`}>{lesson.subject.name}</div>
      {repeating ? (
        <div className="text-sm text-slate-700">
          <span className="font-medium">{capitalize(everyWeekday(start))}</span> · {timeFormat.format(start)}–
          {timeFormat.format(end)}
          <div className="text-slate-500">
            {props.series.length}× · od {shortDayFormat.format(start)} do {shortDayFormat.format(new Date(last.startsAt))}
          </div>
        </div>
      ) : (
        <div className="text-sm text-slate-700">
          {dayFormat.format(start)} · {timeFormat.format(start)}–{timeFormat.format(end)}
        </div>
      )}
      <p className="mt-2 text-sm">
        <span className="text-slate-500">Téma: </span>
        {lesson.topic}
      </p>
      {lesson.place && (
        <p className="text-sm">
          <span className="text-slate-500">Místo: </span>
          {lesson.place}
        </p>
      )}

      {lesson.status === LESSON_STATUS.proposed && !isProposer && isFuture && (
        <div className="mt-3 flex gap-2">
          <button
            disabled={busy}
            onClick={() => act("accept")}
            className="flex-1 rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-on-brand hover:bg-brand-600 disabled:opacity-50"
          >
            Potvrdit
          </button>
          <button
            disabled={busy}
            onClick={() => act("decline")}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
          >
            Odmítnout
          </button>
        </div>
      )}
      {lesson.status === LESSON_STATUS.proposed && isProposer && (
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-500">Čeká se na odpověď druhé strany.</span>
          <button
            disabled={busy}
            onClick={() => act("cancel")}
            className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 disabled:opacity-50"
          >
            Stáhnout návrh
          </button>
        </div>
      )}
      {lesson.status === LESSON_STATUS.accepted && isFuture && (
        <div className="mt-3 text-right">
          <button
            disabled={busy}
            onClick={() => {
              if (confirm(repeating ? "Opravdu zrušit všechny zbývající termíny?" : "Opravdu zrušit domluvené doučování?"))
                act("cancel");
            }}
            className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            {repeating ? "Zrušit zbývající termíny" : "Zrušit doučování"}
          </button>
        </div>
      )}
      {finished && isLearner && !repeating && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="text-sm text-slate-600">Líbilo se ti doučování?</span>
          <button
            disabled={busy}
            onClick={() => act(lesson.thumbsUp ? "unlike" : "like")}
            aria-pressed={lesson.thumbsUp}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition disabled:opacity-50 ${
              lesson.thumbsUp
                ? "border-brand-600 bg-brand-500 text-on-brand"
                : "border-slate-300 text-slate-600 hover:border-brand-500"
            }`}
          >
            <Icon name="thumbsUp" />
            {lesson.thumbsUp ? "Líbilo" : "Líbilo se mi"}
          </button>
        </div>
      )}
      {finished && !isLearner && !repeating && lesson.thumbsUp && (
        <p className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-sm text-brand-800">
          <Icon name="thumbsUp" />
          Doučovanému se doučování líbilo.
        </p>
      )}
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
