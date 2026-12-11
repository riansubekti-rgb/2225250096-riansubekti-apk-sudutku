import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BusuIntro } from '../components/mascot/BusuIntro';
import { MascotBubble } from '../components/mascot/MascotBubble';
import { CODE_SHAPE, formatCode, isExampleCode, isValidStudentCode, normalizeCode } from '../domain/profile/studentCode';
import { findProfile } from '../data/profiles';
import { useSession } from '../data/session';
import type { Profile } from '../data/db';
import { NewStudent } from '../features/profile/NewStudent';

type Step = { kind: 'code' } | { kind: 'new'; code?: string } | { kind: 'confirm'; profile: Profile };

/**
 * Masuk hanya dengan kode siswa (D32), agar siswa yang namanya sama tidak masuk ke akun yang sama.
 * Nama & kelas cukup diisi sekali saat kode dibuat. Mode Peneliti dibuka lewat alamat /peneliti.
 */
export function LoginPage() {
  const navigate = useNavigate();
  const { profile, login } = useSession();
  const [step, setStep] = useState<Step>({ kind: 'code' });
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  if (profile) return <Navigate to="/" replace />;

  const enter = async (p: Profile) => {
    await login(p);
    navigate('/', { replace: true });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const c = normalizeCode(code);
    if (isExampleCode(c)) return setError('Itu hanya contoh bentuk kode. Ketik kodemu sendiri, ya.');
    if (!isValidStudentCode(c)) return setError(`Kode "${c ? formatCode(c) : '…'}" belum tepat. Cek lagi, ya.`);
    setError('');
    const existing = await findProfile(c);
    // Kode sah yang belum ada di HP ini: siswa pindah HP → nama & kelas ditanyakan sekali lagi.
    setStep(existing ? { kind: 'confirm', profile: existing } : { kind: 'new', code: c });
  };

  const back = () => {
    setCode('');
    setStep({ kind: 'code' });
  };

  if (step.kind === 'new') return <NewStudent code={step.code} onCancel={back} onDone={(p) => void enter(p)} />;

  if (step.kind === 'confirm') {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 pt-2">
        <MascotBubble mood="think" size={72}>
          Apakah kamu <b>{step.profile.nickname}</b> kelas <b>{step.profile.classCode}</b>?
        </MascotBubble>
        <button type="button" className="btn-primary" onClick={() => void enter(step.profile)}>
          Ya, itu aku
        </button>
        <button type="button" className="btn-secondary" onClick={back}>
          Bukan, ganti kode
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 pt-2">
      <BusuIntro />
      <form onSubmit={(e) => void submit(e)} className="card flex flex-col gap-3">
        <label htmlFor="kode" className="font-bold">
          Kode siswa
        </label>
        <input
          id="kode"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={CODE_SHAPE}
          className="min-h-touch rounded-card border-2 border-line bg-bg px-4 text-center text-2xl font-bold uppercase tracking-[0.3em]"
        />
        {error && (
          <p role="alert" className="text-sm font-bold" style={{ color: 'var(--ask)' }}>
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={!code.trim()}>
          Masuk
        </button>
        <button type="button" className="btn-secondary" onClick={() => setStep({ kind: 'new' })}>
          ✨ Belum punya kode? Buat
        </button>
      </form>
    </div>
  );
}
