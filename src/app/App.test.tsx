import { fireEvent, render, screen } from '@testing-library/react';
import { App } from './App';
import { db } from '../data/db';
import { useSession } from '../data/session';
import { makeStudentCode } from '../domain/profile/studentCode';
import { makeRng } from '../domain/random';

const CODE = makeStudentCode('A', makeRng(7));

beforeEach(async () => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
  useSession.setState({ ready: false, profile: null, sessionId: null });
  await Promise.all(db.tables.map((t) => t.clear()));
});

async function typeCode(code: string) {
  fireEvent.change(await screen.findByLabelText('Kode siswa'), { target: { value: code } });
  fireEvent.click(screen.getByRole('button', { name: 'Masuk' }));
}

async function loginAs(name: string) {
  await typeCode(CODE);
  fireEvent.change(await screen.findByLabelText('Nama siswa'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Kelas'), { target: { value: '7A' } });
  fireEvent.click(screen.getByRole('button', { name: 'Mulai belajar' }));
}

describe('App', () => {
  it('belum masuk → diarahkan ke halaman Masuk', async () => {
    render(<App />);
    expect(await screen.findByLabelText('Kode siswa')).toBeInTheDocument();
  });

  it('menolak kode yang salah ketik', async () => {
    render(<App />);
    await typeCode(CODE.slice(0, 5) + (CODE[5] === 'A' ? 'B' : 'A'));
    expect(await screen.findByRole('alert')).toHaveTextContent('belum tepat');
    expect(await db.profiles.count()).toBe(0);
  });

  it('siswa baru masuk, melihat peta belajar, lalu ganti siswa tanpa data tercampur', async () => {
    render(<App />);
    await loginAs('Raka');
    expect(await screen.findByText('Hai, Raka!')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Lab Sudut/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Profil Raka/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Keluar & ganti siswa/ }));
    expect(await screen.findByLabelText('Kode siswa')).toBeInTheDocument();

    const sessions = await db.sessions.toArray();
    expect(sessions).toHaveLength(1);
    expect(sessions[0]!.endReason).toBe('switch');

    // Masuk lagi dengan kode yang sama → konfirmasi profil lama, bukan profil baru.
    await typeCode(CODE);
    expect(await screen.findByText(/Apakah kamu/)).toHaveTextContent('Raka');
    expect(await db.profiles.count()).toBe(1);
  });
});
