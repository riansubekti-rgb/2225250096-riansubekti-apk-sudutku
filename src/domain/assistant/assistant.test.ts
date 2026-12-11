import tanyaRaw from '../../../content/mascot/tanya.json';
import templatesRaw from '../../../content/problems/templates.json';
import { intentOf, isAngleProblemRequest, matchKb, normalize, type KbEntry } from './assistant';
import { checkWork, makeProblem } from './workCheck';
import { makePair, solvePair } from '../problems/pair';
import type { ProblemTemplate } from '../problems/generator';

const kb = tanyaRaw.entries as KbEntry[];
const templates = templatesRaw.templates as unknown as ProblemTemplate[];

describe('maksud siswa', () => {
  it.each([
    ['Apa itu sudut berpelurus?', 'chat'],
    ['jelaskan materi sudut dong', 'chat'],
    ['rumus penyiku', 'chat'],
    ['berapa pelurus 40', 'chat'],
    ['Penyiku dari 35 berapa?', 'chat'],
    ['Buatkan soal berpelurus', 'create'],
    ['mau latihan soal yang susah', 'create'],
    ['soal lagi dong', 'create'],
    ['Di mana salahku?', 'check'],
    ['soal ini salahku di mana', 'check'],
    ['cek jawabanku dong', 'check'],
    ['2x + 4x = 90, x = 12', 'check'],
    ['apakah x = 12 benar?', 'check'],
  ])('%s → %s', (t, i) => expect(intentOf(t)).toBe(i));
});

describe('permintaan soal', () => {
  it.each([
    ['Buatkan soal', true],
    ['tolong buatkan soal berpenyiku yang susah dong', true],
    ['buatkan soal tentang sudut bertolak belakang', true],
    ['buatkan soal pecahan', false],
    ['bikin soal bahasa inggris', false],
  ])('%s → soal sudut: %s', (t, v) => expect(isAngleProblemRequest(t)).toBe(v));
});

describe('obrolan ringan', () => {
  it('normalisasi singkatan', () => expect(normalize('gmn caranya, gak ngerti')).toBe('bagaimana caranya tidak paham'));
  it('mengenali terima kasih & pembuat', () => {
    expect(matchKb(kb, 'makasih busu')?.id).toBe('terima-kasih');
    expect(matchKb(kb, 'siapa yang membuat aplikasi ini')?.id).toBe('pembuat');
  });
  it('tidak punya jawaban materi', () => {
    for (const q of ['apa itu sudut berpelurus', 'bagaimana cara mencari x', 'penyiku dari 35 berapa']) expect(matchKb(kb, q)).toBeNull();
  });
});

describe('memeriksa pekerjaan siswa', () => {
  it('menemukan baris pertama yang salah tanpa soal dari Busu', () => {
    expect(checkWork('2x + 4x = 90, 6x = 90, x = 12', null)).toEqual({ kind: 'wrong-line', line: 3, text: 'x = 12' });
    expect(checkWork('(2x+10)+(3x+20)=180, 5x + 30 = 180, 5x = 210 x = 42', null)).toMatchObject({ kind: 'wrong-line', line: 3 });
    expect(checkWork('2x + 4x = 90, 6x = 90, x = 15', null)).toEqual({ kind: 'correct' });
  });
  it('belum ada pekerjaan → minta langkah', () => {
    expect(checkWork('di mana salahku', null).kind).toBe('need-work');
    expect(checkWork('2x + 4x = 90', null).kind).toBe('need-work');
    expect(checkWork('3(x+2) = 90, x = 1', null).kind).toBe('need-work'); // tidak terbaca → jangan menebak
  });
  it('pasangan sudut dari kalimat', () => {
    expect(checkWork('aku jawab penyiku dari 35 itu 65', null)).toEqual({ kind: 'wrong-answer', code: 'M_ARITH' });
    expect(checkWork('penyiku dari 35 itu 145, benar?', null)).toEqual({ kind: 'wrong-answer', code: 'M_SUP_AS_COMP' });
    expect(checkWork('pelurus 40 = 140', null).kind).toBe('correct');
    expect(checkWork('penyiku dari 35 berapa', null).kind).toBe('need-work');
  });
  const p = makePair('t', 'supplementary', '2x+10', '3x+20'); // x = 30; 70° & 110°
  it('soal dari Busu: benar, salah, dan besar sudut', () => {
    expect(checkWork('30', p).kind).toBe('correct');
    expect(checkWork('x = 30', p).kind).toBe('correct');
    expect(checkWork('70 derajat', p).kind).toBe('angle-not-x');
    expect(checkWork('x=12', p)).toEqual({ kind: 'wrong-answer', code: 'M_SUP_AS_COMP' });
    expect(checkWork('x=31', p)).toEqual({ kind: 'wrong-answer', code: 'M_ARITH' });
    expect(checkWork('5x + 30 = 90, 5x = 60', p)).toMatchObject({ kind: 'wrong-line', line: 1 });
    expect(checkWork('5x + 30 = 180', p).kind).toBe('so-far-ok');
    expect(checkWork('salahku di mana?', p).kind).toBe('need-work');
  });
});

describe('membuat soal', () => {
  it('sesuai permintaan & jawabannya bulat positif (solveRelation)', () => {
    for (let seed = 1; seed < 200; seed++) {
      const p = makeProblem(normalize('buatkan soal berpenyiku yang susah'), templates, seed);
      expect(p.relation).toBe('complementary');
      expect(p.e1.a).toBeGreaterThan(0);
      const s = solvePair(p);
      expect(Number.isInteger(s.x) && s.x > 0).toBe(true);
      expect(s.angle1 + s.angle2).toBe(90);
    }
  });
});
