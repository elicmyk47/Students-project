"use client";

import { startTransition, useActionState } from "react";
import { createGroupAction, type CreateGroupState } from "../actions";

// Stejné hodnoty jako v src/lib/groups.ts (ten se do prohlížeče nenačítá).
const DURATIONS = [45, 60, 90, 120];
const CAPACITY = { min: 2, max: 20 };

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

export function NewGroupForm({ subjects }: { subjects: { id: string; name: string }[] }) {
  const [state, formAction, pending] = useActionState<CreateGroupState, FormData>(createGroupAction, {});

  return (
    <form
      className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
      onSubmit={(e) => {
        // Bez automatického vymazání formuláře, aby při chybě zůstalo vyplněné.
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => formAction(formData));
      }}
    >
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Předmět</span>
        <select name="subjectId" className={field}>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Co se bude probírat</span>
        <input name="topic" required maxLength={300} placeholder="např. Příprava na písemku – kvadratické rovnice" className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Datum</span>
          <input type="date" name="date" required className={field} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Začátek</span>
          <input type="time" name="time" required step={300} className={field} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Délka</span>
          <select name="duration" defaultValue={60} className={field}>
            {DURATIONS.map((d) => (
              <option key={d} value={d}>
                {d} min
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Počet míst</span>
          <input type="number" name="capacity" required min={CAPACITY.min} max={CAPACITY.max} defaultValue={6} className={field} />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block font-medium">
            Kde <span className="font-normal text-slate-500">(nepovinné)</span>
          </span>
          <input name="place" maxLength={100} placeholder="např. učebna 12, online" className={field} />
        </label>
      </div>

      <div className="flex items-center gap-4 pt-2">
        <button
          disabled={pending}
          className="rounded-xl bg-brand-500 px-6 py-3 font-semibold text-slate-900 hover:bg-brand-600 disabled:opacity-60"
        >
          {pending ? "Ukládám…" : "Vypsat skupinu"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      </div>
    </form>
  );
}
