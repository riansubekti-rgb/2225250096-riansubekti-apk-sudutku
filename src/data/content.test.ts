import pre from '../../content/instruments/literacy-pretest.json';
import post from '../../content/instruments/literacy-posttest.json';
import concepts from '../../content/concepts/concepts.json';
import worked from '../../content/worked-examples/worked.json';
import lessonsRaw from '../../content/video/lessons.json';
import templates from '../../content/problems/templates.json';
import warmup from '../../content/warmup/warmup.json';
import missions from '../../content/literacy/missions.json';
import paas from '../../content/instruments/paas.json';
import access from '../../content/instruments/access-codes.json';
import tanya from '../../content/mascot/tanya.json';
import busu from '../../content/mascot/busu.json';
import rmtRaw from '../../content/rmt/rmt.json';
import { RmtContentSchema, AccessCodesSchema, BusuContentSchema, TanyaSchema, LessonsSchema, ConceptsSchema, LiteracyTestSchema, MissionsSchema, PaasSchema, TemplatesSchema, WarmupSchema, WorkedSchema } from './schemas';
import { generateFromTemplate, pairKey } from '../domain/problems/generator';
import { isTestItem, testKeyCount } from './exclusions';
import { parseLinear, solveRelation } from '../domain/algebra/linear';
import { isValidAngle, RELATIONS } from '../domain/geometry/relation';

describe('pemanasan & misi', () => {
  it('pemanasan lolos skema; kartu remedial ada', () => {
    const w = WarmupSchema.parse(warmup);
    for (const c of w.checks) if (c.remedial) expect(w.cards.some((k) => k.id === c.remedial)).toBe(true);
  });

  const ms = MissionsSchema.parse(missions).missions;
  it.each(ms.map((m) => [m.id, m] as const))('misi %s: angka sah & bukan butir tes', (_, m) => {
    const e1 = parseLinear(m.e1);
    const e2 = parseLinear(m.e2);
    const s = solveRelation(m.relation, e1, e2);
    expect(Number.isInteger(s.x) && s.x > 0).toBe(true);
    for (const v of [s.angle1, s.angle2]) expect(Number.isInteger(v) && isValidAngle(m.relation, v)).toBe(true);
    expect(isTestItem(pairKey(m.relation, e1, e2))).toBe(false);
    expect(m.interpret.answer).toBeLessThan(m.interpret.options.length);
  });

  it('konteks misi berbeda dari konteks butir tes', () => {
    const testWords = ['gunting', 'laptop', 'palang', 'jalan merdeka', 'kertas'];
    for (const m of ms) for (const w of testWords) expect(`${m.context} ${m.story.hook} ${m.story.place}`.toLowerCase()).not.toContain(w);
  });
});

describe('template latihan', () => {
  it('lolos skema & daftar butir tes yang dikecualikan terisi', () => {
    expect(TemplatesSchema.parse(templates).templates.length).toBeGreaterThanOrEqual(6);
    expect(testKeyCount).toBeGreaterThanOrEqual(10);
  });
  it('generator tidak pernah menghasilkan butir tes (300 seed per template)', () => {
    for (const t of TemplatesSchema.parse(templates).templates)
      for (let seed = 1; seed <= 300; seed++) {
        const p = generateFromTemplate(t, seed, isTestItem);
        expect(isTestItem(pairKey(p.relation, p.e1, p.e2))).toBe(false);
      }
  });
  it('skala Paas lolos skema', () => expect(PaasSchema.parse(paas).max).toBe(9));
  it('Busu & Tanya Busu lolos skema; id unik; perkenalan menyebut pembuat', () => {
    const t = TanyaSchema.parse(tanya);
    const ids = t.entries.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(BusuContentSchema.parse(busu).intro.map((l) => l.text).join(' ')).toContain('Rian Subekti');
  });
  it('contoh di video benar (solveRelation) & bukan butir tes', () => {
    for (const l of LessonsSchema.parse(lessonsRaw).lessons) {
      const [e1, e2] = [parseLinear(l.example.e1), parseLinear(l.example.e2)];
      expect(solveRelation(l.relation, e1, e2).x).toBe(l.example.x);
      expect(isTestItem(pairKey(l.relation, e1, e2))).toBe(false);
      const max = l.relation === 'complementary' ? 90 : 180;
      for (const s of l.scenes) expect(Math.max(s.from, s.to)).toBeLessThan(max);
    }
  });
  it('kode dari guru unik & lolos skema', () => {
    const c = AccessCodesSchema.parse(access).codes.map((x) => x.code);
    expect(new Set(c).size).toBe(c.length);
  });
});

describe('contoh bertahap (agents.md §7)', () => {
  const w = WorkedSchema.parse(worked);
  const pairs = w.examples.flatMap((ex) => [
    { id: ex.id, relation: ex.relation, e1: ex.e1, e2: ex.e2 },
    { id: `${ex.id}/kembar`, relation: ex.relation, ...ex.twin },
  ]);

  it.each(pairs.map((p) => [p.id, p] as const))('%s: x & sudut bilangan bulat positif yang sah', (_, p) => {
    const s = solveRelation(p.relation, parseLinear(p.e1), parseLinear(p.e2));
    expect(Number.isInteger(s.x) && s.x > 0).toBe(true);
    for (const ang of [s.angle1, s.angle2]) {
      expect(Number.isInteger(ang)).toBe(true);
      expect(isValidAngle(p.relation, ang)).toBe(true);
    }
  });

  it('tidak ada pasangan ekspresi yang sama dengan butir pretest/posttest (mencegah bocor)', () => {
    const testStems = [...pre.items, ...post.items].map((i) => i.stem.replace(/\s+/g, ''));
    for (const p of pairs) {
      if (/^\d+$/.test(p.e1)) continue; // soal angka diperiksa terpisah
      const a = p.e1.replace(/-/g, '−');
      const b = p.e2.replace(/-/g, '−');
      const leak = testStems.some((s) => s.includes(`(${a})`) && s.includes(`(${b})`));
      expect(leak, `${p.id} sama dengan butir tes`).toBe(false);
    }
  });
});

