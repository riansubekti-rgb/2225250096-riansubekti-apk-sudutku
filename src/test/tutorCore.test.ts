import { buildMessages, extractText, parseRequest, scrub, systemPrompt } from '../../api/_core';

const base = { relation: 'supplementary', step: 6, stepTitle: 'Latihan', task: '55° dan b', attempt: '', attempted: false, question: 'bagaimana caranya?' };

describe('inti tutor AI (OpenRouter)', () => {
  it('menolak permintaan yang tidak sah', () => {
    expect(parseRequest(null)).toBeNull();
    expect(parseRequest({ ...base, relation: 'parallel' })).toBeNull();
    expect(parseRequest({ ...base, step: 9 })).toBeNull();
    expect(parseRequest({ ...base, relation: 'general', step: 0 })).not.toBeNull();
    expect(parseRequest({ ...base, question: '   ' })).toBeNull();
  });

  it('memotong teks panjang & membatasi riwayat', () => {
    const r = parseRequest({ ...base, question: 'a'.repeat(1000), history: Array.from({ length: 20 }, () => ({ role: 'user', content: 'hai' })) })!;
    expect(r.question.length).toBe(300);
    expect(r.history.length).toBe(8);
  });

  it('membuang data pribadi', () => {
    expect(scrub('kodeku A7C-WAQ ya')).toBe('kodeku [kode] ya');
    expect(scrub('hp 0812 3456 7890')).toBe('hp [nomor]');
    expect(scrub('mail aku@contoh.com')).toBe('mail [email]');
    expect(scrub('sudut 180 dan 90')).toBe('sudut 180 dan 90');
  });

  it('belum mencoba → AI dilarang memberi jawaban akhir', () => {
    const p = systemPrompt(parseRequest(base)!);
    expect(p).toContain('JANGAN memberi jawaban akhir');
    expect(p).toContain('MEDIATOR');
    const p2 = systemPrompt(parseRequest({ ...base, attempted: true, attempt: '125' })!);
    expect(p2).toContain('SUDAH mencoba');
  });

  it('topik bebas, tetapi aturan keamanan anak selalu ada (D28)', () => {
    for (const attempted of [true, false]) {
      const p = systemPrompt(parseRequest({ ...base, relation: 'general', step: 0, attempted })!);
      expect(p).toContain('membahas APA SAJA');
      expect(p).toContain('anak di bawah umur');
      expect(p).toContain('guru BK');
      expect(p).toContain('data pribadi');
    }
  });

  it('pesan berisi sistem + riwayat + konteks', () => {
    const m = buildMessages(parseRequest({ ...base, history: [{ role: 'assistant', content: 'Halo' }] })!);
    expect(m[0]!.role).toBe('system');
    expect(m[1]!.content).toBe('Halo');
    expect(m.at(-1)!.content).toContain('Pertanyaan siswa: bagaimana caranya?');
  });

  it('membaca respons chat-completions', () => {
    expect(extractText({ choices: [{ message: { content: ' Hai! ' } }] })).toBe('Hai!');
    expect(extractText({ choices: [{ finish_reason: 'length', message: { content: 'Kalimat terpo' } }] })).toBe('');
    expect(extractText({})).toBe('');
  });
});
