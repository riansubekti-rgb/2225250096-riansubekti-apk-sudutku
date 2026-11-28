/**
 * POST /api/tutor — penghubung aman antara aplikasi dan Busu AI (Groq, paket gratis; D24 revisi v0.7.1).
 * API key HANYA ada di environment variable server (GROQ_API_KEY), tidak pernah dikirim ke peramban.
 * Teks pertanyaan siswa tidak disimpan di server ini.
 */
import { buildMessages, extractText, parseRequest } from './_core';

export const config = { runtime: 'edge' };

const env = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
/** Model dicoba berurutan: bila satu model sudah dipensiunkan Groq, Busu tetap bisa menjawab. */
const MODELS = [env.GROQ_MODEL, 'llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant'].filter((m): m is string => !!m);

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'method' });

  // Hanya halaman SudutKu sendiri yang boleh memakai kunci ini.
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return json(403, { error: 'origin' });

  const key = env.GROQ_API_KEY;
  if (!key) return json(503, { error: 'not_configured' });

  const raw = await request.text();
  if (raw.length > 8000) return json(413, { error: 'too_large' });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: 'json' });
  }
  const req = parseRequest(body);
  if (!req) return json(400, { error: 'invalid' });
  const messages = buildMessages(req);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20_000);
  try {
    let status = 0;
    for (const model of MODELS) {
      const reasoning = model.startsWith('openai/gpt-oss');
      const res = await fetch(GROQ_URL, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.4,
          max_tokens: reasoning ? 800 : 300,
          ...(reasoning ? { reasoning_effort: 'low' } : {}),
        }),
      });
      status = res.status;
      // 429 = batas gratis per menit tercapai → aplikasi kembali ke jawaban offline.
      if (res.status === 429) return json(429, { error: 'rate_limited' });
      if (!res.ok) continue; // model tidak tersedia → coba model berikutnya
      const text = extractText(await res.json());
      if (text) return json(200, { text });
    }
    return json(502, { error: 'upstream', status });
  } catch {
    return json(504, { error: 'timeout' });
  } finally {
    clearTimeout(timer);
  }
}
