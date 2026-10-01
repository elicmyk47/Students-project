import { initials } from "@/lib/text";

const COLORS = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
];

const SIZES = { sm: "h-10 w-10 text-sm", lg: "h-20 w-20 text-2xl" };

export function Avatar({ name, size = "sm" }: { name: string; size?: keyof typeof SIZES }) {
  // Stejné jméno má vždy stejnou barvu.
  const hash = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${SIZES[size]} ${COLORS[hash % COLORS.length]}`}
    >
      {initials(name)}
    </div>
  );
}
