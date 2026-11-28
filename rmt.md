# Implementasi Rigorous Mathematical Thinking (RMT) di SudutKu

> Landasan: Kinard, J. T., & Kozulin, A. (2008). *Rigorous Mathematical Thinking: Conceptual Formation in the Mathematics Classroom*. Cambridge University Press. Fokus Bab 3–6.
> Status: v0.7.0 · konten berstatus **DRAF**, perlu validasi ahli.

## 1. Landasan teori

RMT memadukan dua teori:

| Teori | Inti | Wujud di aplikasi |
|---|---|---|
| Sosiokultural Vygotsky: **alat psikologis** (Bab 3) | Alat simbolik (tabel, garis bilangan, grafik, persamaan) mula-mula eksternal, lalu diinternalisasi menjadi alat berpikir | Langkah 1 (model gambar) dan Langkah 5 (Kotak Alat), masing-masing diajarkan dari **struktur → fungsi** |
| **Mediated Learning Experience** (MLE), Feuerstein (Bab 4, hlm. 77–81) | Interaksi bermutu bila memenuhi intensionalitas/resiprositas, transendensi, dan mediasi makna | Setiap layar langkah: 🎯 Tujuan (intensionalitas), 💡 Kenapa penting (makna), 🌏 Di mana lagi? (transendensi), dan tombol Lanjut baru aktif setelah siswa merespons (resiprositas). Busu berperan sebagai **mediator** |

## 2. Tiga fase dan enam langkah (hlm. 123)

| Fase / langkah (buku) | Layar di aplikasi | Fungsi kognitif utama (Tabel 4.1) |
|---|---|---|
| **I.1** Menguasai model sebagai alat psikologis umum (struktur/fungsi) | *Kenali modelnya*: siswa mencentang bagian yang ada di gambar (struktur) dan memilih kegunaan model (fungsi) | memberi nama & membayangkan, mencari informasi dengan teratur |
| **I.2** Memakai alat untuk tugas kognitif tingkat tinggi | *Bandingkan dan jelaskan*: tabel pembanding dua gambar per aspek (sama/beda), menamai cara berpikir yang dipakai, menjelaskan proses | membandingkan, memakai lebih dari satu sumber informasi |
| **II.3** Konsep dasar dari pengalaman & bahasa sehari-hari | *Dari kata sehari-hari ke konsep*: arti kata "lurus/siku/berhadapan" dan contoh benda → jembatan ke konsep → merumuskan ulang dengan kata sendiri | memberi nama, menyandikan–membaca sandi |
| **II.4** Menemukan & merumuskan pola dan hubungan | *Temukan polanya*: geser sudut, catat ke tabel, tentukan apa yang berubah dan apa yang **tetap**, rumuskan aturan sendiri (persamaan sengaja tidak ditampilkan) | melihat yang tetap (konservasi ketetapan, hlm. 145–148), membentuk hubungan |
| **II.5** Menguasai alat khusus matematika (struktur/fungsi) | *Kotak alat matematika*: skema bagian–keseluruhan ∧ (hlm. 69–70), tabel, grafik koordinat a–b, bahasa matematika; masing-masing dengan "Bentuknya" + "Gunanya" + satu tugas | mengurai & menyatukan, mengukur ruang, membentuk hubungan fungsional |
| **III.6** Berlatih memakai alat khusus untuk membangun konsep | *Latihan dengan alat*: pilih alat → selesaikan → pilih bukti logis → umpan balik konsep, alasan, dan strategi (kecocokan alat) | memberi bukti logis, berpikir hipotetis, bersikap teliti |

### 2a. Letak di menu yang sudah ada (v0.7)

RMT **tidak** punya halaman sendiri; langkah-langkahnya menempel di menu Peta Belajar (buka lewat kartu 🧠 di bagian bawah tiap menu, atau `?rmt=1`). Siswa memilih hubungan sudut lewat tab.

| Menu | Bagian RMT |
|---|---|
| Pemanasan | Fase I · Langkah 1–2 |
| Kenali Hubungan | Fase II · Langkah 3 |
| Lab Sudut | Fase II · Langkah 4 |
| Contoh Bertahap | Fase II · Langkah 5 |
| Latihan | Fase III · Langkah 6 |
| Misi Dunia Nyata | Penerapan (transendensi) |
| Progres | Refleksi + evaluasi 7 aspek (langkah yang belum dikerjakan ditautkan ke menunya) |

