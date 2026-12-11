import type { Page } from '@playwright/test';

export async function loginNew(page: Page, code: string, cls = '7A') {
  await page.goto('/masuk');
  await page.getByLabel('Kode siswa').fill(code);
  await page.getByLabel('Kelas').fill(cls);
  await page.getByRole('button', { name: 'Masuk' }).click();
  await page.getByText('Hai, Teman!').waitFor();
}

export async function researcherOpen(page: Page, pin: string, toggles: RegExp[]) {
  await page.goto('/peneliti');
  await page.getByLabel('PIN', { exact: true }).waitFor();
  if (await page.getByLabel('Ulangi PIN').isVisible()) {
    await page.getByLabel('PIN', { exact: true }).fill(pin);
    await page.getByLabel('Ulangi PIN').fill(pin);
    await page.getByRole('button', { name: 'Simpan PIN' }).click();
  } else {
    await page.getByLabel('PIN', { exact: true }).fill(pin);
    await page.getByRole('button', { name: 'Buka' }).click();
  }
  for (const t of toggles) await page.getByText(t).click();
}
