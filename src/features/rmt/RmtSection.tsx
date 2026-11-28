import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RELATIONS, RELATION_LABEL, RELATION_SYMBOL, type Relation } from '../../domain/geometry/relation';
import type { StepNo, StepSummaries } from '../../domain/rmt/rubric';
import { loadRmtState, restartRmt, saveRmt } from '../../data/rmt';
import { logEvent } from '../../data/log';
import { MediatorPanel, type MediatorContext } from './MediatorPanel';
import { StepFrame } from './StepFrame';
import { Step1Model } from './Step1Model';
import { Step2Compare } from './Step2Compare';
import { Step3Language } from './Step3Language';
import { Step4Pattern } from './Step4Pattern';
import { Step5Tools } from './Step5Tools';
import { Step6Practice } from './Step6Practice';
import { ReflectionStep } from './ReflectionStep';
import { EvaluationStep } from './EvaluationStep';
import { relContent, rmt, stepMeta } from './rmtContent';
import { STEP_MENU } from './rmtMenu';

const EMPTY_CTX: MediatorContext = { task: '', attempt: '', attempted: false };
const REL_VAR: Record<Relation, string> = { supplementary: 'var(--rel-sup)', complementary: 'var(--rel-comp)', vertical: 'var(--rel-vert)' };

/**
 * Bagian RMT di dalam menu yang sudah ada (Kinard & Kozulin, 2008, hlm. 123):
 * Pemanasan = Fase I (L1–2), Kenali = L3, Lab = L4, Contoh = L5, Latihan = Fase III (L6), Progres = refleksi & evaluasi.
 * Siswa memilih hubungan sudut (materi) lewat tab, lalu mengerjakan langkah milik menu ini.
 */
