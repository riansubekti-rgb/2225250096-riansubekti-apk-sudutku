import { CLASS_LETTERS } from './studentCode';

/** Kelas siswa saat masuk (D29). "VII-a", "kelas 7 a" → "7A". */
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

/** Profil lama hanya menyimpan huruf kelas ("A" = "7A"). */
export function sameClass(stored: string, typed: string): boolean {
  const c = normalizeClass(typed);
  return stored === c || (stored.length === 1 && c.endsWith(stored));
}

/** Huruf pertama kode siswa, diambil dari kelasnya. */
export function codeLetter(cls: string): string {
  return [...cls].reverse().find((ch) => CLASS_LETTERS.includes(ch)) ?? 'A';
}
