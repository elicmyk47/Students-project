import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect(user.isLearner || user.isTutor ? "/doucovatele" : "/profil?vitejte=1");

  return (
    <div className="mx-auto max-w-2xl py-12 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Doučování mezi <span className="text-indigo-600">spolužáky</span>
      </h1>
      <p className="mt-4 text-lg text-slate-600">
        Potřebuješ pomoct s matikou nebo angličtinou? Najdi staršího spolužáka, napiš mu a domluvte
        se. Umíš něco dobře? Staň se doučovatelem.
      </p>
      <Link
        href="/prihlaseni"
        className="mt-8 inline-block rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white shadow-sm hover:bg-indigo-700"
      >
        Přihlásit se školním účtem
      </Link>

      <div className="mt-16 grid gap-4 text-left sm:grid-cols-3">
        {[
          ["1. Přihlas se", "Školním Google účtem. Žádná nová hesla."],
          ["2. Najdi doučovatele", "Filtruj podle předmětu a prohlédni si profily."],
          ["3. Napiš zprávu", "Představ se a domluvte si čas a místo."],
        ].map(([title, text]) => (
          <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
