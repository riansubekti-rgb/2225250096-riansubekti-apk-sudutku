import { partnerAngle, type Relation } from '../geometry/relation';
import type { FigureSpec } from '../geometry/figure';

/** Logika video pembelajaran (murni): lama adegan, posisi animasi, gambar & baris rumus pada waktu tertentu. */

export interface Scene {
  say: string;
  from: number;
  to: number;
  labels: [string, string];
  lines: string[];
}

/** Perkiraan lama adegan (ms): waktu membaca narasi + jeda agar siswa sempat melihat gambar. */
export function sceneMs(say: string): number {
  return 1800 + say.split(/\s+/).filter(Boolean).length * 420;
}

/** Bagian adegan yang sudah berlalu, 0–1. */
export function sceneProgress(elapsed: number, ms: number): number {
  return Math.min(1, Math.max(0, elapsed / ms));
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

/** Besar sudut a saat ini; gerakan selesai di 75% adegan agar hasil akhirnya sempat diamati. */
export function angleAtProgress(s: Pick<Scene, 'from' | 'to'>, p: number): number {
  return Math.round(s.from + (s.to - s.from) * ease(Math.min(1, p / 0.75)));
}

export function sceneFigure(rel: Relation, s: Scene, p: number): FigureSpec {
  const a = angleAtProgress(s, p);
  const [l1, l2] = s.labels.map((l) => fill(l, rel, a)) as [string, string];
  return rel === 'vertical' ? { type: rel, a, labels: [l1, l2, '', ''], highlight: [0, 1] } : { type: rel, a, labels: [l1, l2] };
}

/** Baris rumus muncul satu per satu (segmentasi) sepanjang 60% awal adegan. */
export function sceneLines(rel: Relation, s: Scene, p: number): string[] {
  const n = s.lines.length;
  const shown = Math.min(n, 1 + Math.floor((p / 0.6) * n));
  return s.lines.slice(0, shown).map((l) => fill(l, rel, angleAtProgress(s, p)));
}

function fill(text: string, rel: Relation, a: number): string {
  return text.replace(/\{a\}/g, String(a)).replace(/\{b\}/g, String(partnerAngle(rel, a)));
}
