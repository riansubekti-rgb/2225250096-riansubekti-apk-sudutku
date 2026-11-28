import { useState } from 'react';
import type { Relation } from '../../domain/geometry/relation';
import type { StepSummaries } from '../../domain/rmt/rubric';
import type { MediatorContext } from './MediatorPanel';
import { Choice } from './Choice';
import { TextAnswer } from './TextAnswer';
import { relContent, rmt } from './rmtContent';

/**
 * Refleksi (Learning Activity: analisis–perencanaan–REFLEKSI; Zuckerman dalam Kinard & Kozulin hlm. 65, 70):
 * menilai diri, menamai cara berpikir yang dipakai, dan mentransfer ke situasi lain.
 */
export function ReflectionStep({
  relation,
  onDone,
  onContext,
}: {
  relation: Relation;
  onDone: (s: NonNullable<StepSummaries[7]>) => void;
  onContext: (c: MediatorContext) => void;
}) {
  const r = rmt.reflection;
  const n = relContent(relation).step6.items.length;
  const [hardest, setHardest] = useState<number | null>(null);
  const [why, setWhy] = useState('');
  const [cf, setCf] = useState<number | null>(null);
  const [transfer, setTransfer] = useState('');
  const [sent, setSent] = useState(false);
  const ready = hardest !== null && why.trim() && cf !== null && transfer.trim();

  const ctx = (w: string, t: string) => onContext({ task: `${r.why} ${r.transfer}`, attempt: [w, t].filter(Boolean).join(' | '), attempted: !!(w || t) });

  return (
    <div className="card flex flex-col gap-3">
      <Choice label={r.hardest} options={Array.from({ length: n }, (_, k) => `Soal ${k + 1}`)} value={hardest} onChange={setHardest} />
      <TextAnswer label={r.why} value={why} disabled={sent} onChange={(v) => { setWhy(v); ctx(v, transfer); }} />
      <Choice label={r.cf} options={rmt.cognitiveFunctions.map((f) => f.name)} value={cf} onChange={setCf} />
      <TextAnswer label={r.transfer} value={transfer} disabled={sent} onChange={(v) => { setTransfer(v); ctx(why, v); }} />
      {!sent && (
        <button
          type="button"
          className="btn-secondary"
          disabled={!ready}
          onClick={() => {
            setSent(true);
            onDone({ hardest: (hardest ?? 0) + 1, why: why.trim(), cf: rmt.cognitiveFunctions[cf ?? 0]!.id, transfer: transfer.trim() });
          }}
        >
          Simpan refleksiku
        </button>
      )}
      {sent && <p role="status">Terima kasih sudah merenung. Itu tanda pemikir yang teliti! 🌟</p>}
    </div>
  );
}
