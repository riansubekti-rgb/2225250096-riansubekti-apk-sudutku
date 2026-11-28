import { useState } from 'react';
import { AngleFigure } from '../../figure2d/AngleFigure';
import type { Relation } from '../../domain/geometry/relation';
import type { StepSummaries } from '../../domain/rmt/rubric';
import type { MediatorContext } from './MediatorPanel';
import { Choice } from './Choice';
import { relContent } from './rmtContent';

/**
 * Fase I · Langkah 1 — model gambar sebagai alat psikologis umum (struktur → fungsi).
 * Siswa mengenali bagian model (struktur), lalu kegunaannya (fungsi).
 */
export function Step1Model({
  relation,
  onDone,
  onContext,
}: {
  relation: Relation;
  onDone: (s: NonNullable<StepSummaries[1]>) => void;
  onContext: (c: MediatorContext) => void;
}) {
  const c = relContent(relation).step1;
  const [picked, setPicked] = useState<boolean[]>(c.attributes.map(() => false));
  const [fn, setFn] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  const task = `Centang bagian yang benar-benar ada di gambar model, lalu pilih kegunaan model.`;
  const toggle = (i: number) => {
    const next = picked.map((p, k) => (k === i ? !p : p));
    setPicked(next);
    onContext({ task, attempt: c.attributes.filter((_, k) => next[k]).map((a) => a.text).join('; '), attempted: true });
  };

  const check = () => {
    setChecked(true);
    const correct = c.attributes.filter((a, i) => a.correct === picked[i]).length;
    onDone({ correct, total: c.attributes.length, functionCorrect: fn === c.functionAnswer });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="card p-2">
        <AngleFigure spec={c.figure} />
      </div>
      <fieldset className="card flex flex-col gap-2">
        <legend className="font-bold">Bagian apa saja yang ada di gambar? (boleh lebih dari satu)</legend>
        {c.attributes.map((a, i) => {
          const mark = checked ? (a.correct === picked[i] ? '✓' : '✗') : '';
          return (
            <label key={a.text} className="flex min-h-touch cursor-pointer items-center gap-3">
              <input type="checkbox" checked={picked[i]} disabled={checked} onChange={() => toggle(i)} className="h-6 w-6 accent-[var(--accent)]" />
              <span className="flex-1">{a.text}</span>
              {mark && <span aria-label={mark === '✓' ? 'tepat' : 'belum tepat'}>{mark}</span>}
            </label>
          );
        })}
      </fieldset>
      <div className="card">
        <Choice label={c.functionPrompt} options={c.functionOptions} value={fn} onChange={setFn} answer={c.functionAnswer} reveal={checked} />
      </div>
      {!checked ? (
        <button type="button" className="btn-secondary" disabled={fn === null} onClick={check}>
          Periksa jawabanku
        </button>
      ) : (
        <p role="status" className="rounded-card bg-surface px-3 py-2 text-[15px]">
          Tanda ✓ = tepat, ✗ = belum tepat. Lihat lagi gambarnya untuk yang bertanda ✗: bagian itu ada atau tidak?
        </p>
      )}
    </div>
  );
}
