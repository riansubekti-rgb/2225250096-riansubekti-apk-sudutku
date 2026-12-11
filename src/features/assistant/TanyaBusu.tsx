import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import raw from '../../../content/mascot/tanya.json';
import { TanyaSchema, TemplatesSchema } from '../../data/schemas';
import templatesRaw from '../../../content/problems/templates.json';
import { intentOf, matchKb, normalize, type Answer } from '../../domain/assistant/assistant';
import { checkWork, makeProblem, problemText, type WorkResult } from '../../domain/assistant/workCheck';
import { figureFor, labelOf, type PairProblem } from '../../domain/problems/pair';
import { RELATION_LABEL } from '../../domain/geometry/relation';
import { isTestItem } from '../../data/exclusions';
import { useTanya } from './useTanya';
import { Busu, type BusuMood } from '../../components/mascot/Busu';
import { useSpeech } from '../../components/mascot/useSpeech';
import { AngleFigure } from '../../figure2d/AngleFigure';
import { logEvent } from '../../data/log';
import { getResearch } from '../../data/research';
import { askTutor, isOnline, type TutorTurn } from '../../platform/tutor';

const data = TanyaSchema.parse(raw);
const T = data.texts;
const templates = TemplatesSchema.parse(templatesRaw).templates;

type Msg = { from: 'user'; text: string } | { from: 'busu'; a: Answer };

