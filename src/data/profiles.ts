import { db, type Profile } from './db';
import { codeFor, normalizeClass, normalizeName, sameStudent } from '../domain/profile/identity';

/** Profil di HP ini dengan nama & kelas tersebut. */
export async function findProfile(name: string, cls: string): Promise<Profile | undefined> {
  return (await db.profiles.toArray()).find((p) => sameStudent(p, name, cls));
}

export async function createProfile(name: string, cls: string): Promise<Profile> {
  let salt = 0;
  // Kode harus unik di HP ini (sangat jarang bertabrakan).
  while (await db.profiles.where('studentCode').equals(codeFor(name, cls, salt)).count()) salt++;
  const id = await db.profiles.add({
    studentCode: codeFor(name, cls, salt),
    nickname: normalizeName(name),
    classCode: normalizeClass(cls),
    createdAt: Date.now(),
  });
  return (await db.profiles.get(id))!;
}
