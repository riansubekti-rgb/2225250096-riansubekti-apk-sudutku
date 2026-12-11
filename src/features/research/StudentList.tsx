import { useEffect, useState } from 'react';
import { db, type Profile } from '../../data/db';
import { formatCode } from '../../domain/profile/studentCode';

/**
 * Daftar siswa di HP ini untuk peneliti: nama (bila diisi di Profil), kelas, dan kode siswa.
 */
export function StudentList() {
  const [rows, setRows] = useState<Profile[]>([]);
  useEffect(() => {
    void db.profiles.toArray().then(setRows);
  }, []);

  return (
    <section className="card flex flex-col gap-2">
      <p className="font-bold">Daftar siswa di HP ini</p>
      <p className="text-sm text-ink-muted">File ekspor hanya memuat kode, bukan nama. Catat pasangannya bila perlu.</p>
      {rows.length === 0 ? (
        <p className="text-sm">Belum ada siswa.</p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-ink-muted">
              <th className="py-1">Nama</th>
              <th>Kelas</th>
              <th>Kode siswa</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="py-1">{p.nickname}</td>
                <td>{p.classCode}</td>
                <td className="font-bold tracking-widest">{formatCode(p.studentCode)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
