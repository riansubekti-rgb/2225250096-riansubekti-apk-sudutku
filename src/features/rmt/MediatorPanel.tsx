import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Busu } from '../../components/mascot/Busu';
import { logEvent } from '../../data/log';
import type { Relation } from '../../domain/geometry/relation';
import { hintsFor } from './rmtContent';

export interface MediatorContext {
  task: string;
  attempt: string;
  attempted: boolean;
}

/**
 * Busu sebagai MEDIATOR (Feuerstein): petunjuk bertahap (3 tingkat) dari /content, bukan jawaban.
 * Tingkat 3 baru terbuka setelah siswa mencoba. Pertanyaan bebas → Tanya Busu (di sana ada Busu AI).
 */
export function MediatorPanel({ relation, step, ctx }: { relation: Relation; step: number; ctx: MediatorContext }) {
  const hints = hintsFor(relation, step);
  const [level, setLevel] = useState(0);
  const lockedNext = level >= 2 && !ctx.attempted;

  const nextHint = () => {
    if (level >= hints.length || lockedNext) return;
    setLevel((l) => l + 1);
    void logEvent('rmt_hint', { relation, step, level: level + 1 });
  };

  return (
    <aside aria-label="Busu, pendampingmu" className="card flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Busu mood={level ? 'think' : 'happy'} size={40} />
        <p className="flex-1 text-sm font-bold">Coba dulu sendiri, lalu minta petunjuk bila perlu.</p>
      </div>
      {hints.slice(0, level).map((h, i) => (
        <p key={h} className="rounded-card bg-bg px-3 py-2 text-[15px]">
          <b>Petunjuk {i + 1}:</b> {h}
        </p>
      ))}
      {level < hints.length && (
        <button type="button" className="btn-secondary" onClick={nextHint} disabled={lockedNext}>
          🙋 {level === 0 ? 'Minta petunjuk' : 'Petunjuk berikutnya'}
        </button>
      )}
      {lockedNext && <p className="text-sm text-ink-muted">Coba jawab dulu, ya. Petunjuk terakhir terbuka setelah kamu mencoba.</p>}
      <Link to="/tanya" className="text-center text-sm font-bold text-accent underline">
        💬 Salah di mana, ya? Tanya Busu
      </Link>
    </aside>
  );
}
