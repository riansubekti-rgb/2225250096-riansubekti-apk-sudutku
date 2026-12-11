import { angleAtProgress, sceneFigure, sceneLines, sceneMs, sceneProgress, type Scene } from './timeline';

const s: Scene = { say: 'satu dua tiga', from: 40, to: 140, labels: ['{a}°', '{b}°'], lines: ['{a}° + {b}° = 180°', 'dua'] };

describe('linimasa video', () => {
  it('lama adegan mengikuti panjang narasi', () => expect(sceneMs('a b c d')).toBeGreaterThan(sceneMs('a b')));
  it('progres dibatasi 0–1', () => {
    expect(sceneProgress(-5, 100)).toBe(0);
    expect(sceneProgress(500, 100)).toBe(1);
  });
  it('sudut bergerak dari awal ke akhir', () => {
    expect(angleAtProgress(s, 0)).toBe(40);
    expect(angleAtProgress(s, 0.375)).toBe(90);
    expect(angleAtProgress(s, 1)).toBe(140);
  });
  it('label & rumus selalu cocok dengan gambar', () => {
    for (let p = 0; p <= 1; p += 0.05) {
      const f = sceneFigure('supplementary', s, p);
      expect(f.labels).toEqual([`${f.a}°`, `${180 - f.a}°`]);
      expect(sceneLines('supplementary', s, p)[0]).toBe(`${f.a}° + ${180 - f.a}° = 180°`);
    }
    expect(sceneFigure('vertical', s, 1).labels).toEqual(['140°', '140°', '', '']);
  });
  it('baris rumus muncul bertahap', () => {
    expect(sceneLines('supplementary', s, 0)).toHaveLength(1);
    expect(sceneLines('supplementary', s, 1)).toHaveLength(2);
  });
});
