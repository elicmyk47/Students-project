import { Icon } from "./Icon";

/** Tlačítko „Líbilo se mi“ do formuláře (odeslání přepne palec nahoru). */
export function ThumbsButton({ active }: { active: boolean }) {
  return (
    <button
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
        active ? "border-brand-600 bg-brand-500 text-slate-900" : "border-slate-300 text-slate-600 hover:border-brand-500"
      }`}
    >
      <Icon name="thumbsUp" />
      {active ? "Líbilo" : "Líbilo se mi"}
    </button>
  );
}
