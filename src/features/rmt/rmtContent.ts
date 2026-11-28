import raw from '../../../content/rmt/rmt.json';
import { RmtContentSchema, type RmtRelationContent } from '../../data/schemas';
import type { Relation } from '../../domain/geometry/relation';
import { fillTemplate } from '../../domain/rmt/rubric';

export const rmt = RmtContentSchema.parse(raw);

export const relContent = (r: Relation): RmtRelationContent => rmt.relations[r];

/** Metadata langkah 1–6; langkah 7 (refleksi) & 8 (evaluasi) berada di luar enam langkah RMT. */
export function stepMeta(step: number) {
  return rmt.steps.find((s) => s.step === step);
}

export function hintsFor(r: Relation, step: number): string[] {
  const rc = relContent(r);
  const vars = { cue: rc.cue, rule: rc.rule, pattern: rc.pattern };
  return (rmt.hints[String(step)] ?? []).map((h) => fillTemplate(h, vars));
}

export const STEP_LABELS: Record<number, string> = {
  7: 'Refleksi',
  8: 'Evaluasi',
};
