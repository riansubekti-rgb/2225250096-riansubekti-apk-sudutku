import { codeFor, normalizeClass, normalizeName, sameStudent } from './identity';
import { isValidStudentCode } from './studentCode';

describe('masuk dengan nama & kelas', () => {
  it.each([['7a', '7A'], ['VII-A', '7A'], ['kelas 7 b', '7B'], ['viii c', '8C'], ['IX D', '9D']])('%s → %s', (raw, out) => {
    expect(normalizeClass(raw)).toBe(out);
  });
  it('kelas bebas: isian apa pun tetap menghasilkan kode yang sah', () => {
    for (const c of ['A', '10 IPA 2', 'Melati', '-', '7.1', 'Kelas']) {
      expect(normalizeClass(c)).not.toBe('');
      expect(isValidStudentCode(codeFor('Rani', c))).toBe(true);
    }
    expect(sameStudent({ nickname: 'Rani', classCode: 'MELATI' }, 'rani', 'melati')).toBe(true);
  });
  it('merapikan spasi nama', () => expect(normalizeName('  Rani   P ')).toBe('Rani P'));
  it('siswa yang sama dikenali; huruf besar-kecil tidak berpengaruh', () => {
    expect(sameStudent({ nickname: 'Rani', classCode: '7A' }, ' rani ', 'vii a')).toBe(true);
    expect(sameStudent({ nickname: 'Rani', classCode: 'A' }, 'Rani', '7A')).toBe(true); // profil lama
    expect(sameStudent({ nickname: 'Rani', classCode: '7B' }, 'Rani', '7A')).toBe(false);
  });
  it('kode sama di HP mana pun, berbeda antarsiswa', () => {
    expect(codeFor('Rani', '7A')).toBe(codeFor(' rani', 'VII-A'));
    const names = Array.from({ length: 200 }, (_, i) => `Siswa ${i}`);
    const codes = names.map((n) => codeFor(n, '7A'));
    expect(new Set(codes).size).toBe(200);
    expect(codes.every(isValidStudentCode)).toBe(true);
  });
});
