import type { Page } from '@playwright/test';

/** Siswa baru: buat kode, catat, masuk. Mengembalikan kodenya ("AK7-QM2"). */
export async function loginNew(page: Page, name: string, cls = '7A'): Promise<string> {
  await page.goto('/masuk');
  await page.getByRole('button', { name: /Belum punya kode/ }).click();
  await page.getByLabel('Nama siswa').fill(name);
  await page.getByLabel('Kelas').fill(cls);
  await page.getByRole('button', { name: /Buat kodeku/ }).click();
  const code = (await page.getByTestId('kode-baru').innerText()).trim();
  await page.getByLabel('Aku sudah mencatat kodeku').check();
  await page.getByRole('button', { name: /Masuk & mulai belajar/ }).click();
  await page.getByText(`Hai, ${name}!`).waitFor();
  return code;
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
