import { useRef, useState, type FormEvent } from 'react';
import { codeLetter, normalizeName } from '../../domain/profile/identity';
import { formatCode, makeStudentCode } from '../../domain/profile/studentCode';
import { makeRng } from '../../domain/random';
import { createProfile, findProfile } from '../../data/profiles';
import { copyText } from '../../platform/clipboard';
import { MascotBubble } from '../../components/mascot/MascotBubble';
import type { Profile } from '../../data/db';

/** Kode acak yang belum dipakai profil lain di HP ini. */
async function freshCode(cls: string): Promise<string> {
  for (;;) {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
    const c = makeStudentCode(codeLetter(cls), makeRng(seed));
    if (!(await findProfile(c))) return c;
  }
}

/**
 * Siswa baru mengisi nama & kelas (bebas), lalu mendapat kode acak. Wajib menyatakan sudah mencatat kodenya
 * agar tidak membuat kode baru di pertemuan berikutnya (data pretest–posttest harus satu kode).
 * Bila `code` diisi (kode dari HP lain), kode itu yang dipakai.
 */
export function NewStudent({ code, onCancel, onDone }: { code?: string; onCancel: () => void; onDone: (p: Profile) => void }) {
  const [name, setName] = useState('');
  const [cls, setCls] = useState('');
  const [made, setMade] = useState('');
  const [noted, setNoted] = useState(false);
  const [copied, setCopied] = useState(false);
  const busy = useRef(false);

  const enter = async (c: string) => {
    if (busy.current) return;
    busy.current = true;
    onDone(await createProfile(c, name, cls, { selfCreated: !code }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (code) await enter(code);
    else setMade(await freshCode(cls));
  };

  if (made) {
    const pretty = formatCode(made);
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4">
        <MascotBubble mood="proud" size={72}>
          {`Yeay, ini kode siswamu, ${normalizeName(name)}! Tulis di buku, ya. Kode ini dipakai setiap kali kamu masuk.`}
        </MascotBubble>
        <div className="card flex flex-col items-center gap-3 text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-ink-muted">Kode siswamu</p>
          <p data-testid="kode-baru" className="rounded-card border-4 border-dashed border-accent px-6 py-3 text-4xl font-bold tracking-[0.2em]">
            {pretty}
          </p>
          <button type="button" className="btn-secondary" onClick={() => void copyText(pretty).then(setCopied)}>
            {copied ? '✓ Tersalin' : '📋 Salin kode'}
          </button>
          <label className="flex min-h-touch cursor-pointer items-center gap-3 text-left font-bold">
            <input type="checkbox" checked={noted} onChange={(e) => setNoted(e.target.checked)} className="h-6 w-6 accent-[var(--accent)]" />
            Aku sudah mencatat kodeku
          </label>
          <button type="button" className="btn-primary w-full" disabled={!noted} onClick={() => void enter(made)}>
            Masuk & mulai belajar →
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="mx-auto flex w-full max-w-md flex-col gap-4">
      <MascotBubble mood="cheer" size={72}>
        {code ? 'Kodemu belum pernah dipakai di HP ini. Siapa nama dan kelasmu?' : 'Ayo buat kode siswamu! Siapa nama dan kelasmu?'}
      </MascotBubble>
      <div className="card flex flex-col gap-3">
        <label htmlFor="nama" className="font-bold">
          Nama siswa
        </label>
        <input
          id="nama"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          autoComplete="off"
          aria-describedby="nama-help"
          className="min-h-touch rounded-card border-2 border-line bg-bg px-4 text-xl"
        />
        <p id="nama-help" className="-mt-2 text-sm text-ink-muted">
          Cukup nama panggilan.
        </p>
        <label htmlFor="kelas" className="font-bold">
          Kelas
        </label>
        <input
          id="kelas"
          value={cls}
          onChange={(e) => setCls(e.target.value.toUpperCase())}
          maxLength={20}
          autoComplete="off"
          className="min-h-touch rounded-card border-2 border-line bg-bg px-4 text-xl"
        />
        <button type="submit" className="btn-primary" disabled={!normalizeName(name) || !cls.trim()}>
          {code ? 'Mulai belajar' : '✨ Buat kodeku'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          {code ? 'Ganti kode' : 'Aku sudah punya kode'}
        </button>
      </div>
    </form>
  );
}
