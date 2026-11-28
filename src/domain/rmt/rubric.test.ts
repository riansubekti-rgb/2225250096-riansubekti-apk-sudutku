import { computeRubric, fillTemplate, fractionScore, textScore } from './rubric';

describe('rubrik RMT', () => {
  it('proporsi → skor 0–3', () => {
    expect(fractionScore(5, 5)).toBe(3);
    expect(fractionScore(3, 5)).toBe(2);
    expect(fractionScore(1, 3)).toBe(1);
    expect(fractionScore(0, 3)).toBe(0);
    expect(fractionScore(1, 0)).toBe(0);
  });

  it('kualitas penjelasan', () => {
    expect(textScore('')).toBe(0);
    expect(textScore('180')).toBe(1);
    expect(textScore('dua sudut di garis tadi')).toBe(2);
    expect(textScore('jumlah kedua sudut selalu 180', ['180'])).toBe(3);
    expect(textScore('aku pakai skema karena ada keseluruhan')).toBe(3);
  });

  it('siswa yang lengkap & benar mendapat skor penuh', () => {
    const r = computeRubric(
      {
        1: { correct: 5, total: 5, functionCorrect: true },
        2: { correct: 5, total: 5, cfCorrect: true, explain: 'aku lihat ada garis lurus karena sudutnya di satu garis' },
        3: { meaning: 'tidak bengkok', example: 'penggaris', paraphrase: 'dua sudut di garis lurus jumlahnya 180' },
        4: { rows: 4, changeCorrect: true, constantCorrect: true, ruleCorrect: true },
        5: { correct: 4, total: 4 },
        6: { correct: 3, total: 3, toolFit: 3, reasonCorrect: 3 },
        7: { hardest: 1, why: 'karena ada x di dua sudut', cf: 'compare', transfer: 'di rambu jalan karena ada garis berpotongan' },
      },
      ['lurus', '180'],
    );
    expect(Object.values(r).every((v) => v === 3)).toBe(true);
  });

  it('langkah yang belum dikerjakan bernilai 0', () => {
    expect(Object.values(computeRubric({}, [])).every((v) => v === 0)).toBe(true);
  });

  it('templat petunjuk', () => {
    expect(fillTemplate('Cari {cue}. {x}', { cue: 'garis lurus' })).toBe('Cari garis lurus. {x}');
  });
});
