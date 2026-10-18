import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoMark } from "@/components/SchoolLogo";
import { getCurrentUser } from "@/lib/session";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect(user.isLearner || user.isTutor ? "/doucovatele" : "/profil?vitejte=1");

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center py-12 text-center">
      <LogoMark className="h-20 w-auto sm:h-24" />
      <h1 className="font-display mt-8 text-4xl tracking-wide sm:text-5xl">DOUČOVÁNÍ</h1>
      <p className="font-display mt-3 text-sm tracking-[0.2em] text-slate-500">
        GYMNÁZIUM <span className="text-[#8DC63F]">AŠ</span>
      </p>
      <p className="mt-8 text-lg text-slate-600">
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
