import { useEffect, useRef, useState } from 'react';
import { codeLetter } from '../../domain/profile/identity';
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
 * Siswa tanpa kartu membuat kode sendiri (D23). Wajib menyatakan sudah mencatatnya agar tidak membuat
 * kode baru di pertemuan berikutnya (data pretest–posttest harus satu kode).
 */
export function SelfCode({ cls, onDone }: { cls: string; onDone: (p: Profile) => void }) {
  const [code, setCode] = useState('');
  const [noted, setNoted] = useState(false);
  const [copied, setCopied] = useState(false);
  const entering = useRef(false);

  useEffect(() => {
    void freshCode(cls).then(setCode);
  }, [cls]);

  if (!code) return null;
  const pretty = formatCode(code);

  const enter = async () => {
    if (entering.current) return;
    entering.current = true;
    onDone(await createProfile(code, cls, { selfCreated: true }));
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <MascotBubble mood="proud" size={72}>
        Yeay, ini kode siswamu! Tulis di buku, ya. Kode ini dipakai setiap kali kamu masuk.
      </MascotBubble>
      <div className="card flex flex-col items-center gap-3 text-center">
        <p className="text-sm font-bold uppercase tracking-wide text-ink-muted">Kode siswa kelas {cls}</p>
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
        <button type="button" className="btn-primary w-full" disabled={!noted} onClick={() => void enter()}>
          Masuk & mulai belajar →
        </button>
      </div>
    </div>
  );
}
