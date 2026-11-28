import { useState } from 'react';
import { AngleFigure } from '../../figure2d/AngleFigure';
import { NumPad } from '../../components/NumPad';
import { partnerAngle, type Relation } from '../../domain/geometry/relation';
import type { FigureSpec } from '../../domain/geometry/figure';
import type { StepSummaries } from '../../domain/rmt/rubric';
import type { MediatorContext } from './MediatorPanel';
import { Choice } from './Choice';
import { relContent } from './rmtContent';

function specOf(rel: Relation, a: number): FigureSpec {
  if (rel === 'vertical') return { type: rel, a, labels: [`${a}°`, `${a}°`, '', ''], highlight: [0, 1] };
  return { type: rel, a, labels: [`${a}°`, `${partnerAngle(rel, a)}°`] };
}

/**
 * Fase II · Langkah 4 — menemukan pola & hubungan: data dicatat ke TABEL (alat), siswa mencari apa yang
 * berubah dan apa yang tetap (konservasi ketetapan; hlm. 145–148), lalu merumuskan aturan sendiri.
 * Persamaan sengaja TIDAK ditampilkan agar siswa yang menemukannya.
 */
export function Step4Pattern({
  relation,
  onDone,
  onContext,
}: {
  relation: Relation;
  onDone: (s: NonNullable<StepSummaries[4]>) => void;
  onContext: (c: MediatorContext) => void;
}) {
  const c = relContent(relation).step4;
  const colB = relation === 'vertical' ? "a'" : 'b';
  const [a, setA] = useState(c.start);
  const [rows, setRows] = useState<[number, number][]>([]);
  const [change, setChange] = useState<number | null>(null);
  const [constant, setConstant] = useState<number | null>(null);
  const [ruleOpt, setRuleOpt] = useState<number | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const task = `Geser sudut, catat a dan ${colB} ke tabel minimal 3 kali, lalu temukan apa yang tetap dan rumuskan aturannya.`;

  const record = () => {
    if (rows.some(([x]) => x === a)) return;
    const next = [...rows, [a, partnerAngle(relation, a)] as [number, number]];
    setRows(next);
    onContext({ task, attempt: next.map(([x, y]) => `(${x}, ${y})`).join(' '), attempted: true });
  };

  const usesOptions = c.ruleOptions !== undefined;
  const ruleCorrect = usesOptions ? ruleOpt === c.ruleAnswer : total === c.total;
  const ready = rows.length >= 3 && change !== null && constant !== null && (usesOptions ? ruleOpt !== null : total !== null);

  const check = () => {
    setChecked(true);
    onDone({ rows: rows.length, changeCorrect: change === c.changeAnswer, constantCorrect: constant === c.constantAnswer, ruleCorrect });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="card p-2">
        <AngleFigure spec={specOf(relation, a)} onChange={setA} snap={5} />
        <button type="button" className="btn-secondary w-full" onClick={record} disabled={checked || rows.some(([x]) => x === a)}>
          📋 Catat ke tabel
        </button>
      </div>
      <div className="card p-2">
        <table className="w-full text-center text-lg tabular-nums">
          <caption className="pb-1 text-left text-[15px] font-bold">Tabel pengamatan ({rows.length} baris)</caption>
          <thead>
            <tr className="text-sm text-ink-muted">
              <th>No</th>
              <th>a</th>
              <th>{colB}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([x, y], i) => (
              <tr key={x} className="border-t border-line">
                <td>{i + 1}</td>
                <td>{x}°</td>
                <td>{y}°</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={3} className="py-2 text-sm text-ink-muted">
                  Belum ada data. Geser sudutnya, lalu tekan Catat.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {rows.length >= 3 && (
        <div className="card flex flex-col gap-3">
          <Choice label="Apa yang BERUBAH dari baris ke baris?" options={c.changeOptions} value={change} onChange={setChange} answer={c.changeAnswer} reveal={checked} />
          <Choice label="Apa yang TETAP?" options={c.constantOptions} value={constant} onChange={setConstant} answer={c.constantAnswer} reveal={checked} />
          {usesOptions ? (
            <Choice label={c.rulePrompt} options={c.ruleOptions!} value={ruleOpt} onChange={setRuleOpt} answer={c.ruleAnswer} reveal={checked} />
          ) : checked ? (
            <p className="text-lg font-bold">
              {c.rulePrompt} {total}° {ruleCorrect ? '✓' : `✗ (aturannya a + b = ${c.total}°)`}
            </p>
          ) : (
            <>
              <p className="font-bold">
                {c.rulePrompt} {total !== null && <span className="tabular-nums">{total}°</span>}
              </p>
              <NumPad label="a + b =" suffix="°" onSubmit={setTotal} />
            </>
          )}
          {!checked && (
            <button type="button" className="btn-secondary" disabled={!ready} onClick={check}>
              Periksa temuanku
            </button>
          )}
        </div>
      )}
    </div>
  );
}
