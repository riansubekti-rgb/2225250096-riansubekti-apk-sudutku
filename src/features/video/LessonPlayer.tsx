import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AngleFigure } from '../../figure2d/AngleFigure';
import { Busu } from '../../components/mascot/Busu';
import { useVoice } from '../../components/mascot/voiceStore';
import { canSpeak, speakSentences, splitSentences } from '../../platform/speech';
import { playSfx } from '../../platform/sfx';
import { logEvent } from '../../data/log';
import type { Lesson } from '../../data/schemas';
import type { Relation } from '../../domain/geometry/relation';
import { sceneFigure, sceneLines, sceneMs, sceneProgress } from '../../domain/video/timeline';
import { Backdrop } from './Backdrop';

const REL_VAR: Record<Relation, string> = {
  supplementary: 'var(--rel-sup)',
  complementary: 'var(--rel-comp)',
  vertical: 'var(--rel-vert)',
};

/** Jarak antargambar (ms) — cukup halus tanpa menguras baterai HP lama. */
const FRAME_MS = 50;

/**
 * Pemutar video pembelajaran: cerita bergambar yang dibawakan Busu, dengan tebak-tebakan di tengah video.
 * Digambar langsung di HP sehingga jalan tanpa internet. Siswa yang mengatur: putar, jeda, ulang per adegan
 * (segmentasi & kendali siswa). Tidak pernah berputar sendiri.
 */
