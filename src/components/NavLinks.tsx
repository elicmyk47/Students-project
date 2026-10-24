"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// `short` je kratší popisek pro úzké obrazovky.
const LINKS: { href: string; label: string; short?: string }[] = [
  { href: "/doucovatele", label: "Najít doučovatele", short: "Doučovatelé" },
  { href: "/skupiny", label: "Skupiny" },
  { href: "/zpravy", label: "Zprávy" },
  { href: "/kalendar", label: "Kalendář" },
  { href: "/profil", label: "Můj profil", short: "Profil" },
];

const ADMIN_LINK: (typeof LINKS)[number] = { href: "/sprava", label: "Správa" };

/** `badges`: číslo u odkazu, např. počet nepřečtených zpráv. */
export function NavLinks({ badges, isAdmin }: { badges: Record<string, number>; isAdmin: boolean }) {
  const pathname = usePathname();
  const links = isAdmin ? [...LINKS, ADMIN_LINK] : LINKS;

  return (
    <nav className="-mx-1 mt-2 flex w-full items-center gap-1 overflow-x-auto text-sm md:order-1 md:mx-0 md:mt-0 md:w-auto md:flex-1">
      {links.map(({ href, label, short }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 font-medium md:px-3 transition ${
              active ? "bg-brand-50 text-brand-800" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {short ? (
              <>
                <span className="md:hidden">{short}</span>
                <span className="hidden md:inline">{label}</span>
              </>
            ) : (
              label
            )}
            {(badges[href] ?? 0) > 0 && (
              <span className="rounded-full bg-brand-500 px-1.5 text-xs font-semibold text-slate-900">{badges[href]}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
