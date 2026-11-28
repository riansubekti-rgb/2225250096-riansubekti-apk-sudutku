import { useState, type ReactNode } from 'react';
import { NumPad } from '../../components/NumPad';
import type { Relation } from '../../domain/geometry/relation';
import type { StepSummaries } from '../../domain/rmt/rubric';
import type { RmtToolId } from '../../data/schemas';
import type { MediatorContext } from './MediatorPanel';
import { Choice } from './Choice';
import { CoordGraph } from './CoordGraph';
import { PartWholeSchema } from './PartWholeSchema';
import { relContent, rmt } from './rmtContent';

const REL_VAR: Record<Relation, string> = { supplementary: 'var(--rel-sup)', complementary: 'var(--rel-comp)', vertical: 'var(--rel-vert)' };

/**
 * Fase II · Langkah 5 — alat psikologis KHUSUS matematika, masing-masing diperkenalkan lewat
 * hubungan struktur → fungsi (Kinard & Kozulin, Bab 5): skema ∧, tabel, grafik koordinat, bahasa matematika.
 * Satu alat per layar (segmentasi) lalu satu tugas kecil memakai alat itu.
 */
export function Step5Tools({
  relation,
  onDone,
  onContext,
}: {
  relation: Relation;
  onDone: (s: NonNullable<StepSummaries[5]>) => void;
  onContext: (c: MediatorContext) => void;
}) {
  const c = relContent(relation).step5;
  const order: RmtToolId[] = ['schema', 'table', 'graph', 'equation'];
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [value, setValue] = useState<number | null>(null);
  const [opt, setOpt] = useState<number | null>(null);
  const tool = rmt.tools.find((t) => t.id === order[i])!;
  const answered = results.length > i;
  const isB = relation === 'vertical' ? "a'" : 'b';

  const submit = (ok: boolean, attempt: string) => {
    const next = [...results, ok];
    setResults(next);
    onContext({ task: `Alat: ${tool.name}`, attempt, attempted: true });
    if (next.length === order.length) onDone({ correct: next.filter(Boolean).length, total: order.length });
  };

  const numeric = (answer: number) =>
    answered ? (
      <p role="status" className="text-lg font-bold">
        Jawabanmu: {value}° {results[i] ? '✓' : `✗ (yang tepat ${answer}°)`}
      </p>
    ) : (
      <NumPad
        label="Jawaban"
        suffix="°"
        onSubmit={(v) => {
          setValue(v);
          submit(v === answer, String(v));
        }}
      />
    );

  let visual: ReactNode;
  let taskUi: ReactNode;
  if (tool.id === 'schema') {
    visual = <PartWholeSchema whole={`${c.schema.whole}°`} left="?" right={`${c.schema.known}°`} />;
    taskUi = (
      <>
        <p className="font-bold">{c.schema.prompt}</p>
        {numeric(c.schema.answer)}
      </>
    );
  } else if (tool.id === 'table') {
    visual = (
      <table className="mx-auto w-full max-w-[260px] text-center text-lg tabular-nums">
        <thead>
          <tr className="text-sm text-ink-muted">
            <th>{c.table.colA}</th>
            <th>{c.table.colB}</th>
          </tr>
        </thead>
        <tbody>
          {c.table.rows.map(([x, y]) => (
            <tr key={x} className="border-t border-line">
              <td>{x}°</td>
              <td>{y === null ? <b style={{ color: 'var(--ask)' }}>?</b> : `${y}°`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
    taskUi = (
      <>
        <p className="font-bold">Bandingkan baris-baris tabel. Berapa nilai yang ditandai “?”</p>
        {numeric(c.table.answer)}
      </>
    );
  } else if (tool.id === 'graph') {
    visual = <CoordGraph total={c.graph.total} x={c.graph.x} color={REL_VAR[relation]} yLabel={isB} />;
    taskUi = (
      <>
        <p className="font-bold">{c.graph.prompt}</p>
        {numeric(c.graph.answer)}
      </>
    );
  } else {
    visual = <p className="rounded-card bg-bg px-3 py-3 text-center text-lg">“{c.language.sentence}”</p>;
    taskUi = (
      <Choice
        label="Tulis kalimat itu dalam bahasa matematika:"
        options={c.language.options}
        value={opt}
        answer={c.language.answer}
        reveal={answered}
        onChange={(k) => {
          setOpt(k);
          submit(k === c.language.answer, c.language.options[k] ?? '');
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-bold text-ink-muted">
        Alat {i + 1} dari {order.length}
      </p>
      <div className="card flex flex-col gap-2">
        <h3 className="text-lg font-bold">{tool.name}</h3>
        <p className="text-[15px]">
          <b>Bentuknya:</b> {tool.structure}
        </p>
        <p className="text-[15px]">
          <b>Gunanya:</b> {tool.function}
        </p>
        {visual}
      </div>
      <div className="card flex flex-col gap-2">{taskUi}</div>
      {answered && i < order.length - 1 && (
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setI(i + 1);
            setValue(null);
            setOpt(null);
          }}
        >
          Alat berikutnya →
        </button>
      )}
    </div>
  );
}
