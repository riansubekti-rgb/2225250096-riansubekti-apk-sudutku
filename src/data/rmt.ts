import { db } from './db';
import { useSession } from './session';
import type { Relation } from '../domain/geometry/relation';
import type { Rubric, StepSummaries } from '../domain/rmt/rubric';

/** Repository jejak kerja RMT — selalu terikat ke profil & sesi aktif. */
function active() {
  const { profile, sessionId } = useSession.getState();
  return profile && sessionId != null ? { profileId: profile.id, sessionId } : null;
}

export async function saveRmt(relation: Relation, step: number, taskId: string, response: unknown): Promise<void> {
  const a = active();
  if (!a) return;
  await db.rmt.add({ ...a, relation, step, taskId, response: JSON.stringify(response), ts: Date.now() });
}

/**
 * Ringkasan terakhir tiap langkah milik siswa aktif untuk satu hubungan,
 * dan apakah rubrik perlu disimpan (belum ada rubrik setelah ringkasan terakhir).
 */
export async function loadRmtState(relation: Relation): Promise<{ summaries: StepSummaries; needsRubric: boolean }> {
  const a = active();
  if (!a) return { summaries: {}, needsRubric: false };
  const rows = (await db.rmt.where('profileId').equals(a.profileId).toArray()).filter((r) => r.relation === relation).sort((x, y) => x.ts - y.ts);
  const out: Record<number, unknown> = {};
  let lastSummary = 0;
  let lastRubric = 0;
  for (const r of rows) {
    if (r.taskId === 'summary') {
      out[r.step] = JSON.parse(r.response);
      lastSummary = r.ts;
    }
    if (r.taskId === 'rubric') lastRubric = r.ts;
  }
  return { summaries: out as StepSummaries, needsRubric: out[7] !== undefined && lastRubric < lastSummary };
}

/** Status per hubungan: banyak langkah selesai (0–7) dan apakah rubrik sudah ada. */
export async function loadRmtStatus(): Promise<Record<Relation, { steps: number; evaluated: boolean }>> {
  const status = {
    supplementary: { steps: 0, evaluated: false },
    complementary: { steps: 0, evaluated: false },
    vertical: { steps: 0, evaluated: false },
  };
  const a = active();
  if (!a) return status;
  const rows = await db.rmt.where('profileId').equals(a.profileId).toArray();
  const seen = new Set<string>();
  for (const r of rows) {
    if (r.taskId === 'summary') seen.add(`${r.relation}:${r.step}`);
    if (r.taskId === 'rubric') status[r.relation].evaluated = true;
  }
  for (const k of seen) status[k.split(':')[0] as Relation].steps += 1;
  return status;
}

export async function saveRubric(relation: Relation, rubric: Rubric): Promise<void> {
  await saveRmt(relation, 8, 'rubric', rubric);
}

/** Mulai ulang langkah tertentu: data lama TETAP disimpan untuk penelitian, hanya ditandai. */
export async function restartRmt(relation: Relation, steps: number[]): Promise<void> {
  const a = active();
  if (!a) return;
  const rows = await db.rmt.where('profileId').equals(a.profileId).toArray();
  await db.transaction('rw', db.rmt, async () => {
    for (const r of rows) if (r.relation === relation && r.taskId === 'summary' && steps.includes(r.step)) await db.rmt.update(r.id, { taskId: 'summary-old' });
  });
}