function BusuMsg({ a, onAsk }: { a: Answer; onAsk: (q: string) => void }) {
  const speakText = a.text;
  // Busu langsung membacakan jawabannya; ketuk Busu/🔊 untuk mengulang. Ekspresi mengikuti kalimat.
  const { speaking, toggle, available, mood } = useSpeech({ text: speakText, auto: true, baseMood: a.mood as BusuMood });
  return (
    <div className="flex items-start gap-2">
      <button
        type="button"
        className="shrink-0 rounded-full pt-1 active:scale-90"
        onClick={() => toggle(speakText)}
        aria-label={speaking ? 'Hentikan suara Busu' : 'Ketuk Busu untuk mendengar jawabannya'}
      >
        <Busu mood={mood ?? (a.mood as BusuMood)} size={46} talking={speaking} />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="rounded-card rounded-tl-sm border border-line bg-surface px-3 py-2 text-[15px] leading-snug shadow-sm">
          <p>{a.text}</p>
          {a.figure && (
            <div className="mt-2 rounded-card border border-line p-1">
              <AngleFigure spec={a.figure} />
            </div>
          )}
          {available && (
            <button
              type="button"
              onClick={() => toggle(speakText)}
              aria-label={speaking ? 'Hentikan suara Busu' : 'Dengarkan jawaban Busu'}
              className="mt-2 flex h-9 items-center gap-1 rounded-full border border-line bg-bg px-3 text-sm"
            >
              {speaking ? '⏹ Berhenti' : '🔊 Dengar'}
            </button>
          )}
        </div>
        {a.link && (
          <Link to={a.link.to} onClick={() => useTanya.getState().setOpen(false)} className="btn-secondary text-sm">
            {a.link.label}
          </Link>
        )}
        {a.followups && a.followups.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {a.followups.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onAsk(f)}
                className="rounded-full border-2 border-accent bg-surface px-3 py-1.5 text-left text-sm font-bold text-accent"
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Setelah server menjawab "belum diatur", jangan coba lagi di sesi ini. */
let aiUnavailable = false;

function describeProblem(p: PairProblem): string {
  return `Dua sudut ${RELATION_LABEL[p.relation].toLowerCase()} besarnya ${labelOf(p.e1)} dan ${labelOf(p.e2)}. Cari x.`;
}

function replyFor(w: Exclude<WorkResult, { kind: 'need-work' }>): Answer {
  const base = { kind: 'check' as const, id: w.kind };
  switch (w.kind) {
    case 'correct':
      return { ...base, ...T.correct };
    case 'so-far-ok':
      return { ...base, ...T.soFarOk };
    case 'angle-not-x':
      return { ...base, ...T.angleNotX };
    case 'wrong-line':
      return { ...base, ...T.wrongLine, text: T.wrongLine.text.replace('{n}', String(w.line)).replace('{line}', w.text) };
    default:
      return { ...base, ...(w.code === 'M_ARITH' || w.code === 'M_UNKNOWN' ? T.wrongCompute : T.wrongRule) };
  }
}

/**
 * Tanya Busu (D25): TIDAK membahas materi. Busu hanya (1) mencari letak kesalahan siswa — dihitung di HP bila
 * langkahnya terbaca, atau lewat Busu AI (/api/tutor) bila berupa kalimat — dan (2) membuatkan soal dari
 * generator aplikasi (jawabannya pasti benar, bukan butir tes).
 * Teks pertanyaan tidak disimpan; yang dicatat hanya jenis jawaban (untuk penelitian).
 */
export function TanyaBusu() {
  const greeting = useMemo<Answer>(
    () => ({ kind: 'kb', id: 'greeting', mood: 'happy', text: data.greeting, followups: data.suggestions }),
    [],
  );
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'busu', a: greeting }]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [aiAllowed, setAiAllowed] = useState(false);
  const [aiTurns, setAiTurns] = useState<TutorTurn[]>([]);
  /** sedang berdiskusi dengan Busu AI tentang letak kesalahan */
  const [aiTalking, setAiTalking] = useState(false);
  /** soal buatan Busu yang sedang dikerjakan */
  const [problem, setProblem] = useState<PairProblem | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void getResearch().then((r) => setAiAllowed(r.allowOnlineAI));
  }, []);
  const aiOn = aiAllowed && !aiUnavailable && isOnline();

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end', behavior: 'smooth' });
  }, [msgs, thinking]);

  const ask = (q: string) => {
    const text = q.trim().slice(0, 200);
    if (!text || thinking) return;
    setMsgs((m) => [...m, { from: 'user', text }]);
    setInput('');
    setThinking(true);
    const reply = (a: Answer) => {
      setMsgs((m) => [...m, { from: 'busu', a }]);
      setThinking(false);
      // Hasil pemeriksaan ikut jadi konteks agar Busu AI tahu apa yang sedang dibahas.
      if (a.kind === 'check' || a.kind === 'ai' || a.kind === 'need-work')
        setAiTurns((h) => [...h, { role: 'user' as const, content: text }, { role: 'assistant' as const, content: a.text }].slice(-8));
      void logEvent('ask_busu', { kind: a.kind, answerId: a.id, length: text.length });
    };
    // jeda singkat agar terasa seperti Busu sedang berpikir
    const local = (a: Answer) => void window.setTimeout(() => reply(a), 450);
    const refuse: Answer = { kind: 'refuse', id: 'refuse', ...T.refuse, link: { to: '/video', label: '🎬 Tonton video pembelajaran' } };

    const intent = intentOf(text);
    if (intent === 'create') {
      const p = makeProblem(normalize(text), templates, Date.now() >>> 0, isTestItem);
      setProblem(p);
      setAiTurns([]);
      setAiTalking(false);
      return local({ kind: 'problem', id: p.id, mood: T.problem.mood, text: `${T.problem.text} ${problemText(p)}`, figure: figureFor(p, false) });
    }
    if (intent === 'material') return local(refuse);

    // Angka saja dianggap jawaban untuk soal dari Busu.
    if (intent === 'check' || (problem !== null && /\d/.test(text))) {
      const w = checkWork(text, problem);
      if (w.kind !== 'need-work') {
        if (problem) void logEvent('busu_problem', { problemId: problem.id, result: w.kind });
        if (w.kind === 'correct') setProblem(null);
        return local(replyFor(w));
      }
    } else {
      const small = matchKb(data.entries, text);
      if (small) return local({ kind: 'kb', id: small.id, mood: small.mood, text: small.answer });
      // Obrolan bebas hanya dilayani sebagai lanjutan pemeriksaan bersama Busu AI.
      if (!aiTalking) return local(refuse);
    }

    const needWork: Answer = { kind: 'need-work', id: 'need-work', ...(problem ? T.needAnswer : T.needWork) };
    const hasWork = /\d/.test(text) || aiTurns.some((h) => h.role === 'user' && /\d/.test(h.content));
    if (!aiOn || !hasWork) return local(needWork);

    void askTutor({
      relation: problem?.relation ?? 'general',
      step: 0,
      stepTitle: 'Tanya Busu',
      task: problem ? describeProblem(problem) : '',
      attempt: text,
      attempted: hasWork,
      question: text,
      history: aiTurns,
    }).then((res) => {
      if (!res.ok) {
        if (res.reason === 'not_configured') aiUnavailable = true;
        void logEvent('ask_busu_ai', { ok: false, reason: res.reason });
        reply(needWork);
        return;
      }
      setAiTalking(true);
      reply({ kind: 'ai', id: 'ai', mood: 'happy', text: res.text });
    });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pb-3" aria-live="polite">
        {msgs.map((m, i) =>
          m.from === 'user' ? (
            <div key={i} className="ml-12 self-end rounded-card rounded-tr-sm bg-accent px-3 py-2 text-[15px] text-on-accent">
              {m.text}
            </div>
          ) : (
            <BusuMsg key={i} a={m.a} onAsk={ask} />
          ),
        )}
        {thinking && (
          <div className="flex items-center gap-2 text-sm text-ink-muted">
            <Busu mood="think" size={40} /> Busu sedang berpikir…
          </div>
        )}
        <div ref={endRef} />
      </div>
      <form onSubmit={submit} className="sticky bottom-0 -mx-4 flex gap-2 border-t border-line bg-bg px-4 py-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={200}
          placeholder="Tulis langkahmu, atau minta soal…"
          aria-label="Pertanyaan untuk Busu"
          className="min-h-touch min-w-0 flex-1 rounded-card border-2 border-line bg-surface px-3"
        />
        <button type="submit" className="btn-primary px-4" disabled={!input.trim() || thinking} aria-label="Kirim pertanyaan">
          Kirim
        </button>
      </form>
      <p className="-mt-1 pb-1 text-center text-xs text-ink-muted">
        {aiOn
          ? '✨ Busu AI aktif. Pertanyaanmu dikirim tanpa nama/kode. Jangan tulis nama lengkap atau nomor HP.'
          : 'Busu menjawab dari HP ini. Pertanyaanmu tidak dikirim ke mana pun.'}
      </p>
    </div>
  );
}
