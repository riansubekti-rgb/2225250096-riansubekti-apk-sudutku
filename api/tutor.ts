/**
 * POST /api/tutor — penghubung aman antara aplikasi dan Grok (xAI).
 * API key HANYA ada di environment variable server (XAI_API_KEY), tidak pernah dikirim ke peramban.
 * Teks pertanyaan siswa tidak disimpan di server ini.
 */
import { buildMessages, extractText, parseRequest } from './_core';

export const config = { runtime: 'edge' };

const env = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const XAI_URL = 'https://api.x.ai/v1/chat/completions';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'method' });

  // Hanya halaman SudutKu sendiri yang boleh memakai kunci ini.
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return json(403, { error: 'origin' });

  const key = env.XAI_API_KEY;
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

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20_000);
  try {
    const res = await fetch(XAI_URL, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: env.XAI_MODEL || 'grok-4',
        messages: buildMessages(req),
        temperature: 0.4,
        max_tokens: 300,
      }),
    });
    if (!res.ok) return json(502, { error: 'upstream', status: res.status });
    const text = extractText(await res.json());
    if (!text) return json(502, { error: 'empty' });
    return json(200, { text });
  } catch {
    return json(504, { error: 'timeout' });
  } finally {
    clearTimeout(timer);
  }
}
