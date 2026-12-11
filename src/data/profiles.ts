import { db, type Profile } from './db';
import { cleanClass, normalizeName } from '../domain/profile/identity';

export function findProfile(studentCode: string): Promise<Profile | undefined> {
  return db.profiles.where('studentCode').equals(studentCode).first();
}

export async function createProfile(
  studentCode: string,
  name: string,
  cls: string,
  opts: { selfCreated?: boolean } = {},
): Promise<Profile> {
  const id = await db.profiles.add({
    studentCode,
    nickname: normalizeName(name),
    classCode: cleanClass(cls),
    createdAt: Date.now(),
    ...(opts.selfCreated ? { selfCreated: true } : {}),
  });
  return (await db.profiles.get(id))!;
}
