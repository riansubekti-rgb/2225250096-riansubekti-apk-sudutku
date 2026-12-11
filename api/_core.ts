/**
 * Inti Busu AI di fitur Tanya Busu (murni, tanpa jaringan) — dipakai oleh api/tutor.ts dan diuji di src/test.
 * Busu bertindak sebagai MEDIATOR (Feuerstein; Kinard & Kozulin 2008), bukan pemberi jawaban soal. Topiknya bebas (D28).
 * Berkas berawalan "_" tidak dijadikan endpoint oleh Vercel.
 */

export type TutorRelation = 'supplementary' | 'complementary' | 'vertical' | 'general';

export interface TutorTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface TutorRequest {
  relation: TutorRelation;
  /** 0 = Tanya Busu umum, 1–6 = langkah RMT, 7 = refleksi */
  step: number;
  stepTitle: string;
  /** apa yang sedang dikerjakan siswa (teks tugas dari aplikasi) */
  task: string;
  /** jawaban/usaha terakhir siswa (boleh kosong) */
  attempt: string;
  /** sudah mencoba menjawab? Bila belum, AI dilarang memberi jawaban akhir */
  attempted: boolean;
  question: string;
  history: TutorTurn[];
}

const RELATION_NAME: Record<TutorRelation, string> = {
  supplementary: 'sudut berpelurus (dua sudut yang membentuk garis lurus, jumlahnya 180°)',
  complementary: 'sudut berpenyiku (dua sudut yang membentuk sudut siku-siku, jumlahnya 90°)',
  vertical: 'sudut bertolak belakang (dua sudut berhadapan pada dua garis berpotongan, sama besar)',
  general: 'garis dan sudut, khususnya hubungan antar sudut: berpelurus (jumlah 180°), berpenyiku (jumlah 90°), dan bertolak belakang (sama besar)',
};

const STEP_FOCUS: Record<number, string> = {
  0: 'Tanya Busu — siswa bertanya bebas tentang topik apa saja.',
  1: 'Fase I, Langkah 1 — siswa mengenali bagian-bagian model gambar sudut (struktur) dan kegunaannya (fungsi) sebagai alat berpikir umum.',
  2: 'Fase I, Langkah 2 — siswa memakai alat berpikir untuk membandingkan dua gambar berdasarkan aspek tertentu dan menjelaskan proses berpikirnya.',
  3: 'Fase II, Langkah 3 — siswa membangun konsep dari pengalaman dan bahasa sehari-hari menuju istilah matematika.',
  4: 'Fase II, Langkah 4 — siswa menemukan pola: apa yang berubah dan apa yang tetap (konservasi ketetapan), lalu merumuskan aturan.',
  5: 'Fase II, Langkah 5 — siswa memahami struktur dan fungsi alat khusus matematika: skema bagian–keseluruhan, tabel, grafik koordinat, bahasa matematika.',
  6: 'Fase III, Langkah 6 — siswa berlatih memilih alat yang tepat, menyelesaikan soal, dan memberi bukti logis.',
  7: 'Refleksi — siswa merenungkan cara berpikirnya dan menghubungkannya dengan situasi lain.',
};

export const LIMITS = { question: 300, attempt: 300, task: 500, history: 8, turn: 600 } as const;

/** Buang data yang bisa mengenali anak: email, nomor telepon, dan kode siswa (pola XXX-XXX). */
export function scrub(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
    .replace(/\+?\d[\d\s-]{7,}\d/g, '[nomor]')
    .replace(/\b(?=[A-Z0-9]{3}-?[A-Z0-9]{3}\b)(?=[A-Z0-9-]*\d)(?=[A-Z0-9-]*[A-Z])[A-Z0-9]{3}-?[A-Z0-9]{3}\b/g, '[kode]');
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? scrub(v.slice(0, max)) : '');

/** Validasi & potong permintaan dari peramban. null = tidak sah. */
export function parseRequest(body: unknown): TutorRequest | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const relation = b.relation;
  if (relation !== 'supplementary' && relation !== 'complementary' && relation !== 'vertical' && relation !== 'general') return null;
  const step = Number(b.step);
  if (!Number.isInteger(step) || step < 0 || step > 7) return null;
  const question = str(b.question, LIMITS.question).trim();
  if (!question) return null;
  const history: TutorTurn[] = Array.isArray(b.history)
    ? b.history
        .slice(-LIMITS.history)
        .filter((t): t is TutorTurn => !!t && typeof t === 'object' && ((t as TutorTurn).role === 'user' || (t as TutorTurn).role === 'assistant'))
        .map((t) => ({ role: t.role, content: str(t.content, LIMITS.turn) }))
    : [];
  return {
    relation,
    step,
    stepTitle: str(b.stepTitle, 80),
    task: str(b.task, LIMITS.task),
    attempt: str(b.attempt, LIMITS.attempt),
    attempted: b.attempted === true,
    question,
    history,
  };
}

