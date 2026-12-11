/**
 * POST /api/tutor — penghubung aman antara aplikasi dan Busu AI lewat OpenRouter (model gratis; D24 revisi v0.7.2).
 * API key HANYA ada di environment variable server (OPENROUTER_API_KEY), tidak pernah dikirim ke peramban.
 * Teks pertanyaan siswa tidak disimpan di server ini.
 */
import { buildMessages, extractText, parseRequest } from './_core';

export const config = { runtime: 'edge' };

const env = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
/** Bawaan: router model gratis OpenRouter (memilih model gratis yang sedang tersedia). */
const MODEL = env.OPENROUTER_MODEL || 'openrouter/free';
/**
 * Pengguna adalah anak: hanya kirim ke penyedia yang TIDAK menyimpan/melatih dengan data (data_collection: deny).
 * Peneliti bisa melonggarkannya dengan OPENROUTER_DATA_COLLECTION=allow bila tidak ada model gratis yang memenuhi.
 */
const DATA_COLLECTION = env.OPENROUTER_DATA_COLLECTION === 'allow' ? 'allow' : 'deny';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'method' });

  // Hanya halaman SudutKu sendiri yang boleh memakai kunci ini.
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return json(403, { error: 'origin' });

  const key = env.OPENROUTER_API_KEY;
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

  const payload = JSON.stringify({
    model: MODEL,
    messages: buildMessages(req),
    temperature: 0.4,
    // Model gratis bisa berupa model "berpikir"; sediakan ruang token & sembunyikan proses berpikirnya.
    max_tokens: 2000,
    reasoning: { effort: 'low', exclude: true },
    provider: { data_collection: DATA_COLLECTION },
  });

  // Router gratis memilih model acak; bila yang terpilih lambat/kosong, coba sekali lagi (total < 25 detik).
  let failure = json(504, { error: 'timeout' });
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 11_500);
    try {
      const res = await fetch(OPENROUTER_URL, {
        method: 'POST',
        signal: ctrl.signal,
        headers: {
          authorization: `Bearer ${key}`,
          'content-type': 'application/json',
          'X-Title': 'SudutKu',
          ...(origin ? { 'HTTP-Referer': origin } : {}),
        },
        body: payload,
      });
      // 429 = batas gratis tercapai → aplikasi kembali ke jawaban offline.
      if (res.status === 429) return json(429, { error: 'rate_limited' });
      if (!res.ok) return json(502, { error: 'upstream', status: res.status });
      const text = extractText(await res.json());
      if (text) return json(200, { text });
      failure = json(502, { error: 'empty' });
    } catch {
      failure = json(504, { error: 'timeout' });
    } finally {
      clearTimeout(timer);
    }
  }
  return failure;
}
