// Znak Gymnázia Aš: tečky ve tvaru dvou vrcholů, nejvyšší tečka zelená.
// Souřadnice podle souboru s logem školy.
// Tmavé tečky přes CSS proměnnou, aby byly vidět i v tmavém režimu (viz globals.css).
const DARK = "var(--logo-dark)";
const DOTS: [x: number, y: number, fill: string][] = [
  [338, 64, "#8DC63F"],
  [318, 82, DARK],
  [358, 82, DARK],
  [258, 100, DARK],
  [298, 100, DARK],
  [338, 100, "#9E9E9E"],
  [378, 100, DARK],
  [238, 118, DARK],
  [278, 118, DARK],
  [318, 118, "#BDBDBD"],
  [358, 118, "#9E9E9E"],
  [398, 118, DARK],
  [218, 136, DARK],
  [258, 136, "#9E9E9E"],
  [298, 136, "#C8C8C8"],
  [338, 136, "#E0E0E0"],
  [378, 136, "#BDBDBD"],
  [418, 136, DARK],
];
const R = 8.5;

/** Jen značka (tečky). */
export function LogoMark({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="208 54 222 92" className={className} aria-hidden>
      {DOTS.map(([x, y, fill]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={y === 64 ? 9 : R} fill={fill} />
      ))}
    </svg>
  );
}

/** Značka + nápis do hlavičky. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="h-6 w-auto" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[13px] tracking-wide text-slate-900">DOUČOVÁNÍ</span>
        <span className="font-display mt-1 text-[8.5px] tracking-wider text-slate-500">
          GYMNÁZIUM <span className="text-[#8DC63F]">AŠ</span>
        </span>
      </span>
    </span>
  );
}