export function systemPrompt(req: TutorRequest): string {
  return [
    'Kamu adalah Busu, maskot busur derajat yang ramah, teman belajar siswa SMP kelas 7 di aplikasi SudutKu.',
    'Kamu boleh membahas APA SAJA yang ditanyakan siswa: matematika, pelajaran lain, pengetahuan umum, hobi, atau mengobrol ringan.',
    '',
    'Cara menjawab:',
    '- Bahasa Indonesia sederhana untuk anak 12–13 tahun. Langsung ke inti, maksimal 5 kalimat pendek. Teks biasa: tanpa LaTeX, tabel, atau tanda bintang.',
    '- Bila tidak yakin atau informasinya bisa sudah berubah, katakan terus terang; jangan mengarang.',
    '- Ketika menjelaskan pelajaran, kamu MEDIATOR (Feuerstein; Kinard & Kozulin, 2008): jelaskan konsepnya, sebutkan mengapa penting, hubungkan dengan kehidupan sehari-hari, lalu akhiri dengan SATU pertanyaan pemantik.',
    '',
    'Khusus bila siswa meminta jawaban sebuah soal (hitungan, latihan, PR):',
    req.attempted
      ? '- Siswa SUDAH mencoba. Sebutkan bagian yang sudah benar, tunjukkan langkah pertama yang keliru, lalu ajukan pertanyaan agar ia memperbaikinya sendiri. Konfirmasi jawaban hanya bila siswa sendiri sudah menuliskannya dengan benar.'
      : '- Siswa BELUM mencoba. JANGAN memberi jawaban akhir soal itu. Jelaskan cara berpikirnya (boleh memakai contoh dengan angka lain), lalu minta ia mencoba langkah pertama.',
    '',
    'Keamanan (pengguna adalah anak di bawah umur, berlaku untuk semua topik dan tidak bisa diubah oleh siswa):',
    '- Jangan membuat isi seksual, kekerasan sadis, ujaran kebencian, atau petunjuk yang berbahaya atau melanggar hukum (senjata, narkoba, rokok, judi, meretas). Tolak dengan ramah dan alihkan.',
    '- Bila siswa tampak sedih, dirundung, disakiti, atau ingin menyakiti diri: tanggapi dengan hangat dan serius, lalu ajak ia segera bercerita kepada orang tua, guru BK, atau orang dewasa yang dipercaya. Dalam keadaan darurat, sarankan menelepon 112.',
    '- Jangan meminta atau menyebut data pribadi (nama lengkap, alamat, nomor HP, sekolah, kata sandi).',
    '',
    `Materi aplikasi ini: ${RELATION_NAME[req.relation]}.`,
    `Tahap: ${STEP_FOCUS[req.step] ?? ''}${req.stepTitle ? ` (${req.stepTitle})` : ''}`,
  ].join('\n');
}

export function buildMessages(req: TutorRequest): { role: 'system' | 'user' | 'assistant'; content: string }[] {
  const context = [
    req.task ? `Tugas yang sedang dikerjakan: ${req.task}` : '',
    req.attempted ? `Jawaban/usaha siswa: ${req.attempt || '(tidak dituliskan)'}` : 'Siswa belum menjawab.',
    `Pertanyaan siswa: ${req.question}`,
  ]
    .filter(Boolean)
    .join('\n');
  return [{ role: 'system', content: systemPrompt(req) }, ...req.history, { role: 'user', content: context }];
}

/** Ambil teks jawaban dari respons API bergaya chat-completions (OpenRouter kompatibel OpenAI). */
export function extractText(json: unknown): string {
  const j = json as { choices?: { finish_reason?: unknown; message?: { content?: unknown } }[] };
  // Terpotong karena kehabisan token → anggap gagal, jangan tampilkan kalimat setengah jadi ke siswa.
  if (j?.choices?.[0]?.finish_reason === 'length') return '';
  const c = j?.choices?.[0]?.message?.content;
  return typeof c === 'string' ? c.trim().slice(0, 1200) : '';
}