export function RmtSection({ steps, evaluate = false }: { steps: StepNo[]; evaluate?: boolean }) {
  const [relation, setRelation] = useState<Relation>('supplementary');
  const [all, setAll] = useState<Record<Relation, { summaries: StepSummaries; needsRubric: boolean }> | null>(null);
  const [step, setStep] = useState<StepNo | null>(null);
  const [done, setDone] = useState(false);
  const [ctx, setCtx] = useState<MediatorContext>(EMPTY_CTX);

  const firstOpen = useCallback((s: StepSummaries) => steps.find((k) => s[k] === undefined) ?? null, [steps]);

  const load = useCallback(
    async (rel: Relation) => {
      const entries = await Promise.all(RELATIONS.map(async (r) => [r, await loadRmtState(r)] as const));
      const map = Object.fromEntries(entries) as Record<Relation, { summaries: StepSummaries; needsRubric: boolean }>;
      setAll(map);
      setStep(firstOpen(map[rel].summaries));
      setDone(false);
      setCtx(EMPTY_CTX);
    },
    [firstOpen],
  );

  useEffect(() => {
    void load('supplementary');
  }, [load]);

  if (!all) return null;
  const summaries = all[relation].summaries;
  const finishedRel = (r: Relation) => steps.every((k) => all[r].summaries[k] !== undefined);

  const pick = (r: Relation) => {
    setRelation(r);
    setStep(firstOpen(all[r].summaries));
    setDone(false);
    setCtx(EMPTY_CTX);
  };

  const finishStep = (no: StepNo) => (s: unknown) => {
    void saveRmt(relation, no, 'summary', s);
    void logEvent('rmt_step', { relation, step: no });
    setAll((prev) =>
      prev ? { ...prev, [relation]: { summaries: { ...prev[relation].summaries, [no]: s }, needsRubric: no === 7 || prev[relation].needsRubric } } : prev,
    );
    setDone(true);
  };

  const next = () => {
    const after = steps.find((k) => k > (step ?? 0) && summaries[k] === undefined) ?? null;
    setStep(after);
    setDone(false);
    setCtx(EMPTY_CTX);
    window.scrollTo?.({ top: 0 });
  };

  const common = { relation, onContext: setCtx };
  const body = (no: StepNo) => {
    switch (no) {
      case 1:
        return <Step1Model {...common} onDone={finishStep(1)} />;
      case 2:
        return <Step2Compare {...common} onDone={finishStep(2)} />;
      case 3:
        return <Step3Language {...common} onDone={finishStep(3)} />;
      case 4:
        return <Step4Pattern {...common} onDone={finishStep(4)} />;
      case 5:
        return <Step5Tools {...common} onDone={finishStep(5)} />;
      case 6:
        return <Step6Practice {...common} onDone={finishStep(6)} />;
      default:
        return <ReflectionStep {...common} onDone={finishStep(7)} />;
    }
  };

  const missing = ([1, 2, 3, 4, 5, 6] as StepNo[]).filter((k) => summaries[k] === undefined);
  const meta = step ? stepMeta(step) : undefined;
  const phaseTitle = meta ? (rmt.intro.phases.find((p) => p.id === meta.phase)?.title ?? '') : 'Setelah Fase III';

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label="Pilih materi (hubungan sudut)" className="grid grid-cols-3 gap-2">
        {RELATIONS.map((r) => (
          <button
            key={r}
            role="tab"
            type="button"
            aria-selected={r === relation}
            onClick={() => pick(r)}
            className="flex min-h-touch flex-col items-center justify-center rounded-card border-2 px-1 py-1 text-xs font-bold leading-tight"
            style={
              r === relation
                ? { borderColor: REL_VAR[r], color: REL_VAR[r], background: `color-mix(in srgb, ${REL_VAR[r]} 14%, var(--surface))`, borderWidth: 3 }
                : { borderColor: 'var(--line)', color: 'var(--ink-muted)', background: 'var(--surface)' }
            }
          >
            <span aria-hidden>{RELATION_SYMBOL[r]}</span>
            <span>
              {finishedRel(r) ? '✓ ' : ''}
              {RELATION_LABEL[r]}
            </span>
          </button>
        ))}
      </div>
      <p className="text-[15px]">
        <b>Tujuan pembelajaran:</b> {relContent(relation).goal}
      </p>

      {step !== null ? (
        <StepFrame
          key={`${relation}-${step}`}
          phase={phaseTitle}
          stepNo={meta ? `Langkah ${step} dari 6` : 'Refleksi'}
          title={meta?.title ?? 'Refleksi'}
          goal={meta?.goal ?? 'Merenungkan cara berpikirmu dan menghubungkannya dengan hal lain.'}
          meaning={meta?.meaning ?? 'Pemikir yang hebat selalu memeriksa cara berpikirnya sendiri.'}
          transcend={meta?.transcend ?? relContent(relation).goal}
          done={done}
          onNext={next}
          nextLabel={steps.some((k) => k > step && summaries[k] === undefined) ? 'Lanjut ke langkah berikutnya →' : 'Selesai →'}
        >
          <div key={`body-${relation}-${step}`}>{body(step)}</div>
          <MediatorPanel key={`med-${relation}-${step}`} relation={relation} step={step} ctx={ctx} />
        </StepFrame>
      ) : evaluate ? (
        <>
          {missing.length > 0 && (
            <div className="card flex flex-col gap-1 text-[15px]">
              <p className="font-bold">Langkah yang belum kamu kerjakan (bernilai 0):</p>
              {missing.map((k) => (
                <Link key={k} to={`${STEP_MENU[k]!.path}?rmt=1`} className="font-bold text-accent underline">
                  Langkah {k}: {stepMeta(k)?.title} — di menu {STEP_MENU[k]!.title}
                </Link>
              ))}
            </div>
          )}
          <EvaluationStep key={relation} relation={relation} summaries={summaries} save={all[relation].needsRubric} />
        </>
      ) : (
        <div role="status" className="card flex flex-col gap-2">
          <p className="font-bold">✓ Langkah {steps.join(' & ')} untuk {RELATION_LABEL[relation].toLowerCase()} sudah selesai.</p>
          {RELATIONS.some((r) => !finishedRel(r)) && <p className="text-[15px]">Coba hubungan sudut lain lewat tab di atas.</p>}
          <button type="button" className="btn-secondary" onClick={() => void restartRmt(relation, steps).then(() => load(relation))}>
            Ulangi langkah ini
          </button>
          <Link to="/" className="btn-primary">
            Kembali ke Peta Belajar
          </Link>
        </div>
      )}
    </div>
  );
}
