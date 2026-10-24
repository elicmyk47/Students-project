"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";

// `short` je popisek do spodní lišty na mobilu.
type NavLink = { href: string; label: string; short: string; icon: IconName };

const LINKS: NavLink[] = [
  { href: "/doucovatele", label: "Najít doučovatele", short: "Hledat", icon: "search" },
  { href: "/skupiny", label: "Skupiny", short: "Skupiny", icon: "users" },
  { href: "/zpravy", label: "Zprávy", short: "Zprávy", icon: "message" },
  { href: "/kalendar", label: "Kalendář", short: "Kalendář", icon: "calendar" },
  { href: "/profil", label: "Můj profil", short: "Profil", icon: "user" },
];

const ADMIN_LINK: NavLink = { href: "/sprava", label: "Správa", short: "Správa", icon: "shield" };

/**
 * Menu: na počítači v hlavičce, na mobilu jako lišta dole (jako v mobilních aplikacích).
 * `badges`: číslo u odkazu, např. počet nepřečtených zpráv.
 */
export function NavLinks({ badges, isAdmin }: { badges: Record<string, number>; isAdmin: boolean }) {
  const pathname = usePathname();
  const links = isAdmin ? [...LINKS, ADMIN_LINK] : LINKS;

  return (
    <>
      <nav className="hidden flex-1 items-center gap-1 text-sm md:order-1 md:flex">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 font-medium transition ${
              pathname.startsWith(href) ? "bg-brand-50 text-brand-800" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {label}
            <Badge count={badges[href]} />
          </Link>
        ))}
      </nav>

      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {links.map(({ href, short, icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`relative flex flex-1 flex-col items-center gap-0.5 pb-2 pt-2.5 text-[11px] font-medium ${
                active ? "text-brand-800" : "text-slate-500"
              }`}
            >
              {active && <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-brand-500" />}
              <span className="relative">
                <Icon name={icon} className="h-6 w-6" />
                {(badges[href] ?? 0) > 0 && (
                  <span className="absolute -right-2.5 -top-1.5">
                    <Badge count={badges[href]} />
                  </span>
                )}
              </span>
              {short}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

function Badge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="rounded-full bg-brand-500 px-1.5 text-xs font-semibold leading-5 text-slate-900">{count}</span>
  );
}
