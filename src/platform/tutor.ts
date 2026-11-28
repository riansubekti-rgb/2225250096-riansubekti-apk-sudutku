/**
 * Klien tutor AI daring (OpenRouter lewat server /api/tutor). Selalu dengan feature detection & fallback:
 * tanpa internet / server belum diatur → aplikasi memakai petunjuk offline Busu.
 */
export interface TutorTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface TutorAsk {
  relation: string;
  step: number;
  stepTitle: string;
  task: string;
  attempt: string;
  attempted: boolean;
  question: string;
  history: TutorTurn[];
}

export type TutorResult = { ok: true; text: string } | { ok: false; reason: 'offline' | 'not_configured' | 'error' };

export function isOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

export async function askTutor(req: TutorAsk): Promise<TutorResult> {
  if (!isOnline() || typeof fetch === 'undefined') return { ok: false, reason: 'offline' };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25_000);
  try {
    const res = await fetch('/api/tutor', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(req),
      signal: ctrl.signal,
    });
    if (res.status === 503 || res.status === 404) return { ok: false, reason: 'not_configured' };
    if (!res.ok) return { ok: false, reason: 'error' };
    const j = (await res.json()) as { text?: unknown };
    return typeof j.text === 'string' && j.text ? { ok: true, text: j.text } : { ok: false, reason: 'error' };
  } catch {
    return { ok: false, reason: isOnline() ? 'error' : 'offline' };
  } finally {
    clearTimeout(timer);
  }
}
