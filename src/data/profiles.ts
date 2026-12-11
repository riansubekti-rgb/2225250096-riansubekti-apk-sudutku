import { db, type Profile } from './db';
import { normalizeClass } from '../domain/profile/identity';

export function findProfile(studentCode: string): Promise<Profile | undefined> {
  return db.profiles.where('studentCode').equals(studentCode).first();
}

export async function createProfile(studentCode: string, cls: string, opts: { selfCreated?: boolean } = {}): Promise<Profile> {
  const id = await db.profiles.add({
    studentCode,
    // Nama tidak diminta saat masuk; siswa boleh menggantinya di halaman Profil.
    nickname: 'Teman',
    classCode: normalizeClass(cls),
    createdAt: Date.now(),
    ...(opts.selfCreated ? { selfCreated: true } : {}),
  });
  return (await db.profiles.get(id))!;
}