describe('konten Kenali Hubungan', () => {
  it('lolos skema (termasuk batas kata kalimat inti)', () => {
    const c = ConceptsSchema.parse(concepts);
    expect(c.cards.filter((k) => k.kind === 'concept')).toHaveLength(3);
    expect(c.cards.filter((k) => k.kind === 'quiz').length).toBeGreaterThanOrEqual(6);
  });
  it('kuis memuat ketiga hubungan', () => {
    const c = ConceptsSchema.parse(concepts);
    const answers = new Set(c.cards.flatMap((k) => (k.kind === 'quiz' ? [k.answer] : [])));
    expect(answers.size).toBe(3);
  });
});
import { partnerAngle } from '../domain/geometry/relation';

const pretest = LiteracyTestSchema.parse(pre);
const posttest = LiteracyTestSchema.parse(post);

describe('instrumen literasi (D10)', () => {
  it('lolos skema', () => {
    expect(pretest.items).toHaveLength(10);
    expect(posttest.items).toHaveLength(10);
  });

  it('pretest & posttest paralel: indikator dan kesulitan sama per nomor', () => {
    pretest.items.forEach((p, i) => {
      const q = posttest.items[i]!;
      expect(p.parallelOf).toBe(q.id);
      expect(q.parallelOf).toBe(p.id);
      expect(q.indicator).toEqual(p.indicator);
      expect(q.difficulty).toBe(p.difficulty);
    });
  });

  it('sebaran proses PISA: merumuskan 3, menerapkan 4, menafsirkan 3', () => {
    for (const t of [pretest, posttest]) {
      const count = (p: string) => t.items.filter((i) => i.indicator.pisaProcess === p).length;
      expect([count('formulate'), count('employ'), count('interpret')]).toEqual([3, 4, 3]);
    }
  });

  it('opsi tidak ada yang kembar dan kunci ada di daftar opsi', () => {
    for (const item of [...pretest.items, ...posttest.items]) {
      const texts = item.options.map((o) => o.text);
      expect(new Set(texts).size).toBe(4);
      expect(item.options.some((o) => o.id === item.answer)).toBe(true);
    }
  });

  it('kunci butir numerik sesuai partnerAngle', () => {
    for (const item of [...pretest.items, ...posttest.items]) {
      const fig = item.figure;
      const key = item.options.find((o) => o.id === item.answer)!.text;
      if (!fig || !/^\d+°$/.test(key) || !fig.labels.includes('?')) continue;
      expect(key).toBe(`${partnerAngle(fig.type, fig.a)}°`);
    }
  });
});

describe('konten RMT (Kinard & Kozulin, 2008)', () => {
  const r = RmtContentSchema.parse(rmtRaw);

  it('6 langkah dalam 3 fase sesuai buku (I: 1–2, II: 3–5, III: 6)', () => {
    expect(r.steps.map((s) => s.phase)).toEqual(['I', 'I', 'II', 'II', 'II', 'III']);
    expect(r.intro.phases.map((p) => p.steps)).toEqual([[1, 2], [3, 4, 5], [6]]);
    for (const k of ['1', '2', '3', '4', '5', '6', '7']) expect(r.hints[k]).toHaveLength(3);
  });

  it.each(RELATIONS.map((rel) => [rel] as const))('%s: indeks jawaban sah & alat konsisten', (rel) => {
    const c = r.relations[rel];
    expect(c.step1.attributes.some((a) => a.correct)).toBe(true);
    expect(c.step1.functionAnswer).toBeLessThan(c.step1.functionOptions.length);
    expect(c.step4.changeAnswer).toBeLessThan(c.step4.changeOptions.length);
    expect(c.step4.constantAnswer).toBeLessThan(c.step4.constantOptions.length);
    if (rel === 'vertical') expect(c.step4.ruleAnswer).toBeLessThan(c.step4.ruleOptions!.length);
    else expect(c.step4.total).toBe(rel === 'supplementary' ? 180 : 90);
    expect(c.step5.schema.whole - c.step5.schema.known).toBe(c.step5.schema.answer);
    const last = c.step5.table.rows.at(-1)!;
    expect(last[1]).toBeNull();
    expect(partnerAngle(rel, last[0])).toBe(c.step5.table.answer);
    for (const [x, y] of c.step5.table.rows) if (y !== null) expect(partnerAngle(rel, x)).toBe(y);
    expect(c.step5.graph.total === null ? c.step5.graph.x : c.step5.graph.total - c.step5.graph.x).toBe(c.step5.graph.answer);
    expect(c.step5.language.answer).toBeLessThan(c.step5.language.options.length);
    expect(c.step6.reasonAnswer).toBeLessThan(c.step6.reasons.length);
  });

  it.each(RELATIONS.flatMap((rel) => r.relations[rel].step6.items.map((it) => [it.id, rel, it] as const)))(
    'latihan %s: diverifikasi solveRelation, bilangan bulat positif, bukan butir tes',
    (_, rel, it) => {
      const e1 = parseLinear(it.e1);
      const e2 = parseLinear(it.e2);
      const s = solveRelation(rel, e1, e2);
      expect(Number.isInteger(s.x) && s.x > 0).toBe(true);
      for (const v of [s.angle1, s.angle2]) expect(Number.isInteger(v) && isValidAngle(rel, v)).toBe(true);
      expect(isTestItem(pairKey(rel, e1, e2))).toBe(false);
    },
  );
});