export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const voiceOn = useVoice((s) => s.enabled);
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  /** adegan tebak-tebakan sudah selesai dinarasikan; menunggu jawaban siswa */
  const [asking, setAsking] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const started = useRef(false);
  const stopFeedback = useRef<() => void>(() => {});

  const total = lesson.scenes.length;
  const scene = lesson.scenes[index]!;
  const ms = sceneMs(scene.say);
  const p = sceneProgress(elapsed, ms);
  const figure = sceneFigure(lesson.relation, scene, p);
  const color = REL_VAR[lesson.relation];

  const quiz = asking ? scene.quiz : undefined;
  const choice = answers[index];
  const answered = quiz !== undefined && choice !== undefined;
  const right = answered && choice === quiz.answer;

  const quizzes = lesson.scenes.flatMap((s, i) => (s.quiz ? [{ i, answer: s.quiz.answer }] : []));
  const score = quizzes.filter((q) => answers[q.i] === q.answer).length;
  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => () => stopFeedback.current(), []);

  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    let spoken = true;
    let cancel = () => {};
    if (voiceOn && canSpeak()) {
      spoken = false;
      cancel = speakSentences(splitSentences(scene.say), { onEnd: () => (spoken = true) });
    }
    // Pewaktu hanya hidup saat video diputar (agents.md §3.4).
    const timer = window.setInterval(() => {
      const t = performance.now() - start;
      setElapsed(t);
      // Tunggu Busu selesai bicara; batas waktu menjaga bila mesin suara macet.
      if (t < ms || (!spoken && t < ms * 2.5)) return;
      window.clearInterval(timer);
      if (scene.quiz) {
        setPlaying(false);
        setAsking(true);
      } else if (index + 1 < total) {
        setElapsed(0);
        setIndex(index + 1);
      } else {
        setPlaying(false);
        setEnded(true);
        if (useVoice.getState().enabled) playSfx('win');
        void logEvent('video_complete', { video: lesson.id, score: scoreRef.current });
      }
    }, FRAME_MS);
    return () => {
      window.clearInterval(timer);
      cancel();
    };
  }, [playing, index, voiceOn, scene.say, scene.quiz, ms, total, lesson.id]);

  const toScene = (i: number) => {
    stopFeedback.current();
    setIndex(Math.min(total - 1, Math.max(0, i)));
    setElapsed(0);
    setEnded(false);
    setAsking(false);
  };

  const toggle = () => {
    if (playing) return setPlaying(false);
    if (!started.current) {
      started.current = true;
      void logEvent('video_start', { video: lesson.id });
    }
    if (ended) setAnswers({});
    // Setelah dijeda, adegan diulang dari awal agar narasinya utuh.
    toScene(ended ? 0 : index);
    setPlaying(true);
  };

  const pick = (i: number) => {
    if (!quiz || answered) return;
    const ok = i === quiz.answer;
    setAnswers((a) => ({ ...a, [index]: i }));
    void logEvent('video_quiz', { video: lesson.id, scene: index, correct: ok });
    if (!voiceOn) return;
    playSfx(ok ? 'good' : 'bad');
    if (canSpeak()) stopFeedback.current = speakSentences(splitSentences(ok ? quiz.right : quiz.wrong), { onEnd: () => {} });
  };

  const resume = () => {
    toScene(index + 1);
    setPlaying(true);
  };

  const say = answered ? (right ? quiz.right : quiz.wrong) : scene.say;
  const mood = answered ? (right ? 'cheer' : 'think') : scene.mood;

  return (
    <section aria-label={`Video ${lesson.title}`} className="flex flex-col gap-3">
      <div className="card flex flex-col gap-2 p-3">
        <div className="relative mx-auto w-full max-w-[420px]">
          <Backdrop theme={lesson.theme} a={figure.a} t={(index + p) / total} dim={scene.show === 'math'} />
          <div className="relative">
            <AngleFigure spec={figure} />
          </div>
          {!playing && !asking && (
            <button
              type="button"
              onClick={toggle}
              aria-label={ended ? 'Putar ulang video' : 'Putar video'}
              className="absolute inset-0 flex items-center justify-center"
            >
              <span aria-hidden className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-3xl text-on-accent shadow-lg">
                {ended ? '↻' : '▶'}
              </span>
            </button>
          )}
        </div>

        {scene.lines.length > 0 && (
          <div className="flex min-h-[3.5rem] flex-col items-center justify-center text-xl font-bold tabular-nums" style={{ color }}>
            {sceneLines(lesson.relation, scene, p).map((l, i) => (
              <p key={i} className="subtitle-in">
                {l}
              </p>
            ))}
          </div>
        )}

        <div className="flex items-end gap-2">
          <Busu mood={mood} size={58} talking={playing && voiceOn} />
          <p aria-live="polite" className="flex min-h-[5.5rem] flex-1 items-center rounded-card rounded-bl-sm bg-bg px-3 py-2 text-base font-bold leading-snug">
            {say}
          </p>
        </div>

        {quiz && (
          <div role="group" aria-label="Pilihan jawaban" className="flex flex-col gap-2">
            {quiz.options.map((o, i) => (
              <button
                key={o}
                type="button"
                onClick={() => pick(i)}
                disabled={answered && i !== choice && i !== quiz.answer}
                aria-pressed={choice === i}
                className="btn-secondary min-h-[44px] justify-between"
                style={answered && i === quiz.answer ? { borderColor: color, color } : undefined}
              >
                {o}
                {answered && i === quiz.answer && <span aria-label="jawaban benar">✓</span>}
                {answered && i === choice && !right && <span aria-label="pilihanmu">ⓘ</span>}
              </button>
            ))}
            {answered && (
              <button type="button" className="btn-primary" onClick={resume}>
                Lanjut menonton ▶
              </button>
            )}
          </div>
        )}

        <div className="flex gap-1" aria-hidden>
          {lesson.scenes.map((s, i) => (
            <span key={s.say} className="h-2 flex-1 overflow-hidden rounded-full bg-line">
              <span className="block h-full bg-accent" style={{ width: `${(ended || i < index ? 1 : i === index ? p : 0) * 100}%` }} />
            </span>
          ))}
        </div>
        {!quiz && (
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => toScene(index - 1)} aria-label="Adegan sebelumnya">
              ⏮
            </button>
            <button type="button" className="btn-primary whitespace-nowrap px-2 text-base" onClick={toggle}>
              {playing ? '⏸ Jeda' : ended ? '↻ Ulang' : '▶ Putar'}
            </button>
            <button type="button" className="btn-secondary" disabled={index === total - 1} onClick={() => toScene(index + 1)} aria-label="Adegan berikutnya">
              ⏭
            </button>
          </div>
        )}
      </div>
      {ended && (
        <>
          <p role="status" className="card text-center font-bold">
            🎉 Episode selesai! Tebakanmu benar {score} dari {quizzes.length}.
          </p>
          <Link to={lesson.next.to} className="btn-primary">
            {lesson.next.label}
          </Link>
        </>
      )}
    </section>
  );
}
