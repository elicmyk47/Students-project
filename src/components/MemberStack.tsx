import { Avatar } from "./Avatar";

/** Překrývající se kolečka s iniciálami (max. `max`, zbytek jako „+N“) – úsporné i na mobilu. */
export function MemberStack({ names, max = 4 }: { names: string[]; max?: number }) {
  if (names.length === 0) return null;
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return (
    <span className="flex -space-x-1" aria-label={names.join(", ")} title={names.join(", ")}>
      {shown.map((name, i) => (
        <Avatar key={`${name}-${i}`} name={name} size="xs" className="ring-2 ring-white" />
      ))}
      {rest > 0 && (
        <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-600 ring-2 ring-white">
          +{rest}
        </span>
      )}
    </span>
  );
}