Setelah langkah 6 ada **Refleksi** (komponen analisis–perencanaan–refleksi dalam *learning activity*, hlm. 65 & 70) dan **Evaluasi**.

Tugas Fase I **orisinal** (tema sudut), bukan salinan Instrumental Enrichment yang berhak cipta. Cara ini mengikuti buku sendiri, yang memakai tugas "serupa secara konsep, berbeda secara grafis" (hlm. 91).

## 3. Busu sebagai mediator (AI tutor)

1. **Petunjuk bertahap offline** di setiap langkah (3 tingkat, di `content/rmt/rmt.json`). Tingkat 3 baru terbuka setelah siswa mencoba. Di bawahnya ada tautan "💬 Masih bingung? Tanya Busu".
2. **Busu AI daring (Groq, paket gratis) — hanya di fitur Tanya Busu** (v0.7; sejak v0.7.1 memakai Groq, bukan Grok), bila peneliti mengizinkan dan ada internet:
   - Peramban mengirim permintaan ke server `api/tutor.ts` (Vercel Edge). **API key hanya ada di environment variable server** (`GROQ_API_KEY`; opsional `GROQ_MODEL`). Server mencoba beberapa model terbuka (Llama 3.3 70B → GPT-OSS 120B → Llama 3.1 8B) agar tetap jalan bila satu model dipensiunkan. Bila batas gratis per menit tercapai, siswa mendapat jawaban offline.
   - Instruksi sistem (`api/_core.ts`) menetapkan Busu sebagai mediator MLE: maksimal 3 kalimat + 1 pertanyaan pemantik, meminta bukti logis, dan **dilarang memberi jawaban akhir bila siswa belum mencoba**.
   - Konteks yang dikirim: pertanyaan siswa, apakah ia sudah mencoba (ada pertanyaan sebelumnya), dan maksimal 8 giliran percakapan. Kode siswa, email, dan nomor HP dihapus otomatis. **Nama dan kode siswa tidak dikirim.**
   - Bila AI tidak tersedia (offline, belum ada API key, atau sakelar mati), Tanya Busu otomatis memakai jawaban offline seperti sebelumnya.

## 4. Evaluasi (Bab 6)

Rubrik 0–3 untuk 7 aspek. Skor adalah **usulan otomatis**, dan penilaian akhir ada di tangan guru.

| Aspek | Sumber data |
|---|---|
| Mengidentifikasi informasi | Langkah 1 (bagian model + fungsi) |
| Menganalisis & membandingkan | Langkah 2 (tabel pembanding + nama cara berpikir) |
| Menemukan pola & hubungan | Langkah 4 (≥3 data, yang tetap, aturan) |
| Memakai alat matematika | Langkah 5 + kecocokan alat di Langkah 6 |
| Menjelaskan proses | Penjelasan Langkah 2 + bukti logis Langkah 6 |
| Membangun konsep | Rumusan ulang Langkah 3 + ketepatan Langkah 6 |
| Refleksi | Jawaban refleksi |

Ekspor: `rmt_responses.csv` (jejak kerja per langkah) dan `rmt_rubric.csv` (skor 7 aspek, `scored_by = otomatis`). Instrumen penelitian lama (pretest, posttest, angket) **tidak diubah**.

## 5. Cara mengaktifkan Busu AI gratis (sekali, oleh peneliti)

Dipilih **Groq** (groq.com, bukan Grok/xAI) karena paket gratisnya tanpa kartu kredit dan data tidak dipakai melatih model. Gemini versi gratis **tidak** dipakai: menurut ketentuannya, data versi gratis boleh dipakai Google untuk mengembangkan produk dan dibaca peninjau manusia, sehingga tidak cocok untuk anak.

1. Buka console.groq.com → masuk (bisa dengan akun Google/GitHub) → **API Keys** → **Create API Key** → salin kuncinya.
2. Di Vercel: Project → Settings → Environment Variables. Tambahkan `GROQ_API_KEY` = kunci tadi (opsional `GROQ_MODEL`). Lalu Redeploy.
3. Di aplikasi: Mode Peneliti → sakelar **Busu AI daring di Tanya Busu**. Matikan bila izin orang tua belum ada.
