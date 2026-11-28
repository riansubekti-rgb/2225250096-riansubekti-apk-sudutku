import { useState } from 'react';
import type { Relation } from '../../domain/geometry/relation';
import type { StepSummaries } from '../../domain/rmt/rubric';
import { MascotBubble } from '../../components/mascot/MascotBubble';
import type { MediatorContext } from './MediatorPanel';
import { TextAnswer } from './TextAnswer';
import { relContent } from './rmtContent';

/**
 * Fase II · Langkah 3 — dari konsep sehari-hari (spontan) ke konsep "ilmiah" (Vygotsky; hlm. 61–63):
 * siswa menjelaskan kata dengan bahasanya, dijembatani ke konsep, lalu merumuskan ulang dengan kata sendiri.
 */
export function Step3Language({
  relation,
  onDone,
  onContext,
}: {
  relation: Relation;
  onDone: (s: NonNullable<StepSummaries[3]>) => void;
  onContext: (c: MediatorContext) => void;
}) {
  const c = relContent(relation).step3;
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [bridged, setBridged] = useState(false);
  const [paraphrase, setParaphrase] = useState('');
  const [sent, setSent] = useState(false);

  const report = (m: string, e: string, p: string) =>
    onContext({ task: `${c.q1} ${c.q2} ${c.q3}`, attempt: [m, e, p].filter(Boolean).join(' | '), attempted: !!(m || e || p) });

  return (
    <div className="flex flex-col gap-3">
      <div className="card flex flex-col gap-3">
        <p className="text-center text-3xl font-bold">“{c.word}”</p>
        <TextAnswer label={c.q1} value={meaning} disabled={bridged} onChange={(v) => { setMeaning(v); report(v, example, paraphrase); }} />
        <TextAnswer label={c.q2} value={example} disabled={bridged} onChange={(v) => { setExample(v); report(meaning, v, paraphrase); }} />
        {!bridged && (
          <button type="button" className="btn-secondary" disabled={!meaning.trim() || !example.trim()} onClick={() => setBridged(true)}>
            Lihat artinya dalam matematika →
          </button>
        )}
      </div>
      {bridged && (
        <>
          <MascotBubble mood="wink" size={44}>
            {c.bridge}
          </MascotBubble>
          <div className="card flex flex-col gap-3">
            <TextAnswer label={c.q3} value={paraphrase} disabled={sent} onChange={(v) => { setParaphrase(v); report(meaning, example, v); }} />
            {!sent && (
              <button
                type="button"
                className="btn-secondary"
                disabled={!paraphrase.trim()}
                onClick={() => {
                  setSent(true);
                  onDone({ meaning: meaning.trim(), example: example.trim(), paraphrase: paraphrase.trim() });
                }}
              >
                Simpan penjelasanku
              </button>
            )}
            {sent && (
              <p role="status" className="text-[15px]">
                Bagus! Bandingkan penjelasanmu dengan kata-kata Busu. Apakah kata kunci “{c.keywords.join('”, “')}” sudah ada?
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
