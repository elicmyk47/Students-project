import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect(user.isLearner || user.isTutor ? "/doucovatele" : "/profil?vitejte=1");

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center py-12 text-center">
      <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">Doučování</h1>
      <p className="mt-4 text-lg text-slate-600">
        Potřebuješ pomoct s matikou nebo angličtinou? Najdi staršího spolužáka, napiš mu a domluvte
        se. Umíš něco dobře? Staň se doučovatelem.
      </p>
      <Link
        href="/prihlaseni"
        className="mt-8 inline-block rounded-xl bg-brand-500 px-6 py-3 font-semibold text-slate-900 shadow-sm hover:bg-brand-600"
      >
        Přihlásit se školním účtem
      </Link>
      <p className="mt-16 text-sm text-slate-500">Doučování mezi spolužáky</p>
    </div>
  );
}
