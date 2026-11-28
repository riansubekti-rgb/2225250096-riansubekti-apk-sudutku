import type { ReactNode } from 'react';

/**
 * Bingkai satu langkah RMT dengan tiga kriteria Mediated Learning Experience (Feuerstein):
 * intensionalitas (🎯 tujuan), makna (💡 kenapa penting), transendensi (🌏 di mana lagi — muncul setelah selesai).
 * Resiprositas: tombol Lanjut baru aktif setelah siswa merespons.
 */
export function StepFrame({
  phase,
  stepNo,
  title,
  goal,
  meaning,
  transcend,
  done,
  onNext,
  nextLabel = 'Lanjut →',
  children,
}: {
  phase: string;
  stepNo: string;
  title: string;
  goal: string;
  meaning?: string;
  transcend?: string;
  done: boolean;
  onNext: () => void;
  nextLabel?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby="rmt-step-title">
      <header className="card flex flex-col gap-1">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
          {phase} · {stepNo}
        </p>
        <h2 id="rmt-step-title" className="text-xl font-bold">
          {title}
        </h2>
        <p className="text-[15px]">
          <span aria-hidden>🎯 </span>
          <b>Tujuan:</b> {goal}
        </p>
        {meaning && (
          <p className="text-[15px] text-ink-muted">
            <span aria-hidden>💡 </span>
            <b>Kenapa penting:</b> {meaning}
          </p>
        )}
      </header>
      {children}
      {done && transcend && (
        <p className="rounded-card border-2 border-dashed border-line bg-surface px-3 py-2 text-[15px]">
          <span aria-hidden>🌏 </span>
          <b>Di mana lagi?</b> {transcend}
        </p>
      )}
      <button type="button" className="btn-primary" disabled={!done} onClick={onNext}>
        {nextLabel}
      </button>
    </section>
  );
}
