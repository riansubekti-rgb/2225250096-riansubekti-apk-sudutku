import type { FigureSpec } from '../geometry/figure';

/**
 * "Otak" Tanya Busu. Sesuai keputusan peneliti (D25), Busu TIDAK membahas materi; ia hanya
 * (1) membantu mencari letak kesalahan dan (2) membuatkan soal. Materi ada di menu belajar & video.
 */

export interface KbEntry {
  id: string;
  /** frasa kata kunci; "a&b" = semua bagian harus ada */
  keywords: string[];
  answer: string;
  mood: string;
}

export interface Answer {
  kind: 'kb' | 'problem' | 'check' | 'need-work' | 'refuse' | 'ai';
  id: string;
  mood: string;
  text: string;
  figure?: FigureSpec;
  followups?: string[];
  /** tautan ke menu belajar (mis. saat Busu menolak membahas materi) */
  link?: { to: string; label: string };
}

const SYNONYMS: [RegExp, string][] = [
  [/\bber(pelurus|penyiku)\b/g, '$1'],
  [/\bbertolak\b/g, 'tolak'],
  [/\b(brp|brapa)\b/g, 'berapa'],
  [/\b(gmn|gimana|bgmn|bagaimanakah)\b/g, 'bagaimana'],
  [/\b(knp|kenapa|mengapa|napa)\b/g, 'kenapa'],
  [/\b(ga|gak|nggak|ngga|enggak|tdk)\b/g, 'tidak'],
  [/\b(ngerti|mengerti|faham)\b/g, 'paham'],
  [/\b(drajat|derjat)\b|°/g, ' derajat '],
  [/\b(bedanya|perbedaan|membedakan|bedain)\b/g, 'beda'],
  [/\b(dgn|dg)\b/g, 'dengan'],
  [/\b(utk)\b/g, 'untuk'],
  [/\b(yg)\b/g, 'yang'],
  [/\b(makasi|makasih|mksh|thx|thanks|trims)\b/g, 'terima kasih'],
];

export function normalize(text: string): string {
  let s = ` ${text.toLowerCase().replace(/[−–]/g, '-')} `;
  for (const [re, rep] of SYNONYMS) s = s.replace(re, rep);
  return s.replace(/[^a-z0-9+\-=x ]/g, ' ').replace(/\s+/g, ' ').trim();
}

export type Intent = 'create' | 'check' | 'material' | 'chat';

const CHECK = /\b(salah|salahnya|salahku|kesalahan|keliru|benar|bener|betul|cek|periksa|koreksi|jawabanku|jawabannya|hitunganku|caraku|langkahku)\b/;
const CREATE =
  /\b(buat|buatkan|buatin|bikin|bikinin|bikinkan|kasih|kasi|beri|berikan|minta|mau|ingin|pengen|tambah)\b.*\b(soal|soalnya|latihan)\b|\bsoal (lagi|baru|lain|berikutnya|pelurus|penyiku|tolak)\b/;
const MATERIAL =
  /^(apa itu|apa beda|kenapa|bagaimana|berapa)\b|\b(jelaskan|jelasin|terangkan|ajari|ajarin|pengertian|definisi|maksudnya|arti|rumus|materi|beda|contoh)\b/;

/** Maksud siswa. Permintaan materi ditolak di HP, tanpa dikirim ke AI. */
export function intentOf(text: string): Intent {
  const n = normalize(text);
  if (CREATE.test(n) && !CHECK.test(n)) return 'create';
  if (CHECK.test(n) || /[\dx]\s*=\s*[-\dx]/.test(n)) return 'check';
  if (MATERIAL.test(n)) return 'material';
  return 'chat';
}

/** Obrolan ringan (bukan materi). Skor = jumlah kata pada kata kunci yang cocok. */
export function matchKb(kb: KbEntry[], text: string): KbEntry | null {
  const padded = ` ${normalize(text)} `;
  let best: { e: KbEntry; score: number } | null = null;
  for (const e of kb) {
    let score = 0;
    for (const k of e.keywords) {
      const parts = k.split('&').map((p) => normalize(p)).filter(Boolean);
      if (parts.every((p) => padded.includes(` ${p} `))) score = Math.max(score, parts.reduce((s, p) => s + p.split(' ').length, 0));
    }
    if (score > 0 && (!best || score > best.score)) best = { e, score };
  }
  return best?.e ?? null;
}
