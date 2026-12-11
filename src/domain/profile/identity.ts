import { hashSeed, makeRng } from '../random';
import { CLASS_LETTERS, makeStudentCode } from './studentCode';

/** Identitas masuk: nama + kelas (D26). */

/** "  raka   P " → "raka P" (besar-kecil huruf tetap seperti yang ditulis siswa). */
export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/** "VII-a", "kelas 7 a" → "7A". */
export function normalizeClass(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/KELAS/g, '')
    .replace(/[^A-Z0-9]/g, '')
    .replace(/^VIII/, '8')
    .replace(/^VII/, '7')
    .replace(/^IX/, '9');
}

/** Kelas SMP: 7/8/9 diikuti penanda rombel, mis. 7A, 8B2. */
export function isValidClass(cls: string): boolean {
  return /^[789][A-Z0-9]{1,3}$/.test(cls);
}

/** Apakah nama & kelas menunjuk siswa yang sama? Profil lama menyimpan huruf kelas saja ("A" = "7A"). */
export function sameStudent(p: { nickname: string; classCode: string }, name: string, cls: string): boolean {
  const key = (s: string) => normalizeName(s).toLowerCase();
  const c = normalizeClass(cls);
  return key(p.nickname) === key(name) && (p.classCode === c || (p.classCode.length === 1 && c.endsWith(p.classCode)));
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
