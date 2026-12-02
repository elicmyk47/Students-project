"use client";

import Link from "next/link";
import { useState } from "react";
import { LESSON_DURATIONS, LESSON_LIMITS, LESSON_REPEAT_MAX, everyWeekday, type LessonDTO } from "@/lib/lessons";
import type { FreeTime } from "@/lib/schedule";
import { dayKey, shortDayFormat, timeFormat } from "@/lib/text";
import type { ChatMessage } from "./Chat";
import { Icon } from "@/components/Icon";

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

/** Formulář pro návrh doučování s nabídkou společného volného času. */
export function ProposeLesson(props: {
  conversationId: string;
  subjects: { id: string; name: string }[];
  freeTimes: FreeTime[];
  iAmTutor: boolean; // volné časy jsou vždy doučovatelovy
  onCreated: (lesson: LessonDTO, message: ChatMessage, series?: LessonDTO[]) => void;
  onClose: () => void;
}) {
  const [subjectId, setSubjectId] = useState(props.subjects[0]?.id ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(60);
  const [repeat, setRepeat] = useState(1);
  const [topic, setTopic] = useState("");
  const [place, setPlace] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  function pick(free: FreeTime) {
    const start = new Date(free.start);
    const length = (new Date(free.end).getTime() - start.getTime()) / 60_000;
    setSelected(free.start);
    setDate(dayKey(start));
    setTime(timeFormat.format(start));
    // Nejdelší nabízená délka, která se vejde (nejvýš hodina).
    setDuration([...LESSON_DURATIONS].reverse().find((d) => d <= Math.min(60, length)) ?? 30);
  }

  async function submit() {
    setSending(true);
    setError(null);
    const response = await fetch(`/api/conversations/${props.conversationId}/lessons`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subjectId, date, time, duration, repeat, topic, place }),
    }).catch(() => null);
    setSending(false);
    const data = await response?.json().catch(() => null);
    if (!response?.ok) {
      setError(data?.error ?? "Návrh se nepodařilo odeslat.");
      return;
    }
    props.onCreated(data.lesson, data.message, data.lessons);
  }

  return (
    <form
      className="max-h-[60vh] space-y-4 overflow-y-auto border-t border-slate-200 bg-brand-50 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Navrhnout doučování</h3>
        <button type="button" onClick={props.onClose} className="text-slate-400 hover:text-slate-700" aria-label="Zavřít">
          <Icon name="close" />
        </button>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">
          {props.iAmTutor ? "Kdy máš volno" : "Kdy má doučovatel volno"} (příští 2 týdny)
        </p>
        {props.freeTimes.length === 0 ? (
          props.iAmTutor ? (
            <p className="text-sm text-slate-600">
              Nemáš zadané žádné volné časy. Nastav si{" "}
              <Link href="/kalendar/dostupnost" className="font-medium text-brand-800 underline">
                dostupné termíny
              </Link>
              , nebo níže zadej vlastní termín.
            </p>
          ) : (
            <p className="text-sm text-slate-600">
              Doučovatel zatím nemá zadané volné časy – níže zadej vlastní termín.
            </p>
          )
        ) : (
          <div className="flex flex-wrap gap-2">
            {props.freeTimes.map((free) => {
              const start = new Date(free.start);
              const end = new Date(free.end);
              return (
                <button
                  type="button"
                  key={free.start}
                  onClick={() => pick(free)}
                  className={`rounded-lg border px-3 py-1.5 text-sm transition ${
                    selected === free.start
                      ? "border-brand-600 bg-brand-500 font-medium text-on-brand"
                      : "border-slate-300 bg-white hover:border-brand-500"
                  }`}
                >
                  {shortDayFormat.format(start)} {timeFormat.format(start)}–{timeFormat.format(end)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Předmět</span>
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className={field}>
            {props.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Datum</span>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setSelected(null);
            }}
            className={field}
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Začátek</span>
            <input
              type="time"
              required
              step={300}
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                setSelected(null);
              }}
              className={field}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Délka</span>
            <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className={field}>
              {LESSON_DURATIONS.map((d) => (
                <option key={d} value={d}>
                  {d} min
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Opakování</span>
          <select value={repeat} onChange={(e) => setRepeat(Number(e.target.value))} className={field}>
            <option value={1}>Jen jednou</option>
            {Array.from({ length: LESSON_REPEAT_MAX - 1 }, (_, i) => i + 2).map((n) => (
              <option key={n} value={n}>
                {date ? `${capitalize(everyWeekday(`${date}T12:00:00`))}` : "Každý týden"}, {n}×
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">Co přesně chceš probrat?</span>
          <textarea
            required
            rows={2}
            value={topic}
            maxLength={LESSON_LIMITS.topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="např. lineární rovnice – v pátek píšeme písemku"
            className={field}
          />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">
            Kde <span className="font-normal text-slate-500">(nepovinné)</span>
          </span>
          <input
            value={place}
            maxLength={LESSON_LIMITS.place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder="např. školní knihovna, online"
            className={field}
          />
        </label>
      </div>

      <div className="flex items-center gap-3">
        <button
          disabled={sending}
          className="rounded-xl bg-brand-500 px-5 py-2.5 font-semibold text-on-brand hover:bg-brand-600 disabled:opacity-50"
        >
          {sending ? "Odesílám…" : "Poslat návrh"}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </form>
  );
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
