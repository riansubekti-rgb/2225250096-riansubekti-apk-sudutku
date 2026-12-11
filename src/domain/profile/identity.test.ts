import { codeLetter, isValidClass, normalizeClass, sameClass } from './identity';

describe('kelas siswa', () => {
  it.each([['7a', '7A'], ['VII-A', '7A'], ['kelas 7 b', '7B'], ['viii c', '8C'], ['IX D', '9D']])('%s → %s', (raw, out) => {
    expect(normalizeClass(raw)).toBe(out);
    expect(isValidClass(out)).toBe(true);
  });
  it('menolak kelas yang tidak jelas', () => {
    for (const c of ['', 'A', '7', '10A', 'TUJUH']) expect(isValidClass(normalizeClass(c))).toBe(false);
  });
  it('mencocokkan kelas, termasuk profil lama', () => {
    expect(sameClass('7A', 'vii a')).toBe(true);
    expect(sameClass('A', '7A')).toBe(true);
    expect(sameClass('7B', '7A')).toBe(false);
  });
  it('huruf kode dari kelas', () => {
    expect(codeLetter('7B')).toBe('B');
    expect(codeLetter('71')).toBe('A');
  });
});
