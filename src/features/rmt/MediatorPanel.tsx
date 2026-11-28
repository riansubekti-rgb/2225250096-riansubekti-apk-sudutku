import { useEffect, useState, type FormEvent } from 'react';
import { Busu } from '../../components/mascot/Busu';
import { getResearch } from '../../data/research';
import { logEvent } from '../../data/log';
import { askTutor, isOnline, type TutorTurn } from '../../platform/tutor';
import type { Relation } from '../../domain/geometry/relation';
import { hintsFor } from './rmtContent';

export interface MediatorContext {
  task: string;
  attempt: string;
  attempted: boolean;
}

/**
 * Busu sebagai MEDIATOR (bukan pemberi jawaban):
 * - petunjuk bertahap offline (3 tingkat) dari /content; tingkat 3 baru terbuka setelah siswa mencoba;
 * - bila diizinkan peneliti & ada internet: tanya Busu AI (Grok) dengan konteks langkah RMT.
 * Teks pertanyaan tidak disimpan di HP; yang dicatat hanya jenis bantuan.
 */
export function MediatorPanel({
  relation,
  step,
  stepTitle,
  ctx,
}: {
  relation: Relation;
  step: number;
  stepTitle: string;
  ctx: MediatorContext;
}) {
  const hints = hintsFor(relation, step);
  const [level, setLevel] = useState(0);
  const [aiAllowed, setAiAllowed] = useState(false);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [chat, setChat] = useState<TutorTurn[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    void getResearch().then((r) => setAiAllowed(r.allowOnlineAI));
  }, []);

  const lockedNext = level >= 2 && !ctx.attempted;

  const nextHint = () => {
    if (level >= hints.length || lockedNext) return;
    setLevel((l) => l + 1);
    void logEvent('rmt_hint', { relation, step, level: level + 1 });
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true);
    setNote('');
    const res = await askTutor({ relation, step, stepTitle, task: ctx.task, attempt: ctx.attempt, attempted: ctx.attempted, question, history: chat });
    void logEvent('rmt_ai', { relation, step, ok: res.ok, reason: res.ok ? undefined : res.reason });
    if (res.ok) {
      setChat((c) => [...c, { role: 'user' as const, content: question }, { role: 'assistant' as const, content: res.text }].slice(-8));
      setQ('');
    } else {
      setNote(
        res.reason === 'offline'
          ? 'Busu AI butuh internet. Sementara, pakai petunjuk di atas, ya.'
          : 'Busu AI belum bisa dihubungi. Pakai petunjuk di atas dulu, ya.',
      );
      if (level < hints.length && !lockedNext) nextHint();
    }
    setBusy(false);
  };

  return (
    <aside aria-label="Busu, pendampingmu" className="card flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Busu mood={level ? 'think' : 'happy'} size={40} />
        <p className="flex-1 text-sm font-bold">Busu menemanimu. Coba dulu sendiri, lalu minta petunjuk bila perlu.</p>
      </div>
      {hints.slice(0, level).map((h, i) => (
        <p key={h} className="rounded-card bg-bg px-3 py-2 text-[15px]">
          <b>Petunjuk {i + 1}:</b> {h}
        </p>
      ))}
      {level < hints.length && (
        <button type="button" className="btn-secondary" onClick={nextHint} disabled={lockedNext}>
          🙋 {level === 0 ? 'Minta petunjuk' : 'Petunjuk berikutnya'}
        </button>
      )}
      {lockedNext && <p className="text-sm text-ink-muted">Coba jawab dulu, ya. Petunjuk terakhir terbuka setelah kamu mencoba.</p>}

      {aiAllowed && (
        <div className="flex flex-col gap-2 border-t border-line pt-2">
          {chat.map((t, i) => (
            <p
              key={i}
              className={`rounded-card px-3 py-2 text-[15px] ${t.role === 'user' ? 'self-end bg-accent text-on-accent' : 'bg-bg'}`}
            >
              {t.role === 'assistant' && <b>Busu: </b>}
              {t.content}
            </p>
          ))}
          <form onSubmit={(e) => void send(e)} className="flex gap-2">
            <input
              value={q}
              maxLength={300}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Tanya Busu AI tentang langkah ini"
              placeholder={isOnline() ? 'Tanya Busu AI…' : 'Butuh internet'}
              className="min-h-touch min-w-0 flex-1 rounded-card border-2 border-line bg-bg px-3"
            />
            <button type="submit" className="btn-primary px-4" disabled={!q.trim() || busy}>
              {busy ? '…' : 'Tanya'}
            </button>
          </form>
          {note && <p className="text-sm text-ink-muted">{note}</p>}
          <p className="text-xs text-ink-muted">Busu AI tidak memberi jawaban langsung. Jangan tulis nama lengkap atau nomor HP.</p>
        </div>
      )}
    </aside>
  );
}
