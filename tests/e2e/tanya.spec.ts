import { expect, test } from '@playwright/test';
import { RAKA, SINTA } from './codes';
import { loginNew } from './helpers';

test('Tanya Busu tanpa AI: jujur tidak tersambung, tetap mencari letak salah dan membuat soal', async ({ page }) => {
  let aiCalls = 0;
  await page.route('**/api/tutor', (route) => {
    aiCalls++;
    return route.fulfill({ status: 503, json: { error: 'not_configured' } });
  });
  await loginNew(page, RAKA);
  await page.getByRole('link', { name: /Tanya Busu/ }).click();
  const ask = async (q: string) => {
    await page.getByLabel('Pertanyaan untuk Busu').fill(q);
    await page.getByRole('button', { name: 'Kirim pertanyaan' }).click();
  };

  await ask('Apa itu sudut berpelurus?');
  await expect(page.getByText(/sedang tidak bisa dihubungi/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Tonton video/ })).toBeVisible();
  expect(aiCalls).toBe(1);

  // Letak kesalahan ditunjukkan, jawabannya tidak dibocorkan
  await ask('2x + 4x = 90, 6x = 90, x = 12');
  await expect(page.getByText(/langkah ke-3, yaitu x = 12/)).toBeVisible();
  await expect(page.getByText(/x = 15/)).toHaveCount(0);

  // Soal dibuatkan lengkap dengan gambar
  await ask('buatkan soal berpenyiku');
  await expect(page.getByText(/Ini soal untukmu!.*berpenyiku/)).toBeVisible();
  await expect(page.getByRole('img', { name: /sudut berpenyiku/ })).toBeVisible();
  await ask('1');
  await expect(page.getByText(/Belum tepat|Sepertinya salahnya/).first()).toBeVisible();
});

test('Tanya Busu melayang di Latihan tanpa menghilangkan soal', async ({ page }) => {
  await loginNew(page, SINTA);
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
  await loginNew(page, RAKA);
  await page.goto('/tanya');
  await expect(page.getByText(/Busu AI aktif/)).toBeVisible();
  await page.getByLabel('Pertanyaan untuk Busu').fill('kodeku A7C-WAQ, untuk sudut 2x + 10 dan 3x + 20 aku tulis 5x + 30 = 90. Salahnya di mana?');
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click();
  await expect(page.getByText(/kedua sudut membentuk garis apa\?/)).toBeVisible();
  expect(sent[0]).toMatchObject({ relation: 'general', step: 0, attempted: true });
  // pertanyaan lanjutan membawa riwayat & dianggap sudah mencoba
  await page.getByLabel('Pertanyaan untuk Busu').fill('mungkin aku salah mengurangi');
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click();
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[1]).toMatchObject({ attempted: true });
  expect((sent[1]!.history as unknown[]).length).toBe(2);
});

test('Tanya Busu: topik apa saja diteruskan ke Busu AI', async ({ page }) => {
  const sent: string[] = [];
  await page.route('**/api/tutor', async (route) => {
    sent.push((route.request().postDataJSON() as { question: string }).question);
    await route.fulfill({ json: { text: `Jawaban ke-${sent.length} dari Busu.` } });
  });
  await loginNew(page, RAKA);
  await page.goto('/tanya');
  await expect(page.getByText(/Busu AI aktif/)).toBeVisible();
  const questions = ['Apa itu sudut berpelurus?', 'kenapa langit biru?', 'siapa penemu lampu', 'buatkan soal pecahan'];
  for (const [i, q] of questions.entries()) {
    await page.getByLabel('Pertanyaan untuk Busu').fill(q);
    await page.getByRole('button', { name: 'Kirim pertanyaan' }).click();
    await expect(page.getByText(`Jawaban ke-${i + 1} dari Busu.`)).toBeVisible();
  }
  expect(sent).toEqual(questions);
});
