import { expect, test } from '@playwright/test';
import { RAKA } from './codes';
import { loginNew, researcherOpen } from './helpers';
import { codeFor } from '../../src/domain/profile/identity';
import { formatCode } from '../../src/domain/profile/studentCode';

test('profil: lihat kode, ganti avatar & nama, statistik', async ({ page }) => {
  await loginNew(page, RAKA);
  await page.getByRole('link', { name: /Profil Raka/ }).click();
  await expect(page.getByRole('heading', { name: 'Profil Saya' })).toBeVisible();
  await expect(page.getByText(formatCode(codeFor(RAKA, '7A')))).toBeVisible();
  await expect(page.getByText('soal dijawab')).toBeVisible();

  await page.getByRole('radio', { name: 'Avatar 🐼' }).click();
  await page.getByLabel('Nama panggilan').fill('Raka Hebat');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await page.goto('/');
  const link = page.getByRole('link', { name: /Profil Raka Hebat/ });
  await expect(link).toBeVisible();
  await expect(link).toContainText('🐼');
});

test('masuk dengan nama & kelas; masuk lagi mengenali siswa yang sama; nama kembar dibedakan', async ({ page }) => {
  await loginNew(page, 'Bima', 'VII B');
  await page.getByRole('link', { name: /Profil Bima/ }).click();
  await expect(page.getByText('Kelas VII B')).toBeVisible();
  const logout = page.getByRole('button', { name: /Keluar & ganti siswa/ });
  await logout.click();

  const relogin = async () => {
    await page.getByLabel('Nama siswa').fill('bima');
    await page.getByLabel('Kelas').fill('7b');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page.getByText(/Apakah kamu/)).toContainText('Bima');
  };
  await relogin();
  await page.getByRole('button', { name: 'Ya, itu aku' }).click();
  await expect(page.getByText('Hai, Bima!')).toBeVisible();

  await page.getByRole('link', { name: /Profil Bima/ }).click();
  await logout.click();
  await relogin();
  await page.getByRole('button', { name: /itu temanku/ }).click();
  await expect(page.getByRole('alert')).toContainText('Tambahkan satu huruf');

  // Peneliti bisa mencocokkan nama dengan kode data.
  await researcherOpen(page, '2468', []);
  await expect(page.getByRole('row', { name: /Bima/ })).toContainText('VII B');
});
