import { parseLinear, type Linear } from '../algebra/linear';
import { diagnoseX, type MisconceptionCode } from '../checker/misconception';
import { solvePair, type PairProblem } from '../problems/pair';
import { generateFromTemplate, type ProblemTemplate } from '../problems/generator';
import { partnerAngle, RELATION_LABEL, RELATION_TOTAL, type Relation } from '../geometry/relation';
import { makeRng } from '../random';

/** Memeriksa pekerjaan siswa & membuat soal untuk Tanya Busu. Deterministik, tanpa internet. */

export type WorkResult =
  | { kind: 'need-work' }
  | { kind: 'correct' }
  /** semua baris benar, tetapi x belum ditemukan */
  | { kind: 'so-far-ok' }
  /** menjawab besar sudut, padahal yang ditanya x */
  | { kind: 'angle-not-x' }
  | { kind: 'wrong-answer'; code: MisconceptionCode }
  /** baris pertama yang tidak lagi cocok dengan baris sebelumnya / gambar */
  | { kind: 'wrong-line'; line: number; text: string };

interface Line {
  text: string;
  x: number;
  isClaim: boolean;
}

/** "2x + 4x = 90, 6x = 90, x = 15" → daftar baris persamaan beserta nilai x-nya. */
function readLines(text: string): Line[] {
  const segs = text
    .toLowerCase()
    .replace(/[−–]/g, '-')
    .replace(/°|\bderajat\b/g, '')
    .replace(/(\d)\s+(?=x\s*=)/g, '$1, ')
    .split(/[\n;,?!]|→|=>|\b(?:jadi|maka|terus|lalu|kemudian|dan|hasilnya)\b/);
  const out: Line[] = [];
  for (const seg of segs) {
    const m = /([0-9x+\-\s()]*[0-9x)]\s*)=(\s*[0-9x+\-(][0-9x+\-\s()]*)/.exec(seg);
    // Kurung yang dikali/dikurangkan tidak bisa sekadar dibuang → jangan menebak.
    if (!m || /[\dx-]\s*\(/.test(m[0])) continue;
    let L: Linear;
    let R: Linear;
    try {
      L = parseLinear(m[1]!.replace(/[()]/g, ''));
      R = parseLinear(m[2]!.replace(/[()]/g, ''));
    } catch {
      continue;
    }
    if (L.a === R.a) continue; // tidak memuat x (atau x habis)
    out.push({
      text: m[0].replace(/\s+/g, ' ').trim(),
      x: (R.b - L.b) / (L.a - R.a),
      isClaim: L.a === 1 && L.b === 0 && R.a === 0,
    });
  }
  return out;
}

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** Bandingkan setiap baris; baris pertama yang nilai x-nya berubah adalah letak kesalahan. */
export function checkWork(text: string, problem: PairProblem | null): WorkResult {
  const lines = readLines(text);
  const sol = problem ? solvePair(problem) : null;

  if (problem && sol) {
    let claim: number | null = null;
    if (lines.length === 1 && lines[0]!.isClaim) claim = lines[0]!.x;
    else if (lines.length === 0) {
      const nums = text.match(/\d+/g) ?? [];
      if (nums.length === 1) claim = Number(nums[0]);
    }
    if (claim !== null) {
      if (same(claim, sol.x)) return { kind: 'correct' };
      if (same(claim, sol.angle1) || same(claim, sol.angle2)) return { kind: 'angle-not-x' };
      return { kind: 'wrong-answer', code: diagnoseX(problem.relation, problem.e1, problem.e2, claim) };
    }
  }
  if (lines.length === 0) {
    const pair = checkPair(text);
    if (pair) return pair;
  }
  // Tanpa soal dari Busu, minimal dua baris agar ada yang bisa dibandingkan.
  if (lines.length < (problem ? 1 : 2)) return { kind: 'need-work' };

  const truth = sol ? sol.x : lines[0]!.x;
  const bad = lines.findIndex((l) => !same(l.x, truth));
  if (bad >= 0) return { kind: 'wrong-line', line: bad + 1, text: lines[bad]!.text };
  return { kind: lines.at(-1)!.isClaim ? 'correct' : 'so-far-ok' };
}

function relationIn(text: string): Relation | null {
  if (/pelurus/i.test(text)) return 'supplementary';
  if (/penyiku/i.test(text)) return 'complementary';
  return /tolak belakang/i.test(text) ? 'vertical' : null;
}

/** "aku jawab penyiku dari 35 itu 65" → periksa pasangan sudutnya. */
function checkPair(text: string): WorkResult | null {
  const rel = relationIn(text);
  const nums = (text.match(/\d+/g) ?? []).map(Number).filter((n) => n !== 90 && n !== 180);
  if (!rel || nums.length !== 2) return null;
  const [a, b] = nums as [number, number];
  if (b === partnerAngle(rel, a)) return { kind: 'correct' };
  const otherTotal = RELATION_TOTAL[rel] === 180 ? 90 : 180;
  return { kind: 'wrong-answer', code: a + b === otherTotal ? 'M_SUP_AS_COMP' : 'M_ARITH' };
}

/** Pilih template sesuai permintaan ("soal penyiku yang susah"), lalu bangkitkan soal. `norm` = teks ternormalisasi. */
export function makeProblem(
  norm: string,
  templates: ProblemTemplate[],
  seed: number,
  excluded: (key: string) => boolean = () => false,
): PairProblem {
  const rel = relationIn(norm);
  const kind = /\b(mudah|gampang|angka)\b/.test(norm) ? 'numeric' : /\b(x|aljabar|susah|sulit|sukar)\b/.test(norm) ? 'algebra' : null;
  const fit = templates.filter((t) => (!rel || t.relation === rel) && (!kind || t.kind === kind));
  const pool = fit.length ? fit : templates;
  const t = pool[Math.floor(makeRng(seed)() * pool.length)]!;
  return generateFromTemplate(t, seed, excluded);
}

export function problemText(p: PairProblem): string {
  return `Dua sudut pada gambar ini ${RELATION_LABEL[p.relation].toLowerCase()}. Berapa nilai x?`;
}
