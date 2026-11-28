import { useEffect, useState } from 'react';
import type { Relation } from '../../domain/geometry/relation';
import { RELATION_LABEL } from '../../domain/geometry/relation';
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

const EMPTY_CTX: MediatorContext = { task: '', attempt: '', attempted: false };

/** Penanda kemajuan: 3 fase RMT, 6 langkah, lalu refleksi & evaluasi. */
function PhaseBar({ step }: { step: number }) {
  return (
    <ol aria-label="Kemajuan RMT" className="grid grid-cols-3 gap-1">
      {rmt.intro.phases.map((p) => {
        const active = p.steps.includes(step);
        const done = step > Math.max(...p.steps);
        return (
          <li
            key={p.id}
            aria-current={active ? 'step' : undefined}
            className={`rounded-card border-2 px-2 py-1 text-center text-xs font-bold leading-tight ${
              active ? 'border-accent bg-surface' : done ? 'border-line bg-bg' : 'border-line bg-bg text-ink-muted'
            }`}
          >
            {done ? '✓ ' : ''}Fase {p.id}
            <span className="block font-normal">
              {p.steps.map((s) => (s === step ? `[${s}]` : s)).join(' · ')}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Menjalankan 3 fase & 6 langkah RMT (Kinard & Kozulin, 2008, hlm. 123) untuk satu hubungan sudut,
 * dilanjutkan refleksi dan evaluasi. Kemajuan tersimpan sehingga bisa dilanjutkan.
 */
export function RmtRunner({ relation }: { relation: Relation }) {
  const [summaries, setSummaries] = useState<StepSummaries | null>(null);
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [needsRubric, setNeedsRubric] = useState(false);
  const [ctx, setCtx] = useState<MediatorContext>(EMPTY_CTX);

  const load = async () => {
    const s = await loadRmtState(relation);
    setSummaries(s.summaries);
    setNeedsRubric(s.needsRubric);
    const first = ([1, 2, 3, 4, 5, 6, 7] as StepNo[]).find((k) => s.summaries[k] === undefined);
    setStep(first ?? 8);
    setDone(false);
    setCtx(EMPTY_CTX);
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [relation]);

  if (!summaries) return null;

  const finishStep = (no: StepNo) => (s: unknown) => {
    void saveRmt(relation, no, 'summary', s);
    void logEvent('rmt_step', { relation, step: no });
    setSummaries((prev) => ({ ...prev, [no]: s }));
    if (no === 7) setNeedsRubric(true);
    setDone(true);
  };

  const next = () => {
    setStep((s) => s + 1);
    setDone(false);
    setCtx(EMPTY_CTX);
    window.scrollTo?.({ top: 0 });
  };

  const restart = async () => {
    await restartRmt(relation);
    await load();
  };

  const rc = relContent(relation);
  const common = { relation, onContext: setCtx };

  if (step >= 8) {
    return (
      <div className="flex flex-col gap-3">
        <PhaseBar step={8} />
        <EvaluationStep relation={relation} summaries={summaries} save={needsRubric} onRestart={() => void restart()} />
      </div>
    );
  }

  const meta = stepMeta(step);
  const phaseTitle = meta ? (rmt.intro.phases.find((p) => p.id === meta.phase)?.title ?? '') : 'Setelah Fase III';
  const title = meta?.title ?? 'Refleksi';
  let body;
  switch (step) {
    case 1:
      body = <Step1Model {...common} onDone={finishStep(1)} />;
      break;
    case 2:
      body = <Step2Compare {...common} onDone={finishStep(2)} />;
      break;
    case 3:
      body = <Step3Language {...common} onDone={finishStep(3)} />;
      break;
    case 4:
      body = <Step4Pattern {...common} onDone={finishStep(4)} />;
      break;
    case 5:
      body = <Step5Tools {...common} onDone={finishStep(5)} />;
      break;
    case 6:
      body = <Step6Practice {...common} onDone={finishStep(6)} />;
      break;
    default:
      body = <ReflectionStep {...common} onDone={finishStep(7)} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink-muted">
        Materi: <b className="text-ink">{RELATION_LABEL[relation]}</b>
      </p>
      <PhaseBar step={step} />
      <StepFrame
        key={step}
        phase={phaseTitle}
        stepNo={meta ? `Langkah ${step} dari 6` : 'Refleksi'}
        title={title}
        goal={meta?.goal ?? 'Merenungkan cara berpikirmu dan menghubungkannya dengan hal lain.'}
        meaning={meta?.meaning ?? 'Pemikir yang hebat selalu memeriksa cara berpikirnya sendiri.'}
        transcend={meta?.transcend ?? rc.goal}
        done={done}
        onNext={next}
        nextLabel={step === 7 ? 'Lihat evaluasiku →' : step === 6 ? 'Lanjut ke refleksi →' : 'Lanjut ke langkah berikutnya →'}
      >
        <div key={`body-${step}`}>{body}</div>
        <MediatorPanel key={`med-${step}`} relation={relation} step={step} stepTitle={title} ctx={ctx} />
      </StepFrame>
    </div>
  );
}
