import { expect, test } from '@playwright/test';
import { RAKA } from './codes';
import { loginNew, researcherOpen } from './helpers';
import { formatCode, isValidStudentCode, normalizeCode } from '../../src/domain/profile/studentCode';

test('profil: lihat kode, ganti avatar & nama, statistik', async ({ page }) => {
  await loginNew(page, RAKA);
  await page.getByRole('link', { name: /Profil Teman/ }).click();
  await expect(page.getByRole('heading', { name: 'Profil Saya' })).toBeVisible();
  await expect(page.getByText(formatCode(RAKA))).toBeVisible();
  await expect(page.getByText('soal dijawab')).toBeVisible();

  await page.getByRole('radio', { name: 'Avatar 🐼' }).click();
  await page.getByLabel('Nama panggilan').fill('Raka Hebat');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await page.goto('/');
  const link = page.getByRole('link', { name: /Profil Raka Hebat/ });
  await expect(link).toBeVisible();
  await expect(link).toContainText('🐼');
});

test('siswa membuat kode sendiri, wajib mencatat, lalu masuk lagi dengan kode & kelas itu', async ({ page }) => {
  await page.goto('/masuk');
  const make = page.getByRole('button', { name: /Belum punya kode/ });
  await make.click();
  await expect(page.getByRole('alert')).toContainText('Isi kelasmu dulu');
  await page.getByLabel('Kelas').fill('VII B');
  await make.click();
  const codeText = (await page.getByTestId('kode-baru').innerText()).trim();
  expect(isValidStudentCode(normalizeCode(codeText))).toBe(true);
  expect(codeText[0]).toBe('B');
  const go = page.getByRole('button', { name: /Masuk & mulai belajar/ });
  await expect(go).toBeDisabled();
  await page.getByLabel('Aku sudah mencatat kodeku').check();
  await go.click();
  await page.getByRole('link', { name: /Profil Teman/ }).click();
  await expect(page.getByText('Kelas 7B')).toBeVisible();
  await page.getByRole('button', { name: /Keluar & ganti siswa/ }).click();

  await page.getByLabel('Kode siswa').fill(codeText);
  await page.getByLabel('Kelas').fill('7C');
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByRole('alert')).toContainText('kelas lain');
  await page.getByLabel('Kelas').fill('7b');
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByText('Hai, Teman!')).toBeVisible();
});

test('peneliti membuat kartu kode acak yang sah & tersimpan', async ({ page }) => {
  await researcherOpen(page, '2468', []);
  await page.getByLabel('Jumlah kode').fill('5');
  await page.getByRole('button', { name: /Buat 5 kode acak/ }).click();
  const cards = page.locator('p.tracking-widest');
  await expect(cards).toHaveCount(5);
  const codes = await cards.allInnerTexts();
  for (const c of codes) expect(isValidStudentCode(normalizeCode(c))).toBe(true);

  // Mencetak ulang setelah muat ulang → kode yang sama
  await researcherOpen(page, '2468', []);
  await page.getByRole('button', { name: /Tampilkan kartu kode/ }).click();
  await expect(cards).toHaveCount(5);
  expect(await cards.allInnerTexts()).toEqual(codes);
});
