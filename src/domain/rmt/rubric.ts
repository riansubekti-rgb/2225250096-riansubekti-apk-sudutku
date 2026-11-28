/**
 * Rubrik evaluasi RMT (Kinard & Kozulin, 2008, Bab 6: asesmen formatif, sumatif, evaluatif).
 * Skor 0–3 per aspek adalah USULAN OTOMATIS dari jejak kerja siswa; guru dapat menyesuaikannya.
 */
export type RubricAspect = 'identify' | 'compare' | 'pattern' | 'tools' | 'explain' | 'concept' | 'reflect';
export const RUBRIC_ASPECTS: RubricAspect[] = ['identify', 'compare', 'pattern', 'tools', 'explain', 'concept', 'reflect'];
export type Rubric = Record<RubricAspect, number>;

/** Ringkasan kerja per langkah (disimpan agar siswa bisa melanjutkan; langkah 7 = refleksi). */
export interface StepSummaries {
  1?: { correct: number; total: number; functionCorrect: boolean };
  2?: { correct: number; total: number; cfCorrect: boolean; explain: string };
  3?: { meaning: string; example: string; paraphrase: string };
  4?: { rows: number; changeCorrect: boolean; constantCorrect: boolean; ruleCorrect: boolean };
  5?: { correct: number; total: number };
  6?: { correct: number; total: number; toolFit: number; reasonCorrect: number };
  7?: { hardest: number; why: string; cf: string; transfer: string };
}
export type StepNo = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Proporsi benar → skor 0–3. */
export function fractionScore(part: number, whole: number): number {
  if (whole <= 0) return 0;
  const f = part / whole;
  if (f >= 0.9) return 3;
  if (f >= 0.6) return 2;
  if (f >= 0.3) return 1;
  return 0;
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);

/**
 * Kualitas penjelasan tertulis (heuristik sederhana, bukan penilaian akhir):
 * 0 kosong · 1 sangat singkat · 2 kalimat utuh · 3 kalimat utuh + kata kunci konsep atau alasan ("karena").
 */
export function textScore(text: string | undefined, keywords: string[] = []): number {
  const w = words(text ?? '');
  if (w.length === 0) return 0;
  if (w.length < 4) return 1;
  const low = (text ?? '').toLowerCase();
  const hit = keywords.some((k) => low.includes(k.toLowerCase())) || /\b(karena|sebab|jadi|maka)\b/.test(low);
  return hit ? 3 : 2;
}

const avg = (...xs: number[]) => Math.round(xs.reduce((s, x) => s + x, 0) / xs.length);

export function computeRubric(s: StepSummaries, keywords: string[]): Rubric {
  const [s1, s2, s3, s4, s5, s6, s7] = [s[1], s[2], s[3], s[4], s[5], s[6], s[7]];
  return {
    identify: s1 ? fractionScore(s1.correct + (s1.functionCorrect ? 1 : 0), s1.total + 1) : 0,
    compare: s2 ? fractionScore(s2.correct + (s2.cfCorrect ? 1 : 0), s2.total + 1) : 0,
    pattern: s4 ? (s4.rows >= 3 ? 1 : 0) + (s4.constantCorrect ? 1 : 0) + (s4.ruleCorrect ? 1 : 0) : 0,
    tools: s5 || s6 ? fractionScore((s5?.correct ?? 0) + (s6?.toolFit ?? 0), (s5?.total ?? 0) + (s6?.total ?? 0)) : 0,
    explain: s2 || s6 ? avg(textScore(s2?.explain, keywords), s6 ? fractionScore(s6.reasonCorrect, s6.total) : 0) : 0,
    concept: s3 || s6 ? avg(textScore(s3?.paraphrase, keywords), s6 ? fractionScore(s6.correct, s6.total) : 0) : 0,
    reflect: s7 ? avg(textScore(s7.why), textScore(s7.transfer), s7.cf ? 3 : 0) : 0,
  };
}

/** Isi {cue}, {rule}, {pattern} pada teks petunjuk. */
export function fillTemplate(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}
