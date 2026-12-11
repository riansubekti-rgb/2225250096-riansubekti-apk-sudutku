/** Efek suara pendek untuk umpan balik (disintesis, tanpa file → offline). Diam bila tidak didukung. */
export type Sfx = 'good' | 'bad' | 'win';

/** [nada (Hz), mulai (detik), lama (detik)] */
const NOTES: Record<Sfx, [number, number, number][]> = {
  good: [[660, 0, 0.12], [880, 0.1, 0.22]],
  bad: [[260, 0, 0.16], [220, 0.14, 0.22]],
  win: [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.4]],
};

let ctx: AudioContext | null = null;

export function playSfx(kind: Sfx): void {
  try {
    if (typeof AudioContext === 'undefined') return;
    ctx ??= new AudioContext();
    void ctx.resume();
    const now = ctx.currentTime + 0.02;
    for (const [freq, at, dur] of NOTES[kind]) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      env.gain.setValueAtTime(0.0001, now + at);
      env.gain.exponentialRampToValueAtTime(0.16, now + at + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
      osc.connect(env).connect(ctx.destination);
      osc.start(now + at);
      osc.stop(now + at + dur + 0.02);
    }
  } catch {
    /* audio diblokir — abaikan */
  }
}
