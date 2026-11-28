import { expect, test, type Page } from '@playwright/test';
import { RAKA } from './codes';
import { loginNew } from './helpers';

async function numpad(page: Page, value: number) {
  for (const d of String(value)) await page.getByRole('button', { name: d, exact: true }).click();
  await page.getByRole('button', { name: 'Cek' }).click();
}

const next = (page: Page) => page.getByRole('button', { name: /Lanjut ke|Lihat evaluasiku/ }).click();

test('RMT: 3 fase · 6 langkah · refleksi · evaluasi (berpelurus), Busu AI sebagai mediator', async ({ page }) => {
  // Tiruan server Grok: periksa bahwa kode siswa tidak terkirim & konteks langkah ikut dikirim.
  const sent: Record<string, unknown>[] = [];
  await page.route('**/api/tutor', async (route) => {
    sent.push(route.request().postDataJSON() as Record<string, unknown>);
    await route.fulfill({ json: { text: 'Coba lihat gambarnya. Ada garis apa saja? Apa buktinya?' } });
  });

  await loginNew(page, RAKA, 'Raka');
  await page.getByRole('link', { name: /Belajar Berpikir Teliti/ }).click();
  await expect(page.getByText('Pilih materi')).toBeVisible();
  await page.getByRole('link', { name: /supplementary/ }).click();

  // Fase I · Langkah 1
  await expect(page.getByRole('heading', { name: 'Kenali modelnya' })).toBeVisible();
  await expect(page.getByText(/Tujuan:/)).toBeVisible();
  await page.getByRole('button', { name: 'Minta petunjuk' }).click();
  await expect(page.getByText(/Petunjuk 1:/)).toBeVisible();
  await page.getByLabel('Tanya Busu AI tentang langkah ini').fill(`kodeku ${RAKA.slice(0, 3)}-${RAKA.slice(3)}, ini apa?`);
  await page.getByRole('button', { name: 'Tanya', exact: true }).click();
  await expect(page.getByText(/Ada garis apa saja\?/)).toBeVisible();
  expect(sent[0]).toMatchObject({ relation: 'supplementary', step: 1, attempted: false });
  expect(JSON.stringify(sent[0])).not.toContain(RAKA);

  for (const t of ['Ada garis lurus', 'Ada sinar yang membagi garis lurus menjadi dua sudut', 'Kedua sudut punya titik sudut yang sama'])
    await page.getByLabel(t).check();
  await page.getByRole('radio', { name: /dua sudut bersama-sama membentuk satu garis lurus/ }).click();
  await page.getByRole('button', { name: 'Periksa jawabanku' }).click();
  await expect(page.getByText(/Di mana lagi\?/)).toBeVisible();
  await next(page);

  // Fase I · Langkah 2
  await expect(page.getByRole('heading', { name: 'Bandingkan dan jelaskan' })).toBeVisible();
  const answers: [string, string][] = [
    ['Banyak sudut yang diberi huruf', 'Sama'],
    ['Ada garis lurus yang dibagi dua', 'Beda'],
    ['Ada tanda siku ∟', 'Beda'],
    ['Kedua sudut bersebelahan', 'Sama'],
    ['Jumlah kedua sudut', 'Beda'],
  ];
  for (const [row, v] of answers) await page.getByRole('row', { name: new RegExp(row) }).getByRole('button', { name: v }).click();
  await page.getByRole('radio', { name: 'Membandingkan' }).click();
  await page.getByLabel(/Bagaimana caramu membandingkan/).fill('aku lihat garis lurus dulu karena itu ciri penting');
  await page.getByRole('button', { name: 'Periksa jawabanku' }).click();
  await next(page);

  // Fase II · Langkah 3
  await expect(page.getByRole('heading', { name: 'Dari kata sehari-hari ke konsep' })).toBeVisible();
  await page.getByLabel(/apa arti kata "lurus"/).fill('tidak bengkok');
  await page.getByLabel(/Sebutkan benda/).fill('penggaris dan tiang bendera');
  await page.getByRole('button', { name: /Lihat artinya/ }).click();
  await page.getByLabel(/Jelaskan sudut berpelurus/).fill('dua sudut di garis lurus jumlahnya 180 derajat');
  await page.getByRole('button', { name: 'Simpan penjelasanku' }).click();
  await next(page);

  // Fase II · Langkah 4 — tabel & konservasi ketetapan
  await expect(page.getByRole('heading', { name: 'Temukan polanya' })).toBeVisible();
  const slider = page.getByRole('slider', { name: /Geser untuk mengubah/ });
  for (let k = 0; k < 3; k++) {
    await page.getByRole('button', { name: /Catat ke tabel/ }).click();
    await slider.focus();
    await page.keyboard.press('ArrowLeft');
  }
  await expect(page.getByText('Tabel pengamatan (3 baris)')).toBeVisible();
  await page.getByRole('radio', { name: 'Besar sudut a dan sudut b' }).click();
  await page.getByRole('radio', { name: 'Jumlah a + b' }).last().click();
  await numpad(page, 180);
  await page.getByRole('button', { name: 'Periksa temuanku' }).click();
  await next(page);

  // Fase II · Langkah 5 — alat khusus matematika
  await expect(page.getByRole('heading', { name: 'Kotak alat matematika' })).toBeVisible();
  await numpad(page, 110);
  await page.getByRole('button', { name: 'Alat berikutnya →' }).click();
  await numpad(page, 70);
  await page.getByRole('button', { name: 'Alat berikutnya →' }).click();
  await expect(page.getByRole('img', { name: /Grafik b = 180 − a/ })).toBeVisible();
  await numpad(page, 140);
  await page.getByRole('button', { name: 'Alat berikutnya →' }).click();
  await page.getByRole('radio', { name: 'a + b = 180°' }).click();
  await next(page);

  // Fase III · Langkah 6 — pilih alat, jawab, bukti logis
  await expect(page.getByRole('heading', { name: 'Latihan dengan alat' })).toBeVisible();
  for (const [k, ans] of [125, 60, 100].entries()) {
    await page.getByRole('radio', { name: 'Bahasa matematika (persamaan)' }).click();
    await page.getByRole('button', { name: 'Pakai alat ini →' }).click();
    await numpad(page, ans);
    await page.getByRole('radio', { name: /membentuk garis lurus, jadi jumlahnya 180°/ }).click();
    await page.getByRole('button', { name: 'Periksa →' }).click();
    await expect(page.getByText(/Tepat! Sudut b/)).toBeVisible();
    await page.getByRole('button', { name: k === 2 ? 'Selesai latihan' : 'Soal berikutnya →' }).click();
  }
  await next(page);

  // Refleksi
  await page.getByRole('radio', { name: 'Soal 2' }).click();
  await page.getByLabel(/Mengapa soal itu sulit/).fill('karena ada x di dua sudut jadi harus digabung dulu');
  await page.getByRole('radio', { name: 'Membandingkan' }).click();
  await page.getByLabel(/Di mana lagi kamu bisa/).fill('di rel kereta karena ada garis lurus dan sinar');
  await page.getByRole('button', { name: 'Simpan refleksiku' }).click();
  await next(page);

  // Evaluasi 7 aspek
  await expect(page.getByRole('heading', { name: 'Evaluasi cara berpikirmu' })).toBeVisible();
  await expect(page.getByLabel('3 dari 3')).toHaveCount(7);

  // Kemajuan tersimpan
  await page.goto('/rmt');
  await expect(page.getByRole('link', { name: /✓ Selesai: supplementary/ })).toBeVisible();
});
