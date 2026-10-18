// Logo podle znaku Gymnázia Aš: pyramida z teček, nahoře zelená.
const ROWS = 6;
const GAP = 10; // vzdálenost teček
const R = 3.4; // poloměr tečky

// Odstín podle vzdálenosti od okraje pyramidy: okraje tmavé, střed světlejší.
const SHADES = ["#4a4a4a", "#8c8c8c", "#b9b9b9"];

const DOTS = Array.from({ length: ROWS }, (_, row) =>
  Array.from({ length: row + 1 }, (_, i) => {
    const fromEdge = Math.min(i, row - i);
    return {
      x: (i - row / 2) * GAP,
      y: row * GAP * 0.87,
      fill: row === 0 ? "var(--color-brand-500)" : SHADES[Math.min(fromEdge, SHADES.length - 1)],
    };
  }),
).flat();

const HALF_WIDTH = ((ROWS - 1) / 2) * GAP + R;
const HEIGHT = (ROWS - 1) * GAP * 0.87 + 2 * R;

/** Jen značka (pyramida). */
export function LogoMark({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg viewBox={`${-HALF_WIDTH} ${-R} ${HALF_WIDTH * 2} ${HEIGHT}`} className={className} aria-hidden>
      {DOTS.map((d) => (
        <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r={R} fill={d.fill} />
      ))}
    </svg>
  );
}

/** Značka + nápis do hlavičky. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="h-7 w-auto" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[13px] tracking-wide text-slate-900">DOUČOVÁNÍ</span>
        <span className="font-display mt-1 text-[8.5px] tracking-wider text-slate-500">
          GYMNÁZIUM <span className="text-brand-600">AŠ</span>
        </span>
      </span>
    </span>
  );
}
