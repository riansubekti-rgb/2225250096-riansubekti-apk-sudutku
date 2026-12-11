import { cleanClass, codeLetter, normalizeName } from './identity';
import { isValidStudentCode, makeStudentCode } from './studentCode';
import { makeRng } from '../random';

describe('nama & kelas siswa', () => {
  it('merapikan nama dan kelas', () => {
    expect(normalizeName('  Rani   P ')).toBe('Rani P');
    expect(cleanClass(' vii  a ')).toBe('VII A');
  });
  it('kelas bebas: isian apa pun menghasilkan kode yang sah', () => {
    expect(codeLetter('7b')).toBe('B');
    for (const c of ['A', '10 IPA 2', 'Melati', '-', '7.1', '1 O S']) expect(isValidStudentCode(makeStudentCode(codeLetter(c), makeRng(3)))).toBe(true);
  });
});
