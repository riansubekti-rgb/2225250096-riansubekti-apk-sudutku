import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RelationChip } from '../components/RelationChip';
import { MascotBubble } from '../components/mascot/MascotBubble';
import { RELATIONS, type Relation } from '../domain/geometry/relation';
import { loadRmtStatus } from '../data/rmt';
import { RmtRunner } from '../features/rmt/RmtRunner';
import { relContent, rmt } from '../features/rmt/rmtContent';

/**
 * Belajar RMT (Rigorous Mathematical Thinking — Kinard & Kozulin, 2008).
 * Alur: pilih materi → tujuan pembelajaran → Fase I–III (6 langkah) → refleksi → evaluasi.
 */
export function RmtPage() {
  const [params] = useSearchParams();
  const h = params.get('h');
  const relation = (RELATIONS as readonly string[]).includes(h ?? '') ? (h as Relation) : null;
  const [status, setStatus] = useState<Awaited<ReturnType<typeof loadRmtStatus>> | null>(null);

  useEffect(() => {
    if (!relation) void loadRmtStatus().then(setStatus);
  }, [relation]);

  if (relation) return <RmtRunner key={relation} relation={relation} />;

  return (
    <div className="flex flex-col gap-3">
      <MascotBubble mood="cheer" size={52}>
        {rmt.intro.lead}
      </MascotBubble>
      <ol className="card flex flex-col gap-1 text-[15px]" aria-label="Tiga fase RMT">
        {rmt.intro.phases.map((p) => (
          <li key={p.id}>
            <b>{p.title}</b> — langkah {p.steps.join(', ')}
          </li>
        ))}
        <li>
          <b>Lalu:</b> refleksi dan evaluasi cara berpikirmu
        </li>
      </ol>
      <h2 className="text-lg font-bold">Pilih materi</h2>
      {RELATIONS.map((r) => {
        const s = status?.[r];
        const state = s?.evaluated ? '✓ Selesai' : s && s.steps > 0 ? `Lanjutkan (${Math.min(s.steps, 6)}/6 langkah)` : 'Mulai';
        return (
          <Link key={r} to={`/rmt?h=${r}`} className="card flex flex-col gap-2 shadow-sm" aria-label={`${state}: ${r}`}>
            <RelationChip relation={r} />
            <span className="text-[15px]">
              <b>Tujuan pembelajaran:</b> {relContent(r).goal}
            </span>
            <span className="self-end font-bold text-accent">{state} ›</span>
          </Link>
        );
      })}
    </div>
  );
}
