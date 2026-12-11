import { missionStars, rankOf, RANKS } from './stars';

describe('bintang & pangkat misi', () => {
  it('minimal 1, maksimal 3 bintang', () => {
    expect(missionStars({ modelFirstTry: false, flawless: false })).toBe(1);
    expect(missionStars({ modelFirstTry: true, flawless: false })).toBe(2);
    expect(missionStars({ modelFirstTry: true, flawless: true })).toBe(3);
  });
  it('pangkat naik sesuai jumlah bintang', () => {
    expect(rankOf(0).current.title).toBe('Penjelajah Baru');
    expect(rankOf(6).current.title).toBe('Pemburu Sudut');
    expect(rankOf(35).next?.title).toBe('Legenda Sudut');
    expect(rankOf(36).next).toBeNull();
    expect([...RANKS].sort((a, b) => a.min - b.min)).toEqual(RANKS);
  });
});
