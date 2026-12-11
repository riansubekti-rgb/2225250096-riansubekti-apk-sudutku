import { useEffect, useState } from 'react';
import { Busu } from '../../components/mascot/Busu';
import type { Mission } from '../../data/schemas';
import { rankOf } from '../../domain/missions/stars';
import { loadMissionStars } from '../progress/progress';

const ROW = 140;
/** posisi mendatar tiap perhentian (%) — jalur berkelok */
const XS = [24, 50, 76, 50];
const xOf = (i: number) => XS[i % XS.length]!;

/** Peta petualangan: siswa bebas memilih misi; perhentian yang selesai menampilkan bintangnya. */
export function MissionMap({ missions, onPick }: { missions: Mission[]; onPick: (i: number) => void }) {
  const [stars, setStars] = useState<Map<string, number> | null>(null);
  useEffect(() => {
    void loadMissionStars().then(setStars);
  }, []);
  if (!stars) return null;

  const total = [...stars.values()].reduce((a, b) => a + b, 0);
  const { current, next } = rankOf(total);
  const nextIdx = missions.findIndex((m) => !stars.has(m.id));
  const height = missions.length * ROW;
  const path = missions
    .map((_, i) => {
      const y = i * ROW + 36;
      if (i === 0) return `M ${xOf(0)} ${y}`;
      const mid = y - ROW / 2;
      return `C ${xOf(i - 1)} ${mid}, ${xOf(i)} ${mid}, ${xOf(i)} ${y}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col gap-3">
      <section
        aria-label="Paspor penjelajah"
        className="flex items-center gap-3 rounded-card p-4 shadow-sm"
        style={{ background: 'linear-gradient(135deg, var(--hero-from), var(--hero-to))', color: 'var(--on-hero)' }}
      >
        <span aria-hidden className="text-5xl">
          {current.icon}
        </span>
        <div className="flex-1">
          <p className="text-sm opacity-90">Paspor Penjelajah</p>
          <p className="text-xl font-bold leading-tight">{current.title}</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25" aria-hidden>
            <div className="h-full rounded-full bg-white" style={{ width: `${(total / (missions.length * 3)) * 100}%` }} />
          </div>
          <p className="mt-1 text-sm">
            ⭐ {total} dari {missions.length * 3}
            {next && ` · ${next.min - total} lagi menjadi ${next.title}`}
          </p>
        </div>
      </section>

      <div
        className="relative overflow-hidden rounded-card border border-line pt-4"
        style={{
          height: height + 24,
          background:
            'linear-gradient(180deg, color-mix(in srgb, #8ecae6 28%, var(--surface)), color-mix(in srgb, #a7d08c 28%, var(--surface)) 50%, color-mix(in srgb, #f3d9a4 30%, var(--surface)))',
        }}
      >
        <svg aria-hidden viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="absolute inset-x-0 top-4 w-full" style={{ height }}>
          <path d={path} fill="none" stroke="var(--surface)" strokeWidth={10} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={path} fill="none" stroke="var(--accent)" strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol>
          {missions.map((m, i) => {
            const got = stars.get(m.id) ?? 0;
            return (
              <li key={m.id} className="absolute w-[132px] -translate-x-1/2" style={{ left: `${xOf(i)}%`, top: i * ROW + 16 }}>
                <button
                  type="button"
                  onClick={() => onPick(i)}
                  aria-label={`Misi ${i + 1}: ${m.title}, ${m.story.place}. ${got ? `${got} dari 3 bintang` : 'belum dikerjakan'}`}
                  className="flex w-full flex-col items-center text-center transition-transform active:scale-95"
                >
                  <span
                    className={`flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 bg-surface text-4xl shadow ${got || i === nextIdx ? 'border-accent' : 'border-line'}`}
                  >
                    {m.story.icon}
                  </span>
                  <span className="mt-1 rounded-full bg-surface px-2 text-xs tracking-wide" aria-hidden>
                    {got ? '⭐'.repeat(got) + '☆'.repeat(3 - got) : '☆☆☆'}
                  </span>
                  <span className="mt-0.5 rounded-full bg-surface px-2 text-sm font-bold leading-tight">{m.story.place}</span>
                </button>
                {i === nextIdx && (
                  <span className="pointer-events-none absolute -top-3 left-[88px]">
                    <Busu mood="cheer" size={44} />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
