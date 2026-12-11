import { hashSeed, makeRng } from '../random';
import { CLASS_LETTERS, makeStudentCode } from './studentCode';

/** Identitas masuk: nama + kelas (D31). */

/** "  raka   P " → "raka P" (besar-kecil huruf tetap seperti yang ditulis siswa). */
export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/** Kelas bebas diisi siswa (D31); hanya dirapikan: "  vii  a" → "VII A". */
export function cleanClass(raw: string): string {
  return normalizeName(raw).toUpperCase();
}

/** Bentuk baku untuk membandingkan, agar "VII-A", "kelas 7a", dan "7A" dikenali sebagai kelas yang sama. */
export function normalizeClass(raw: string): string {
  const key = cleanClass(raw)
    .replace(/KELAS/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .replace(/^VIII/, '8')
    .replace(/^VII/, '7')
    .replace(/^IX/, '9');
  return key || cleanClass(raw);
}

/** Apakah nama & kelas menunjuk siswa yang sama? Profil lama menyimpan huruf kelas saja ("A" = "7A"). */
export function sameStudent(p: { nickname: string; classCode: string }, name: string, cls: string): boolean {
  const key = (s: string) => normalizeName(s).toLowerCase();
  const c = normalizeClass(cls);
  return key(p.nickname) === key(name) && (normalizeClass(p.classCode) === c || (p.classCode.length === 1 && c.endsWith(p.classCode)));
}

/**
 * Kode penelitian dari nama + kelas: siswa yang sama mendapat kode yang SAMA di HP mana pun,
 * sehingga data pretest–posttest bisa digabung tanpa mengekspor nama.
 */
export function codeFor(name: string, cls: string, salt = 0): string {
  const c = normalizeClass(cls);
  const letter = [...c].reverse().find((ch) => CLASS_LETTERS.includes(ch)) ?? 'A';
  return makeStudentCode(letter, makeRng(hashSeed(`${normalizeName(name).toLowerCase()}|${c}|${salt}`)));
}
