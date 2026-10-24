import { Icon } from "./Icon";

/** Jak doučovatel doučuje: jednotlivce, skupiny, nebo obojí. */
export function TeachingMode({ individually, groups }: { individually: boolean; groups: boolean }) {
  if (!groups) return null; // jen individuálně je výchozí stav, není třeba ho zdůrazňovat
  return (
    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
      <Icon name="users" className="h-3.5 w-3.5" />
      {individually ? "Jednotlivě i ve skupině" : "Jen ve skupině"}
    </span>
  );
}
