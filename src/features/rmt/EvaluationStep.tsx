import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MascotBubble } from '../../components/mascot/MascotBubble';
import { computeRubric, type StepSummaries } from '../../domain/rmt/rubric';
import type { Relation } from '../../domain/geometry/relation';
import { saveRubric } from '../../data/rmt';
import { relContent, rmt } from './rmtContent';

const ADVICE: Record<string, string> = {
  identify: 'Latih: lihat gambar pelan-pelan dan sebutkan bagiannya satu per satu.',
  compare: 'Latih: bandingkan berdasarkan SATU aspek dulu, baru aspek berikutnya.',
  pattern: 'Latih: catat data di tabel, lalu cari apa yang tetap.',
  tools: 'Latih: sebelum menghitung, tanyakan "alat apa yang paling cocok?"',
  explain: 'Latih: setiap jawaban diberi alasan dengan kata "karena…".',
  concept: 'Latih: jelaskan aturan dengan kata-katamu sendiri.',
  reflect: 'Latih: setelah belajar, tanyakan "apa yang sulit dan bagaimana aku mengatasinya?"',
};

/**
 * Evaluasi (Kinard & Kozulin, Bab 6): bukan hanya benar/salah, tetapi 7 aspek proses berpikir.
 * Skor ini USULAN otomatis — guru dapat menyesuaikannya dari file ekspor.
 */
export function EvaluationStep({
  relation,
  summaries,
  save,
  onRestart,
}: {
  relation: Relation;
  summaries: StepSummaries;
  /** simpan rubrik? (false bila sudah tersimpan untuk pengerjaan ini) */
  save: boolean;
  onRestart: () => void;
}) {
  const rubric = useMemo(() => computeRubric(summaries, relContent(relation).step3.keywords), [relation, summaries]);
  const saved = useRef(false);
  useEffect(() => {
    if (saved.current || !save) return;
    saved.current = true;
    void saveRubric(relation, rubric);
  }, [relation, rubric, save]);

  const total = Object.values(rubric).reduce((a, b) => a + b, 0);
  const weak = rmt.rubric.filter((a) => rubric[a.id] < 2);

  return (
    <section className="flex flex-col gap-3" aria-labelledby="rmt-eval">
      <h2 id="rmt-eval" className="text-xl font-bold">
        Evaluasi cara berpikirmu
      </h2>
      <MascotBubble mood={total >= 15 ? 'proud' : 'cheer'} size={48}>
        {total >= 15 ? 'Hebat! Cara berpikirmu sudah teliti.' : 'Kamu sudah berusaha. Lihat bagian yang bisa dilatih lagi, ya.'}
      </MascotBubble>
      <ul className="card flex flex-col divide-y divide-line">
        {rmt.rubric.map((a) => (
          <li key={a.id} className="flex items-center gap-2 py-2">
            <span className="flex-1">{a.name}</span>
            <span aria-label={`${rubric[a.id]} dari 3`} className="text-lg tracking-widest">
              {'★'.repeat(rubric[a.id])}
              <span className="text-ink-muted">{'☆'.repeat(3 - rubric[a.id])}</span>
            </span>
          </li>
        ))}
      </ul>
      {weak.length > 0 && (
        <div className="card flex flex-col gap-1 text-[15px]">
          <p className="font-bold">Yang bisa kamu latih:</p>
          {weak.map((a) => (
            <p key={a.id}>• {ADVICE[a.id]}</p>
          ))}
        </div>
      )}
      <p className="text-xs text-ink-muted">Bintang ini perkiraan otomatis. Gurumu bisa memberi penilaian akhir.</p>
      <button type="button" className="btn-secondary" onClick={onRestart}>
        Ulangi hubungan ini
      </button>
      <Link to="/rmt" className="btn-primary">
        Pilih hubungan lain
      </Link>
    </section>
  );
}
