import { RECOMMENDED_THRESHOLD } from "@/lib/config";
import { Icon } from "./Icon";

/** Odznaky u doučovatele: „Vyučující“ (učitel školy), „Doporučeno“ a počet palců nahoru. */
export function TutorBadges({ isTeacher, thumbs, size = "sm" }: { isTeacher: boolean; thumbs: number; size?: "sm" | "md" }) {
  const text = size === "md" ? "text-sm" : "text-xs";
  return (
    <span className={`flex flex-wrap items-center gap-1.5 ${text}`}>
      {isTeacher && (
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 font-medium text-white">
          <Icon name="teacher" className="h-3.5 w-3.5" />
          Vyučující
        </span>
      )}
      {thumbs >= RECOMMENDED_THRESHOLD && (
        <span
          className="inline-flex items-center gap-1 rounded-md bg-brand-500 px-2 py-0.5 font-medium text-slate-900"
          title={`Aspoň ${RECOMMENDED_THRESHOLD} palců nahoru od doučovaných`}
        >
          <Icon name="star" className="h-3.5 w-3.5" />
          Doporučeno
        </span>
      )}
      {thumbs > 0 && (
        <span className="inline-flex items-center gap-1 text-slate-500" title="Palce nahoru od doučovaných">
          <Icon name="thumbsUp" className="h-3.5 w-3.5" />
          {thumbs}
        </span>
      )}
    </span>
  );
}
