import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { isAdminEmail } from "@/lib/config";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { normalize } from "@/lib/text";
import { setTeacher } from "./actions";

/** Správa: označení skutečných učitelů školy odznakem „Vyučující“. */
export default async function AdminPage({ searchParams }: PageProps<"/sprava">) {
  const user = await requireUser();
  if (!isAdminEmail(user.email)) notFound();

  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const users = await db.user.findMany({ orderBy: [{ isTeacher: "desc" }, { name: "asc" }] });
  const needle = normalize(query);
  const results = needle ? users.filter((u) => normalize(`${u.name} ${u.email}`).includes(needle)) : users;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-xl">Správa</h1>
      <p className="mt-1 text-slate-600">
        Učitelům školy přidej odznak <strong>Vyučující</strong>. Uvidí ho všichni na jejich profilu.
      </p>

      <form className="mt-6">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Hledat podle jména nebo e-mailu…"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
      </form>

      <ul className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {results.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 p-4">
            <Avatar name={u.name} />
            <div className="min-w-0 flex-1">
              <div className="font-medium">{u.name}</div>
              <div className="truncate text-sm text-slate-500">
                {u.email}
                {u.isTutor && " · doučuje"}
              </div>
            </div>
            <form action={setTeacher.bind(null, u.id, !u.isTeacher)}>
              <button
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  u.isTeacher
                    ? "bg-slate-800 text-white hover:bg-slate-700"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {u.isTeacher ? "Odebrat odznak Vyučující" : "Označit jako vyučující"}
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
