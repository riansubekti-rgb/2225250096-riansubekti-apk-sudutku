import { useMemo, useState } from 'react';
import { AngleFigure } from '../../figure2d/AngleFigure';
import { NumPad } from '../../components/NumPad';
import { formatLinear, parseLinear, solveRelation } from '../../domain/algebra/linear';
import { RELATION_TOTAL, type Relation } from '../../domain/geometry/relation';
import type { FigureSpec } from '../../domain/geometry/figure';
import type { StepSummaries } from '../../domain/rmt/rubric';
import type { RmtToolId } from '../../data/schemas';
import type { MediatorContext } from './MediatorPanel';
import { Choice } from './Choice';
import { relContent, rmt } from './rmtContent';

type Phase = 'tool' | 'answer' | 'reason' | 'feedback';

const label = (src: string) => {
  const e = parseLinear(src);
  return e.a === 0 ? `${e.b}°` : formatLinear(e);
};

/**
 * Fase III · Langkah 6 — praktik konstruksi konseptual: siswa MEMILIH alat matematika, menyelesaikan,
 * lalu memberi bukti logis. Umpan balik membahas ketepatan konsep DAN strategi (pemilihan alat).
 */
export function Step6Practice({
  relation,
  onDone,
  onContext,
}: {
  relation: Relation;
  onDone: (s: NonNullable<StepSummaries[6]>) => void;
  onContext: (c: MediatorContext) => void;
}) {
  const rc = relContent(relation);
  const c = rc.step6;
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>('tool');
  const [tool, setTool] = useState<number | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const [reason, setReason] = useState<number | null>(null);
  const [tally, setTally] = useState({ correct: 0, toolFit: 0, reasonCorrect: 0 });
  const [finished, setFinished] = useState(false);
  const item = c.items[i]!;
  const sol = useMemo(() => solveRelation(relation, parseLinear(item.e1), parseLinear(item.e2)), [relation, item]);
  const target = sol.angle2;
  const bName = relation === 'vertical' ? "a'" : 'b';
  const spec: FigureSpec =
    relation === 'vertical'
      ? { type: relation, a: sol.angle1, labels: [label(item.e1), label(item.e2), '', ''], highlight: [0, 1] }
      : { type: relation, a: sol.angle1, labels: [label(item.e1), label(item.e2)] };
  const task = `Soal ${i + 1}: sudut a = ${label(item.e1)}, sudut ${bName} = ${label(item.e2)}. Berapa besar sudut ${bName}?`;
  const toolIds: RmtToolId[] = rmt.tools.map((t) => t.id);
  const chosenTool = tool === null ? null : toolIds[tool]!;
  const toolOk = chosenTool !== null && item.goodTools.includes(chosenTool);
  const goodNames = rmt.tools.filter((t) => item.goodTools.includes(t.id)).map((t) => t.name);
  const correct = answer === target;

  const conceptNote = () => {
    if (correct) return `Tepat! Sudut ${bName} = ${target}°.`;
    const total = RELATION_TOTAL[relation];
    const other = relation === 'complementary' ? 180 : 90;
    if (answer !== null && answer === sol.x && sol.x !== target) return `Itu nilai x (${sol.x}). Ganti x ke dalam ${label(item.e2)} untuk mendapat besar sudutnya.`;
    if (answer !== null && total !== null && answer === other - sol.angle1) return `Kamu memakai ${other}°. Lihat lagi: ada ${rc.cue}, jadi aturannya ${rc.rule}.`;
    return `Belum tepat. Ingat aturannya: ${rc.rule}. Perhatikan langkah-langkah di bawah.`;
  };

  const finishItem = () => {
    const t = {
      correct: tally.correct + (correct ? 1 : 0),
      toolFit: tally.toolFit + (toolOk ? 1 : 0),
      reasonCorrect: tally.reasonCorrect + (reason === c.reasonAnswer ? 1 : 0),
    };
    setTally(t);
    if (i + 1 >= c.items.length) {
      setFinished(true);
      onDone({ ...t, total: c.items.length });
      return;
    }
    setI(i + 1);
    setPhase('tool');
    setTool(null);
    setAnswer(null);
    setReason(null);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-bold text-ink-muted">
        Soal {i + 1} dari {c.items.length}
      </p>
      <div className="card p-2">
        <AngleFigure spec={spec} />
        <p className="pb-1 text-center text-lg font-bold">Berapa besar sudut {bName}?</p>
      </div>

      {phase === 'tool' && (
        <div className="card flex flex-col gap-2">
          <Choice label="1. Alat apa yang akan kamu pakai?" options={rmt.tools.map((t) => t.name)} value={tool} onChange={setTool} />
          <button type="button" className="btn-secondary" disabled={tool === null} onClick={() => setPhase('answer')}>
            Pakai alat ini →
          </button>
        </div>
      )}

      {phase === 'answer' && (
        <div className="card flex flex-col gap-2">
          <p className="font-bold">2. Selesaikan dengan alat pilihanmu.</p>
          <NumPad
            label={`${bName} =`}
            suffix="°"
            onSubmit={(v) => {
              setAnswer(v);
              onContext({ task, attempt: `${bName} = ${v}°`, attempted: true });
              setPhase('reason');
            }}
          />
        </div>
      )}

      {phase === 'reason' && (
        <div className="card flex flex-col gap-2">
          <p className="text-[15px]">
            Jawabanmu: <b>{answer}°</b>
          </p>
          <Choice label="3. Apa bukti logisnya?" options={c.reasons} value={reason} onChange={setReason} />
          <button type="button" className="btn-secondary" disabled={reason === null} onClick={() => setPhase('feedback')}>
            Periksa →
          </button>
        </div>
      )}

      {phase === 'feedback' && (
        <div role="status" className="card flex flex-col gap-2 text-[15px]">
          <p>
            <b>Konsep:</b> {conceptNote()}
          </p>
          <p>
            <b>Alasan:</b> {reason === c.reasonAnswer ? 'Bukti logismu tepat ✓' : `Belum tepat ✗. Bukti yang tepat: “${c.reasons[c.reasonAnswer]}”.`}
          </p>
          <p>
            <b>Strategi:</b> {toolOk ? `Alat yang kamu pilih cocok ✓` : `Untuk soal ini, ${goodNames.join(' atau ')} lebih membantu.`}
          </p>
          {!correct && (
            <ol className="list-decimal rounded-card bg-bg py-2 pl-8 pr-3">
              {sol.steps.map((s) => (
                <li key={s.text}>
                  <span className="font-bold tabular-nums">{s.text}</span> <span className="text-ink-muted">— {s.note}</span>
                </li>
              ))}
            </ol>
          )}
          {!finished && (
          <button type="button" className="btn-secondary" onClick={finishItem}>
            {i + 1 >= c.items.length ? 'Selesai latihan' : 'Soal berikutnya →'}
          </button>
          )}
        </div>
      )}
    </div>
  );
}
