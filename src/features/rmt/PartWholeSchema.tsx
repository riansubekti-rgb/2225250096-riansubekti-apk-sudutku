/**
 * Skema bagian–keseluruhan "∧" (Davydov; Kinard & Kozulin hlm. 69–70): keseluruhan di puncak,
 * dua bagian di bawah. Bagian yang hilang = keseluruhan − bagian yang diketahui.
 */
export function PartWholeSchema({ whole, left, right }: { whole: string; left: string; right: string }) {
  return (
    <svg viewBox="0 0 220 130" role="img" aria-label={`Skema: ${whole} terdiri dari ${left} dan ${right}`} className="mx-auto w-full max-w-[280px]">
      <line x1="110" y1="38" x2="50" y2="92" stroke="var(--ink)" strokeWidth="3" />
      <line x1="110" y1="38" x2="170" y2="92" stroke="var(--ink)" strokeWidth="3" />
      {[
        [110, 22, whole],
        [50, 110, left],
        [170, 110, right],
      ].map(([x, y, t]) => (
        <g key={`${x}-${y}`}>
          <rect x={(x as number) - 38} y={(y as number) - 18} width="76" height="34" rx="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.5" />
          <text x={x as number} y={(y as number) + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--ink)">
            {t as string}
          </text>
        </g>
      ))}
    </svg>
  );
}
