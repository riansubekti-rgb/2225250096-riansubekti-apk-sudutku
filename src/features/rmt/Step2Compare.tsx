import { useState } from 'react';
import { AngleFigure } from '../../figure2d/AngleFigure';
import type { Relation } from '../../domain/geometry/relation';
import type { StepSummaries } from '../../domain/rmt/rubric';
import type { MediatorContext } from './MediatorPanel';
import { Choice } from './Choice';
import { TextAnswer } from './TextAnswer';
import { relContent, rmt } from './rmtContent';

/**
 * Fase I · Langkah 2 — tugas kognitif membandingkan berdasarkan aspek (Kinard & Kozulin, hlm. 84, 130–131),
 * memakai tabel sebagai alat; siswa menjelaskan proses berpikirnya dan menamai fungsi kognitif yang dipakai.
 */
export function Step2Compare({
  relation,
  onDone,
  onContext,
}: {
  relation: Relation;
  onDone: (s: NonNullable<StepSummaries[2]>) => void;
  onContext: (c: MediatorContext) => void;
}) {
  const c = relContent(relation).step2;
  const cfOptions = rmt.cognitiveFunctions.filter((f) => ['compare', 'analyze', 'precise'].includes(f.id));
  const cfAnswer = cfOptions.findIndex((f) => f.id === 'compare');
  const [ans, setAns] = useState<('sama' | 'beda' | null)[]>(c.rows.map(() => null));
  const [cf, setCf] = useState<number | null>(null);
  const [explain, setExplain] = useState('');
  const [checked, setChecked] = useState(false);
  const task = 'Bandingkan Gambar A dan Gambar B pada setiap aspek di tabel: sama atau beda?';

  const set = (i: number, v: 'sama' | 'beda') => {
    const next = ans.map((a, k) => (k === i ? v : a));
    setAns(next);
    onContext({ task, attempt: c.rows.map((r, k) => `${r.param}: ${next[k] ?? '?'}`).join('; '), attempted: true });
  };

  const ready = ans.every((a) => a !== null) && cf !== null && explain.trim().length > 0;
  const check = () => {
    setChecked(true);
    onDone({
      correct: c.rows.filter((r, i) => r.answer === ans[i]).length,
      total: c.rows.length,
      cfCorrect: cf === cfAnswer,
      explain: explain.trim(),
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {[
          ['Gambar A', c.figA],
          ['Gambar B', c.figB],
        ].map(([name, spec]) => (
          <figure key={name as string} className="card p-1">
            <AngleFigure spec={spec as typeof c.figA} neutral />
            <figcaption className="text-center text-sm font-bold">{name as string}</figcaption>
          </figure>
        ))}
      </div>
      <div className="card overflow-x-auto p-2">
        <table className="w-full text-[15px]">
          <caption className="pb-1 text-left font-bold">Tabel pembanding</caption>
          <thead>
            <tr className="text-left text-sm text-ink-muted">
              <th className="p-1">Aspek</th>
              <th className="p-1 text-center">Sama / Beda</th>
            </tr>
          </thead>
          <tbody>
            {c.rows.map((r, i) => {
              const mark = checked ? (ans[i] === r.answer ? '✓' : '✗') : '';
              return (
                <tr key={r.param} className="border-t border-line">
                  <td className="p-1">{r.param}</td>
                  <td className="p-1">
                    <div className="flex items-center justify-center gap-1">
                      {(['sama', 'beda'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          disabled={checked}
                          aria-pressed={ans[i] === v}
                          onClick={() => set(i, v)}
                          className={`min-h-touch rounded-card border-2 px-3 font-bold ${ans[i] === v ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface'}`}
                        >
                          {v === 'sama' ? 'Sama' : 'Beda'}
                        </button>
                      ))}
                      {mark && <span aria-label={mark === '✓' ? 'tepat' : 'belum tepat'}>{mark}</span>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="card flex flex-col gap-3">
        <Choice
          label="Cara berpikir apa yang baru saja kamu pakai?"
          options={cfOptions.map((f) => f.name)}
          value={cf}
          onChange={setCf}
          answer={cfAnswer}
          reveal={checked}
        />
        <TextAnswer label="Bagaimana caramu membandingkan? Apa yang kamu lihat dulu?" value={explain} onChange={setExplain} disabled={checked} />
      </div>
      {!checked && (
        <button type="button" className="btn-secondary" disabled={!ready} onClick={check}>
          Periksa jawabanku
        </button>
      )}
    </div>
  );
}
