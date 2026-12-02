"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { LIMITS } from "@/lib/config";
import { updateProfile, type ProfileState } from "./actions";

type Props = {
  user: {
    name: string;
    email: string;
    grade: string;
    bio: string;
    isLearner: boolean;
    isTutor: boolean;
    teachesIndividually: boolean;
    teachesGroups: boolean;
    subjectIds: string[];
  };
  subjects: { id: string; name: string }[];
};

const card = "rounded-2xl border border-slate-200 bg-white p-6";
const input =
  "w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

export function ProfileForm({ user, subjects }: Props) {
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(updateProfile, {});
  const [isTutor, setIsTutor] = useState(user.isTutor);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        // Bez `action={...}` React po odeslání nevymaže formulář, takže při chybě
        // zůstane vyplněné, co uživatel zadal.
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => formAction(formData));
      }}
    >
      <section className={card}>
        <h2 className="font-semibold">Moje role</h2>
        <p className="mt-1 text-sm text-slate-500">Můžeš mít i obě najednou.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <RoleOption
            name="isLearner"
            defaultChecked={user.isLearner}
            title="Hledám doučování"
            text="Chci najít někoho, kdo mi pomůže."
          />
          <RoleOption
            name="isTutor"
            defaultChecked={user.isTutor}
            onChange={setIsTutor}
            title="Chci doučovat"
            text="Nabízím pomoc v předmětech, které umím."
          />
        </div>
      </section>

      <section className={`${card} space-y-4`}>
        <h2 className="font-semibold">O mně</h2>
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Jméno</span>
            <input name="name" defaultValue={user.name} maxLength={LIMITS.name} required className={input} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Třída</span>
            <input name="grade" defaultValue={user.grade} maxLength={LIMITS.grade} placeholder="např. 3.A" className={input} />
          </label>
        </div>
        <p className="text-xs text-slate-500">{user.email}</p>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Něco o sobě</span>
          <textarea
            name="bio"
            defaultValue={user.bio}
            maxLength={LIMITS.bio}
            rows={4}
            placeholder={isTutor ? "Co ti jde, jak vysvětluješ, s čím umíš pomoct…" : "S čím potřebuješ pomoct…"}
            className={input}
          />
        </label>
      </section>

      {/* Skryjeme jen vizuálně, aby se předměty neztratily při dočasném vypnutí role. */}
      <section className={`${card} space-y-4 ${isTutor ? "" : "hidden"}`}>
        <div>
          <h2 className="font-semibold">Předměty, které doučuji</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {subjects.map((subject) => (
              <label key={subject.id} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="subjects"
                  value={subject.id}
                  defaultChecked={user.subjectIds.includes(subject.id)}
                  className="peer sr-only"
                />
                <span className="block rounded-full border border-slate-300 px-3 py-1.5 text-sm transition peer-checked:border-brand-500 peer-checked:bg-brand-500 peer-checked:font-medium peer-checked:text-on-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand-300">
                  {subject.name}
                </span>
              </label>
            ))}
          </div>
        </div>
        <div className="border-t border-slate-100 pt-4">
          <h2 className="font-semibold">Jak doučuji</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <RoleOption
              name="teachesIndividually"
              defaultChecked={user.teachesIndividually}
              title="Jednotlivě"
              text="Jeden na jednoho, termín domluvíme v chatu."
            />
            <RoleOption
              name="teachesGroups"
              defaultChecked={user.teachesGroups}
              title="Ve skupině"
              text="Vypíšu termín a přihlásí se víc lidí najednou."
            />
          </div>
        </div>
      </section>

      {/* Volné časy zadává jen doučovatel. */}
      <section className={`${card} flex flex-wrap items-center justify-between gap-3 ${isTutor ? "" : "hidden"}`}>
        <div>
          <h2 className="font-semibold">Kdy mám čas</h2>
          <p className="mt-1 text-sm text-slate-500">Volné časy si nastavíš v kalendáři.</p>
        </div>
        <Link
          href="/kalendar/dostupnost"
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          Nastavit dostupné termíny
        </Link>
      </section>

      <div className="flex items-center gap-4">
        <button
          disabled={pending}
          className="rounded-xl bg-brand-500 px-6 py-3 font-semibold text-on-brand hover:bg-brand-600 disabled:opacity-60"
        >
          {pending ? "Ukládám…" : "Uložit profil"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.saved && !pending && <p className="text-sm text-brand-800">Uloženo</p>}
      </div>
    </form>
  );
}

function RoleOption(props: {
  name: string;
  defaultChecked: boolean;
  title: string;
  text: string;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <label className="cursor-pointer">
      <input
        type="checkbox"
        name={props.name}
        defaultChecked={props.defaultChecked}
        onChange={(e) => props.onChange?.(e.target.checked)}
        className="peer sr-only"
      />
      <div className="h-full rounded-xl border-2 border-slate-200 p-4 transition peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-300">
        <div className="font-medium">{props.title}</div>
        <div className="mt-1 text-sm text-slate-500">{props.text}</div>
      </div>
    </label>
  );
}
