import { CLASS_LETTERS } from './studentCode';

/** "  raka   P " → "raka P" (besar-kecil huruf tetap seperti yang ditulis siswa). */
export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/** Kelas bebas diisi siswa; hanya dirapikan: "  vii  a" → "VII A". */
export function cleanClass(raw: string): string {
  return normalizeName(raw).toUpperCase();
}

/** Huruf pertama kode siswa, diambil dari kelasnya ("7B" → "B"). */
export function codeLetter(cls: string): string {
  return [...cleanClass(cls)].reverse().find((ch) => CLASS_LETTERS.includes(ch)) ?? 'A';
}
