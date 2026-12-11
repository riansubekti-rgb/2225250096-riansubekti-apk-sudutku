import { expect, test } from '@playwright/test';
import { RAKA } from './codes';
import { loginNew } from './helpers';

test('video pembelajaran: putar, jeda, pindah adegan, sampai selesai', async ({ page }) => {
  test.setTimeout(120_000);
  await loginNew(page, RAKA);
  await page.getByRole('link', { name: /Video Pembelajaran/ }).click();
  await page.getByRole('link', { name: /Sudut Berpenyiku/ }).click();

  // tidak berputar sendiri
  await expect(page.getByRole('button', { name: 'Putar video' })).toBeVisible();
  await page.getByRole('button', { name: '▶ Putar' }).click();
  await expect(page.getByText(/Perhatikan jumlahnya!/)).toBeVisible({ timeout: 40_000 });
  await page.getByRole('button', { name: /Jeda/ }).click();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Adegan berikutnya' }).click();
  await expect(page.getByText(/Ingat kuncinya/)).toBeVisible();
  await page.getByRole('button', { name: '▶ Putar' }).click();
  await expect(page.getByRole('link', { name: /Lab Sudut/ })).toBeVisible({ timeout: 40_000 });
  await expect(page.getByRole('button', { name: 'Putar ulang video' })).toBeVisible();
});
