import { expect, test } from '@playwright/test';
import { RAKA } from './codes';
import { loginNew } from './helpers';

test('misi dunia nyata: peta → cerita → rumuskan → terapkan → tafsirkan → bintang tercatat', async ({ page }) => {
  await loginNew(page, RAKA);
  await page.goto('/misi');
  await expect(page.getByText(/Penjelajah Baru/).first()).toBeVisible();
  await page.getByRole('button', { name: /Misi 1:.*belum dikerjakan/ }).click();
  await expect(page.getByText(/Tolong! Rambu perlintasan/)).toBeVisible();
  await page.getByRole('button', { name: /Mulai misi/ }).click();

  await page.getByRole('button', { name: /Bertolak belakang/ }).click();
  await page.getByRole('button', { name: /Lanjut: hitung/ }).click();
  await page.getByRole('button', { name: '55 = x', exact: true }).click();
  await page.getByRole('button', { name: 'Lanjut →' }).click();
  for (const d of '55') await page.getByRole('button', { name: d, exact: true }).click();
  await page.getByRole('button', { name: 'Cek' }).click();
  await page.getByRole('button', { name: 'Lanjut →' }).click();
  await page.getByRole('button', { name: /Ya, cocok/ }).click();
  await page.getByRole('button', { name: /Andi keliru, sudut bawah ikut menjadi 70°/ }).click();
  await page.getByRole('button', { name: /Selesaikan misi/ }).click();

  await expect(page.getByRole('img', { name: '3 dari 3 bintang' })).toBeVisible();
  await expect(page.getByText(/kereta bisa lewat dengan aman/)).toBeVisible();

  // Main bebas: sudut bisa digeser
  await page.getByRole('slider').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByText('56° = 56°')).toBeVisible();

  await page.getByRole('button', { name: /Kembali ke peta/ }).click();
  await expect(page.getByRole('button', { name: /Misi 1:.*3 dari 3 bintang/ })).toBeVisible();
  await expect(page.getByText(/3 dari 36/)).toBeVisible();
});
