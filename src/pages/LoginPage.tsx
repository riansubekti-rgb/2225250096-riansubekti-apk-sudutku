import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BusuIntro } from '../components/mascot/BusuIntro';
import { isValidClass, normalizeClass, sameClass } from '../domain/profile/identity';
import { CODE_SHAPE, formatCode, isExampleCode, isValidStudentCode, normalizeCode } from '../domain/profile/studentCode';
import { createProfile, findProfile } from '../data/profiles';
import { getResearch } from '../data/research';
import { useSession } from '../data/session';
import type { Profile } from '../data/db';
import { SelfCode } from '../features/profile/SelfCode';

const CLASS_ERROR = 'Kelasnya belum tepat. Tulis seperti ini: 7A';

/** Masuk dengan kode siswa + kelas (D29). Mode Peneliti tidak ditampilkan; dibuka lewat alamat /peneliti. */
export function LoginPage() {
  const navigate = useNavigate();
  const { profile, login } = useSession();
  const [code, setCode] = useState('');
  const [cls, setCls] = useState('');
  const [error, setError] = useState('');
  const [allowSelf, setAllowSelf] = useState(false);
  const [selfCode, setSelfCode] = useState(false);

  useEffect(() => {
    void getResearch().then((r) => setAllowSelf(r.allowSelfCode));
  }, []);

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
    if (!isValidClass(normalizeClass(cls))) return setError(CLASS_ERROR);
    const existing = await findProfile(c);
    // Kode yang benar tetapi kelasnya lain berarti siswa kemungkinan memakai kode temannya.
    if (existing && !sameClass(existing.classCode, cls)) return setError('Kode ini milik siswa kelas lain. Cek lagi kode dan kelasmu, ya.');
    setError('');
    await enter(existing ?? (await createProfile(c, cls)));
  };

  if (selfCode) return <SelfCode cls={normalizeClass(cls)} onDone={(p) => void enter(p)} />;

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
        <label htmlFor="kelas" className="font-bold">
          Kelas
        </label>
        <input
          id="kelas"
          value={cls}
          onChange={(e) => setCls(e.target.value.toUpperCase())}
          maxLength={8}
          autoComplete="off"
          placeholder="7A"
          className="min-h-touch rounded-card border-2 border-line bg-bg px-4 text-center text-2xl font-bold"
        />
        {error && (
          <p role="alert" className="text-sm font-bold" style={{ color: 'var(--ask)' }}>
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={!code.trim() || !cls.trim()}>
          Masuk
        </button>
        {allowSelf && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => (isValidClass(normalizeClass(cls)) ? setSelfCode(true) : setError('Isi kelasmu dulu, misalnya 7A. Lalu tekan lagi tombolnya.'))}
          >
            ✨ Belum punya kode? Buat
          </button>
        )}
      </form>
    </div>
  );
}
