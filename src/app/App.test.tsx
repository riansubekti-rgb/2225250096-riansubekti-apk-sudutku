import { fireEvent, render, screen } from '@testing-library/react';
import { App } from './App';
import { db } from '../data/db';
import { useSession } from '../data/session';

beforeEach(async () => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
  useSession.setState({ ready: false, profile: null, sessionId: null });
  await Promise.all(db.tables.map((t) => t.clear()));
});

async function loginAs(name: string, cls = '7A') {
  fireEvent.change(await screen.findByLabelText('Nama siswa'), { target: { value: name } });
  fireEvent.change(screen.getByLabelText('Kelas'), { target: { value: cls } });
  fireEvent.click(screen.getByRole('button', { name: 'Masuk' }));
}

describe('App', () => {
  it('belum masuk → diarahkan ke halaman Masuk', async () => {
    render(<App />);
    expect(await screen.findByLabelText('Nama siswa')).toBeInTheDocument();
  });

  it('menolak kelas yang tidak jelas', async () => {
    render(<App />);
    await loginAs('Raka', 'tujuh');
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
    expect(await screen.findByLabelText('Nama siswa')).toBeInTheDocument();

    const sessions = await db.sessions.toArray();
    expect(sessions).toHaveLength(1);
    expect(sessions[0]!.endReason).toBe('switch');

    // Masuk lagi dengan nama & kelas yang sama → konfirmasi profil lama, bukan profil baru.
    await loginAs('raka', 'VII-A');
    expect(await screen.findByText(/Apakah kamu/)).toHaveTextContent('Raka');
    expect(await db.profiles.count()).toBe(1);
  });
});
