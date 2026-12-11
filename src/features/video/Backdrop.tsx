import type { ReactNode } from 'react';
import { polar, VERT_BASE } from '../../domain/geometry/figure';

export type Theme = 'bridge' | 'rocket' | 'stage';

/** Warna latar dicampur dengan warna permukaan agar cocok di mode terang & gelap dan tidak menyaingi warna sudut. */
const mix = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, var(--surface))`;

/** Busu kecil sebagai penumpang. */
function MiniBusu({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-14 0 A14 14 0 0 1 14 0 Z" fill="#FFD166" stroke="#3A2E1F" strokeWidth={1.6} />
      <circle cx={-4} cy={-6} r={1.6} fill="#3A2E1F" />
      <circle cx={4} cy={-6} r={1.6} fill="#3A2E1F" />
      <path d="M-3 -3 Q0 0 3 -3" fill="none" stroke="#3A2E1F" strokeWidth={1.4} />
    </g>
  );
}

function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <g fill={mix('#ffffff', 60)} transform={`translate(${x} ${y})`}>
      <ellipse rx={20} ry={8} />
      <ellipse cx={-7} cy={-6} rx={9} ry={8} />
      <ellipse cx={7} cy={-4} rx={8} ry={6} />
    </g>
  );
}

/** Jembatan angkat: dek jembatan = kaki sudut yang bergerak; kapal mendekat seiring cerita. */
function Bridge({ a, t }: { a: number; t: number }) {
  return (
    <>
      <rect width={320} height={220} fill={mix('#8ecae6', 35)} />
      <circle cx={34} cy={34} r={16} fill={mix('#f9c74f', 60)} />
      <Cloud x={100} y={34} />
      <Cloud x={285} y={48} />
      <rect x={160} y={170} width={160} height={50} fill={mix('#4a90c2', 50)} />
      {[184, 204].map((y) => (
        <path key={y} d={`M164 ${y} q 10 -6 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0`} fill="none" stroke={mix('#ffffff', 50)} strokeWidth={2} />
      ))}
      <rect y={170} width={160} height={50} fill={mix('#8d6e63', 55)} />
      <rect y={170} width={160} height={7} fill={mix('#7cb342', 55)} />
      <g transform={`translate(${292 - 78 * t} 172)`}>
        <line y1={-34} y2={-4} stroke="#6d4c41" strokeWidth={3} />
        <path d="M2 -34 L20 -26 L2 -18 Z" fill={mix('#e57373', 75)} />
        <MiniBusu x={-12} y={-3} s={0.8} />
        <path d="M-32 -3 L32 -3 L20 16 L-20 16 Z" fill={mix('#a1664a', 85)} stroke="#5d4037" strokeWidth={1.5} />
      </g>
      <g transform={`rotate(${-a} 160 170)`}>
        <rect x={160} y={164} width={128} height={12} rx={3} fill={mix('#8d6e63', 80)} />
        {[178, 200, 222, 244, 266].map((x) => (
          <line key={x} x1={x} x2={x} y1={164} y2={176} stroke="#5d4037" strokeWidth={1.5} opacity={0.5} />
        ))}
      </g>
    </>
  );
}

const STARS: [number, number][] = [[150, 24], [190, 60], [226, 22], [262, 70], [296, 34], [40, 30], [62, 84], [30, 130], [300, 110], [210, 100], [52, 170]];

/** Roket di antara tanah dan menara: badan roket = kaki sudut yang bergerak; meluncur di akhir cerita. */
function Rocket({ a, t }: { a: number; t: number }) {
  const launch = t > 0.8;
  return (
    <>
      <rect width={320} height={220} fill={mix('#5c6bc0', 34)} />
      {STARS.map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 4} l1.2 2.8 2.8 1.2 -2.8 1.2 -1.2 2.8 -1.2 -2.8 -2.8 -1.2 2.8 -1.2 Z`} fill={mix('#ffe082', 85)} />
      ))}
      <circle cx={276} cy={40} r={18} fill={mix('#fff3c4', 70)} />
      <circle cx={270} cy={36} r={4} fill={mix('#e0cf95', 70)} />
      <circle cx={281} cy={46} r={3} fill={mix('#e0cf95', 70)} />
      <rect y={195} width={320} height={25} fill={mix('#78909c', 55)} />
      <g stroke={mix('#90a4ae', 80)} strokeWidth={2.5} fill="none">
        <path d="M88 195 V30 M102 195 V30" />
        {[40, 62, 84, 106, 128, 150, 172].map((y) => (
          <path key={y} d={`M88 ${y} L102 ${y + 20} M102 ${y} L88 ${y + 20}`} />
        ))}
      </g>
      <g transform={`rotate(${-a} 105 195) translate(${launch ? 214 : 196} 195)`}>
        {launch && <path d="M-34 -8 L-66 0 L-34 8 Z" fill={mix('#ffb74d', 85)} />}
        <path d="M-32 -12 L-44 -22 L-22 -12 Z M-32 12 L-44 22 L-22 12 Z" fill={mix('#e57373', 80)} />
        <path d="M-34 -13 H14 Q36 -8 44 0 Q36 8 14 13 H-34 Z" fill={mix('#eceff1', 90)} stroke="#607d8b" strokeWidth={1.5} />
        <circle cx={4} r={10} fill={mix('#4fc3f7', 60)} stroke="#607d8b" strokeWidth={1.5} />
        <g transform={`rotate(${a} 4 0)`}>
          <MiniBusu x={4} y={5} s={0.5} />
        </g>
      </g>
    </>
  );
}

/** Panggung konser: dua sinar laser = kedua garis yang berpotongan. */
function Stage({ a }: { a: number }) {
  const c = { x: 160, y: 110 };
  const beam = (deg: number) => {
    const p = polar(c, 150, deg);
    const q = polar(c, 150, deg + 180);
    return <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={mix('#ce93d8', 70)} strokeWidth={16} strokeLinecap="round" opacity={0.6} />;
  };
  return (
    <>
      <rect width={320} height={220} fill={mix('#7e57c2', 30)} />
      <path d="M0 0 H40 Q30 110 44 200 H0 Z M320 0 H280 Q290 110 276 200 H320 Z" fill={mix('#ab47bc', 40)} />
      {beam(VERT_BASE)}
      {beam(VERT_BASE + a)}
      <rect y={196} width={320} height={24} fill={mix('#5d4037', 45)} />
      {Array.from({ length: 11 }, (_, i) => (
        <circle key={i} cx={10 + i * 30} cy={216 - (i % 2) * 5} r={12} fill={mix('#4a3b6b', 70)} />
      ))}
      <MiniBusu x={28} y={196} s={1.1} />
    </>
  );
}

const THEMES: Record<Theme, (p: { a: number; t: number }) => ReactNode> = { bridge: Bridge, rocket: Rocket, stage: Stage };

/**
 * Latar cerita di belakang gambar sudut (koordinat sama dengan AngleFigure, 320×220). Benda di latar bergerak
 * MENGIKUTI sudut, jadi gerakannya bermakna, bukan hiasan. `dim` memudarkan latar saat membahas konsep.
 */
export function Backdrop({ theme, a, t, dim }: { theme: Theme; a: number; t: number; dim: boolean }) {
  const Scene = THEMES[theme];
  return (
    <svg viewBox="0 0 320 220" aria-hidden className="absolute inset-0 h-full w-full rounded-card transition-opacity duration-500" style={{ opacity: dim ? 0.15 : 1 }}>
      <Scene a={a} t={t} />
    </svg>
  );
}
