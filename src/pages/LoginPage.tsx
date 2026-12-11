import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BusuIntro } from '../components/mascot/BusuIntro';
import { MascotBubble } from '../components/mascot/MascotBubble';
import { isValidClass, normalizeClass, normalizeName } from '../domain/profile/identity';
import { createProfile, findProfile } from '../data/profiles';
import { useSession } from '../data/session';
import type { Profile } from '../data/db';

/**
 * Masuk cukup dengan nama dan kelas (D26). Kode siswa tetap ada di balik layar untuk data penelitian.
 * Bila nama & kelas sudah ada di HP ini, siswa diminta memastikan agar tidak masuk ke profil teman.
 */
export function LoginPage() {
  const navigate = useNavigate();
  const { profile, login } = useSession();
  const [name, setName] = useState('');
  const [cls, setCls] = useState('');
  const [error, setError] = useState('');
  const [found, setFound] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);

  if (profile) return <Navigate to="/" replace />;

  const enter = async (p: Profile) => {
    await login(p);
    navigate('/', { replace: true });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!isValidClass(normalizeClass(cls))) {
      setError('Kelasnya belum tepat. Tulis seperti ini: 7A');
      return;
    }
    setError('');
    setBusy(true);
    const existing = await findProfile(name, cls);
    if (existing) setFound(existing);
    else await enter(await createProfile(name, cls));
    setBusy(false);
  };

  if (found) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 pt-2">
        <MascotBubble mood="think" size={72}>
          Apakah kamu <b>{found.nickname}</b> kelas <b>{found.classCode}</b> yang pernah belajar di HP ini?
        </MascotBubble>
        <button type="button" className="btn-primary" onClick={() => void enter(found)}>
          Ya, itu aku
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setFound(null);
            setError('Namamu sama dengan temanmu. Tambahkan satu huruf di belakang namamu, misalnya "Rani P".');
          }}
        >
          Bukan, itu temanku
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 pt-2">
      <BusuIntro />
      <form onSubmit={(e) => void submit(e)} className="card flex flex-col gap-3">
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
          Cukup nama panggilan. Tulis sama setiap kali masuk, ya.
        </p>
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
          className="min-h-touch rounded-card border-2 border-line bg-bg px-4 text-xl"
        />
        {error && (
          <p role="alert" className="text-sm font-bold" style={{ color: 'var(--ask)' }}>
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary" disabled={!normalizeName(name) || !cls.trim() || busy}>
          Masuk
        </button>
      </form>
      <Link to="/peneliti" className="mx-auto py-3 text-sm text-ink-muted underline">
        Mode Peneliti
      </Link>
    </div>
  );
}
