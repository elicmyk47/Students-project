"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/doucovatele", label: "Najít doučovatele" },
  { href: "/zpravy", label: "Zprávy" },
  { href: "/profil", label: "Můj profil" },
];

export function NavLinks({ unread }: { unread: number }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 items-center gap-1 overflow-x-auto text-sm">
      {LINKS.map(({ href, label }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 font-medium transition ${
              active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {label}
            {href === "/zpravy" && unread > 0 && (
              <span className="rounded-full bg-indigo-600 px-1.5 text-xs text-white">{unread}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
