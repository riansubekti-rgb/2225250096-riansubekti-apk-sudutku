import { expect, test } from '@playwright/test';
import { RAKA } from './codes';
import { loginNew } from './helpers';

test('video pembelajaran: putar, tebak-tebakan, sampai selesai & tercatat', async ({ page }) => {
  test.setTimeout(120_000);
  await loginNew(page, RAKA);
  await page.getByRole('link', { name: /Video Pembelajaran/ }).click();
  await page.getByRole('link', { name: /Episode 2/ }).click();

  // tidak berputar sendiri
  await expect(page.getByRole('button', { name: 'Putar video' })).toBeVisible();
  const nextScene = page.getByRole('button', { name: 'Adegan berikutnya' });
  await nextScene.click();
  await nextScene.click();

  // tebak-tebakan: video berhenti menunggu jawaban, lalu lanjut
  await page.getByRole('button', { name: '▶ Putar' }).click();
  await page.getByRole('button', { name: 'Tetap' }).click({ timeout: 40_000 });
  await expect(page.getByText(/belum tepat/)).toBeVisible();
  await page.getByRole('button', { name: /Lanjut menonton/ }).click();
  await expect(page.getByText(/jumlahnya tidak pernah berubah/)).toBeVisible();
  await page.getByRole('button', { name: /Jeda/ }).click();

  for (let i = 0; i < 4; i++) await nextScene.click();
  await page.getByRole('button', { name: '▶ Putar' }).click();
  await expect(page.getByText(/Tebakanmu benar 0 dari 2/)).toBeVisible({ timeout: 40_000 });
  await page.getByRole('link', { name: 'Episode lainnya' }).click();
  await expect(page.getByRole('link', { name: /Episode 2.*sudah ditonton/ })).toBeVisible();
});
