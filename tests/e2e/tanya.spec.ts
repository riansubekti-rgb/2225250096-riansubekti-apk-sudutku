import { expect, test } from '@playwright/test';
import { RAKA, SINTA } from './codes';
import { loginNew } from './helpers';

test('Tanya Busu: menjawab konsep, menghitung, dan jujur bila tidak tahu', async ({ page }) => {
  // Jawaban offline: AI dianggap belum diatur (walau .env.local di laptop berisi kunci).
  await page.route('**/api/tutor', (route) => route.fulfill({ status: 503, json: { error: 'not_configured' } }));
  await loginNew(page, RAKA, 'Raka');
  await page.getByRole('link', { name: /Tanya Busu/ }).click();

  await page.getByRole('button', { name: 'Apa bedanya pelurus dan penyiku?' }).click();
  await expect(page.getByText(/peLURUS = lurus/)).toBeVisible();

  await page.getByLabel('Pertanyaan untuk Busu').fill('2x + 4x = 90');
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click();
  await expect(page.getByText('Jadi x = 15.', { exact: false })).toBeVisible();

  await page.getByLabel('Pertanyaan untuk Busu').fill('resep nasi goreng');
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click();
  await expect(page.getByText(/aku belum paham/)).toBeVisible();
});

test('Tanya Busu melayang di Latihan tanpa menghilangkan soal', async ({ page }) => {
  await loginNew(page, SINTA, 'Sinta');
  await page.goto('/latihan');
  await expect(page.getByText(/Soal 1\/5/)).toBeVisible();
  await page.getByRole('button', { name: 'Tanya Busu' }).click();
  await expect(page.getByRole('dialog', { name: 'Tanya Busu' })).toBeVisible();
  await page.getByRole('button', { name: /Tutup/ }).click();
  await expect(page.getByText(/Soal 1\/5/)).toBeVisible();
});

test('Tanya Busu memakai Busu AI (OpenRouter) bila tersedia, tanpa mengirim kode siswa', async ({ page }) => {
  const sent: Record<string, unknown>[] = [];
  await page.route('**/api/tutor', async (route) => {
    sent.push(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill({ json: { text: 'Pertanyaan bagus! Coba lihat: kedua sudut membentuk garis apa? Apa buktinya?' } });
  });
  await loginNew(page, RAKA, 'Raka');
  await page.goto('/tanya');
  await expect(page.getByText(/Busu AI aktif/)).toBeVisible();
  await page.getByLabel('Pertanyaan untuk Busu').fill(`kodeku ${RAKA}, penyiku dari 35 berapa?`);
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click();
  await expect(page.getByText(/kedua sudut membentuk garis apa\?/)).toBeVisible();
  expect(sent[0]).toMatchObject({ relation: 'general', step: 0, attempted: false });
  // pertanyaan lanjutan membawa riwayat & dianggap sudah mencoba
  await page.getByLabel('Pertanyaan untuk Busu').fill('garis lurus, jadi 180');
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click();
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1]).toMatchObject({ attempted: true });
  expect((sent[1]!.history as unknown[]).length).toBe(2);
});
