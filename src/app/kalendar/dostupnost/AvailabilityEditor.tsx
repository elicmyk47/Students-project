"use client";

import { startTransition, useActionState, useState } from "react";
import { WEEKDAYS_LONG, minutesToTime, type MinuteRange } from "@/lib/time";
import { saveAvailability, type AvailabilityState } from "./actions";
import { Icon } from "@/components/Icon";

// Nabídka časů po půlhodinách od 6:00 do 22:00.
const TIMES = Array.from({ length: 33 }, (_, i) => 6 * 60 + i * 30);
const DEFAULT_RANGE: MinuteRange = { startMinute: 14 * 60, endMinute: 16 * 60 };

type Week = Record<number, MinuteRange[]>;

export function AvailabilityEditor({ initial }: { initial: Week }) {
  const [week, setWeek] = useState<Week>(initial);
  const [state, formAction, pending] = useActionState<AvailabilityState, FormData>(saveAvailability, {});
  const [dirty, setDirty] = useState(false);

  function update(weekday: number, ranges: MinuteRange[]) {
    setWeek((w) => ({ ...w, [weekday]: ranges }));
    setDirty(true);
  }

  function addRange(weekday: number) {
    const ranges = week[weekday] ?? [];
    const last = ranges.at(-1);
    const next =
      last && last.endMinute + 60 <= 22 * 60
        ? { startMinute: last.endMinute, endMinute: last.endMinute + 60 }
        : DEFAULT_RANGE;
    update(weekday, [...ranges, next]);
  }

  return (
    <form
      className="mt-6 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.set("slots", JSON.stringify(week));
        startTransition(() => formAction(formData));
        setDirty(false);
      }}
    >
      {WEEKDAYS_LONG.map((label, index) => {
        const weekday = index + 1;
        const ranges = week[weekday] ?? [];
        return (
          <div key={weekday} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-start">
            <div className="w-24 pt-2 font-medium">{label}</div>
            <div className="flex-1 space-y-2">
              {ranges.length === 0 && <p className="pt-2 text-sm text-slate-400">Nemám čas</p>}
              {ranges.map((range, i) => (
                <div key={i} className="flex items-center gap-2">
                  <TimeSelect
                    value={range.startMinute}
                    onChange={(startMinute) =>
                      update(weekday, ranges.map((r, j) => (j === i ? { ...r, startMinute } : r)))
                    }
                    label="Od"
                  />
                  <span className="text-slate-400">–</span>
                  <TimeSelect
                    value={range.endMinute}
                    onChange={(endMinute) =>
                      update(weekday, ranges.map((r, j) => (j === i ? { ...r, endMinute } : r)))
                    }
                    label="Do"
                  />
                  <button
                    type="button"
                    onClick={() => update(weekday, ranges.filter((_, j) => j !== i))}
                    className="rounded-lg px-2 py-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label="Odebrat čas"
                  >
                    <Icon name="close" />
                  </button>
                  {range.endMinute <= range.startMinute && (
                    <span className="text-xs text-red-600">Konec musí být po začátku</span>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => addRange(weekday)}
              className="self-start rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
            >
              + Přidat čas
            </button>
          </div>
        );
      })}

      <div className="flex items-center gap-4 pt-2">
        <button
          disabled={pending}
          className="rounded-xl bg-brand-500 px-6 py-3 font-semibold text-slate-900 hover:bg-brand-600 disabled:opacity-60"
        >
          {pending ? "Ukládám…" : "Uložit dostupnost"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.saved && !pending && !dirty && <p className="text-sm text-brand-800">Uloženo</p>}
      </div>
    </form>
  );
}

function TimeSelect({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
    >
      {TIMES.map((t) => (
        <option key={t} value={t}>
          {minutesToTime(t)}
        </option>
      ))}
    </select>
  );
}
