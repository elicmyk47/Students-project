import Link from "next/link";

const TABS = [
  { href: "/kalendar", label: "Můj kalendář" },
  { href: "/kalendar/dostupnost", label: "Dostupné termíny" },
];

export function CalendarTabs({ active }: { active: string }) {
  return (
    <div className="mb-6 inline-flex rounded-xl bg-white p-1 shadow-sm">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab.href === active ? "bg-brand-500 text-slate-900" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
