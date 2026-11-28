/**
 * Bidang koordinat a–b: a pada garis bilangan mendatar, b pada garis bilangan tegak (hlm. 115, 154–158).
 * Hubungan yang tetap (b = total − a, atau a' = a) tampak sebagai GARIS lurus.
 */
export function CoordGraph({ total, x, color, yLabel = 'b' }: { total: number | null; x: number; color: string; yLabel?: string }) {
  const max = total ?? 180;
  const P = 34; // margin
  const S = 180; // ukuran sumbu
  const px = (v: number) => P + (v / max) * S;
  const py = (v: number) => P + S - (v / max) * S;
  const yAt = (v: number) => (total === null ? v : total - v);
  const ticks = [0, max / 2, max];
  return (
    <svg
      viewBox="0 0 240 240"
      role="img"
      aria-label={`Grafik ${yLabel} = ${total === null ? 'a' : `${total} − a`}. Titik a = ${x}`}
      className="mx-auto w-full max-w-[300px]"
    >
      {/* sumbu */}
      <line x1={P} y1={P + S} x2={P + S + 8} y2={P + S} stroke="var(--ink)" strokeWidth="2" />
      <line x1={P} y1={P + S} x2={P} y2={P - 8} stroke="var(--ink)" strokeWidth="2" />
      {ticks.map((t) => (
        <g key={t}>
          <text x={px(t)} y={P + S + 16} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
            {t}
          </text>
          <text x={P - 6} y={py(t) + 4} textAnchor="end" fontSize="11" fill="var(--ink-muted)">
            {t}
          </text>
        </g>
      ))}
      <text x={P + S + 4} y={P + S - 6} fontSize="13" fontWeight="700" fill="var(--ink)">
        a
      </text>
      <text x={P + 6} y={P - 4} fontSize="13" fontWeight="700" fill="var(--ink)">
        {yLabel}
      </text>
      {/* garis hubungan */}
      <line x1={px(0)} y1={py(yAt(0))} x2={px(max)} y2={py(yAt(max))} stroke={color} strokeWidth="3" />
      {/* titik yang ditanyakan */}
      <line x1={px(x)} y1={P + S} x2={px(x)} y2={py(yAt(x))} stroke="var(--ink-muted)" strokeDasharray="4 4" strokeWidth="1.5" />
      <line x1={P} y1={py(yAt(x))} x2={px(x)} y2={py(yAt(x))} stroke="var(--ink-muted)" strokeDasharray="4 4" strokeWidth="1.5" />
      <circle cx={px(x)} cy={py(yAt(x))} r="6" fill={color} stroke="var(--surface)" strokeWidth="2" />
      <text x={px(x)} y={P + S - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">
        {x}
      </text>
      <text x={P + 8} y={py(yAt(x)) - 6} fontSize="14" fontWeight="700" fill="var(--ask)">
        ?
      </text>
    </svg>
  );
}
