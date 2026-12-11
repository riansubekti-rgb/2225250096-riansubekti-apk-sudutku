import { expect, test } from '@playwright/test';
import { RAKA } from './codes';
import { loginNew, researcherOpen } from './helpers';
import { isValidStudentCode, makeStudentCode, normalizeCode } from '../../src/domain/profile/studentCode';
import { makeRng } from '../../src/domain/random';

test('profil: lihat kode, ganti avatar & nama, statistik', async ({ page }) => {
  const code = await loginNew(page, RAKA);
  await page.getByRole('link', { name: /Profil Raka/ }).click();
  await expect(page.getByRole('heading', { name: 'Profil Saya' })).toBeVisible();
  await expect(page.getByText(code)).toBeVisible();
  await expect(page.getByText('soal dijawab')).toBeVisible();

  await page.getByRole('radio', { name: 'Avatar 🐼' }).click();
  await page.getByLabel('Nama panggilan').fill('Raka Hebat');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await page.goto('/');
  const link = page.getByRole('link', { name: /Profil Raka Hebat/ });
  await expect(link).toBeVisible();
  await expect(link).toContainText('🐼');
});

test('dua siswa bernama sama punya akun berbeda; masuk lagi cukup dengan kode', async ({ page }) => {
  const logout = async () => {
    await page.getByRole('link', { name: /Profil Bima/ }).click();
    await page.getByRole('button', { name: /Keluar & ganti siswa/ }).click();
  };
  const first = await loginNew(page, 'Bima', 'Melati 2');
  expect(isValidStudentCode(normalizeCode(first))).toBe(true);
  await page.getByRole('link', { name: /Profil Bima/ }).click();
  await page.getByRole('radio', { name: 'Avatar 🐼' }).click();
  await page.getByRole('button', { name: /Keluar & ganti siswa/ }).click();

  const second = await loginNew(page, 'Bima', 'Melati 2');
  expect(second).not.toBe(first);
  await expect(page.getByRole('link', { name: /Profil Bima/ })).not.toContainText('🐼');
  await logout();

  await page.getByLabel('Kode siswa').fill(first.toLowerCase());
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByText(/Apakah kamu/)).toContainText('MELATI 2');
  await page.getByRole('button', { name: 'Ya, itu aku' }).click();
  await expect(page.getByRole('link', { name: /Profil Bima/ })).toContainText('🐼');

  await researcherOpen(page, '2468', []);
  await expect(page.getByRole('row', { name: /Bima/ })).toHaveCount(2);
});

test('kode dari HP lain: nama & kelas ditanyakan sekali, kode tetap sama', async ({ page }) => {
  const code = makeStudentCode('C', makeRng(9));
  await page.goto('/masuk');
  await page.getByLabel('Kode siswa').fill(code);
  await page.getByRole('button', { name: 'Masuk' }).click();
  await page.getByLabel('Nama siswa').fill('Sari');
  await page.getByLabel('Kelas').fill('7C');
  await page.getByRole('button', { name: 'Mulai belajar' }).click();
  await page.getByRole('link', { name: /Profil Sari/ }).click();
  await expect(page.getByText(`${code.slice(0, 3)}-${code.slice(3)}`)).toBeVisible();
});
