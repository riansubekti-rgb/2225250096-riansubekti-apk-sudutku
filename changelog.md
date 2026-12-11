# Changelog — SudutKu

Catatan perubahan aplikasi dan konten. Versi tercatat di setiap ekspor (`meta.json`, `instrument_version`), sehingga setiap data bisa dilacak ke versi yang dipakai.

Format: [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/). Penomoran mengikuti *semver*: versi mayor 1.0 = siap uji coba resmi.

## [Belum dirilis]

## [0.12.0] — 2026-12-11 — Masuk dengan kode saja

### Diubah
- **Masuk hanya dengan kode siswa** (D32, menggantikan D31) agar siswa yang namanya sama tidak masuk ke akun yang sama. Siswa baru menekan *Belum punya kode? Buat*, mengisi nama & kelas (bebas) sekali, lalu mencatat kodenya.

## [0.11.0] — 2026-12-11 — Masuk dengan nama + kelas bebas, tanpa kode dari guru

### Diubah
- **Masuk dengan nama + kelas** (D31, menggantikan D29); kelas bebas diisi. Kode penelitian kembali dibuat otomatis. Kartu kode & kode buatan siswa dihapus.

### Dihapus
- Fitur **kode dari guru** (D31, menggantikan D13). Tes dan angket kini dibuka dari `/peneliti` di HP masing-masing.

## [0.10.0] — 2026-12-11 — Video bercerita, misi petualangan, masuk dengan kode + kelas

### Diubah
- **Masuk dengan kode siswa + kelas** (D29, menggantikan D26). Siswa tanpa kode bisa membuatnya di halaman Masuk. Kartu kode kembali ada di Mode Peneliti.
- Tautan **Mode Peneliti dihilangkan** dari halaman Masuk; tetap bisa dibuka lewat alamat `/peneliti` (dilindungi PIN) untuk ekspor data.
- **Video pembelajaran** menjadi 3 episode cerita (Jembatan Angkat, Roket, Konser Laser) dengan tebak-tebakan interaktif, Busu sebagai pembawa acara, dan efek suara.
- **Misi Dunia Nyata** menjadi petualangan (D30): peta, tokoh yang minta tolong, bintang 1–3, pangkat, suasana 3D (kereta, pantai, taman, sekolah, dll.), dan "Main bebas" setelah misi selesai. Soal, angka, dan kunci misi **tidak berubah**.

## [0.9.0] — 2026-12-11 — Busu AI membahas apa saja

### Diubah
- **Tanya Busu boleh membahas topik apa saja** (D28, menggantikan D25), dengan aturan aman untuk anak di instruksi AI. Untuk soal, Busu tetap tidak memberi jawaban akhir sebelum siswa mencoba (RMT). Mencari letak kesalahan & membuat soal sudut tetap dikerjakan di HP.
- Surat izin orang tua & dokumen privasi disesuaikan (topik tidak lagi dibatasi pada sudut).

## [0.8.0] — 2026-12-11 — Busu pencari salah, video pembelajaran, masuk dengan nama & kelas

### Diubah
- **Tanya Busu tidak lagi membahas materi** (D25). Busu hanya mencari letak kesalahan (menunjuk langkah pertama yang salah, tanpa memberi jawaban) dan membuatkan soal. Permintaan materi ditolak di HP dan diarahkan ke video; instruksi AI di server juga melarangnya. Soal dibuat generator aplikasi: jawabannya pasti bulat positif dan tidak sama dengan butir tes.
- **Masuk cukup dengan nama dan kelas** (D26). Kode penelitian dibuat otomatis dari nama + kelas, sehingga sama di HP mana pun. Mode Peneliti menampilkan daftar nama ↔ kode; kartu kode & kode buatan siswa dihapus.
- `api/tutor.ts` mencoba ulang sekali bila model gratis lambat/kosong.

### Ditambahkan
- **Video Pembelajaran** (`/video`): 3 video animasi (berpelurus, berpenyiku, bertolak belakang) dengan narasi suara Busu dan subtitle, jalan tanpa internet. Isi di `content/video/lessons.json` (DRAF).

### Ditambahkan
- Busu AI bisa dicoba di laptop/HP lewat Wi-Fi sebelum deploy: `api/tutor.ts` ikut dijalankan oleh `npm run dev`/`preview`; kunci di `.env.local` (tidak di-commit).

## [0.7.2] — 2026-11-28 — Busu AI lewat OpenRouter

### Diubah
- Penyedia Busu AI diganti ke **OpenRouter** (model gratis `openrouter/free`): env `OPENROUTER_API_KEY` (opsional `OPENROUTER_MODEL`). Setiap permintaan mewajibkan `data_collection: deny` (hanya penyedia yang tidak menyimpan/melatih dengan data). Bila batas gratis tercapai, Tanya Busu memakai jawaban offline.
- Dokumen privasi & surat izin orang tua menyebut OpenRouter.

## [0.7.1] — 2026-11-28 — Busu AI gratis (Groq)

### Diubah
- Penyedia Busu AI diganti dari Grok/xAI (berbayar) ke **Groq paket gratis**: env `GROQ_API_KEY` (opsional `GROQ_MODEL`). Server mencoba beberapa model bila satu tidak tersedia; bila batas gratis tercapai, Tanya Busu memakai jawaban offline.
- Dokumen privasi & surat izin orang tua menyebut Groq.

## [0.7.0] — 2026-11-28 — RMT di dalam menu, Busu AI di Tanya Busu

### Diubah
- Halaman `/rmt` dan kartu *Belajar Berpikir Teliti* **dihapus**. Langkah RMT kini ada di menu yang sudah ada: Pemanasan (Fase I · L1–2), Kenali (L3), Lab (L4), Contoh (L5), Latihan (Fase III · L6), Misi (transendensi), Progres (refleksi & evaluasi 7 aspek). Kartu menu di Peta Belajar menampilkan label 🧠.
- **Busu AI (Grok) dipindah ke Tanya Busu**: menjawab sebagai mediator (tidak memberi jawaban akhir sebelum siswa mencoba); bila offline/tidak tersedia, kembali ke jawaban offline. Di langkah RMT tinggal petunjuk offline bertahap + tautan ke Tanya Busu.
- Data RMT lama tetap terbaca (tabel `rmt` tidak berubah).
- Tes: 172 unit, 22 E2E.

## [0.6.0] — 2026-11-28 — Model Rigorous Mathematical Thinking (RMT) + Busu AI (Grok)

### Ditambahkan
- **Belajar Berpikir Teliti (RMT)** (`/rmt`): pilih materi (3 hubungan) → tujuan pembelajaran → **Fase I** (Langkah 1 kenali model, Langkah 2 bandingkan & jelaskan) → **Fase II** (Langkah 3 bahasa sehari-hari → konsep, Langkah 4 temukan pola dengan tabel, Langkah 5 kotak alat: skema ∧, tabel, grafik koordinat, bahasa matematika) → **Fase III** (Langkah 6 latihan: pilih alat, jawab, bukti logis) → refleksi → evaluasi 7 aspek. Kemajuan tersimpan.
- Tiga kriteria MLE di setiap langkah (tujuan, makna, transendensi; Lanjut aktif setelah siswa merespons).
- **Busu mediator**: petunjuk offline bertahap (tingkat 3 terbuka setelah mencoba) + **Busu AI daring (Grok)** lewat `api/tutor.ts` (API key di server).
- Mode Peneliti: sakelar *Busu AI daring (Grok)*.
- Ekspor: `rmt_responses.csv`, `rmt_rubric.csv`.
- Tes: 172 unit, 20 E2E (termasuk alur RMT lengkap).

### Privasi
- Ke xAI hanya dikirim teks tugas/pertanyaan/jawaban langkah itu; kode, email, nomor HP dihapus otomatis; teks tidak disimpan.

## [0.5.0] — 2026-11-14 — Siswa bisa membuat kode sendiri

### Ditambahkan
- Halaman Masuk: **✨ Belum punya kode? Buat kode sendiri** — pilih huruf kelas & nama panggilan → kode acak unik ditampilkan besar dengan tombol **Salin**; siswa wajib mencentang "Aku sudah mencatat kodeku" sebelum masuk.
- Mode Peneliti: sakelar **Izinkan siswa membuat kode sendiri** (bawaan nyala).
- Ekspor: file baru **`profiles.csv`** (kode, kelas, `self_created`, tanggal dibuat; tanpa nama panggilan).

## [0.4.1] — 2026-11-14

### Diperbaiki
- Contoh kode di halaman Masuk (`AK7-QM2`) mirip kode asli sehingga dicoba dan ditolak. Kini petunjuk memakai bentuk `XXX-XXX`, dan bila contoh tetap diketik muncul pesan "Itu hanya contoh bentuk kode…".

## [0.4.0] — 2026-11-14 — Kode siswa acak & Profil

### Ditambahkan
- **Profil siswa** (ketuk nama di kanan atas): 12 avatar emoji, ubah nama panggilan, lihat kode siswa, statistik belajar (soal dijawab, % benar, lencana, misi, menit belajar), pengaturan suara & musik, tombol keluar.
- **Kartu kode acak** di Mode Peneliti: dibuat per kelas, tersimpan (cetak ulang = kode sama), bisa ditambah, dicetak, dan diunduh sebagai CSV.

### Diubah
- **Kode siswa kini acak** (6 karakter, mis. `A7C-WAQ`) dengan karakter cek; kode berurutan lama seperti `A07H` tidak berlaku lagi. Contoh di halaman Masuk bukan kode asli.

## [0.3.3] — 2026-11-14 — Busu bicara sendiri & jalan-jalan

### Diubah
- Busu **bicara otomatis** lagi: perkenalan di halaman Masuk langsung diucapkan (dengan subtitle berjalan) pada sentuhan pertama di mana pun; Peta Belajar, balon petunjuk, dan Tanya Busu langsung dibacakan.
- Busu punya **rumah** (halaman Masuk & Peta Belajar) dan setiap beberapa detik **berjalan-jalan keliling layar** — atas, bawah, kiri, kanan, menghadap arah jalannya — lalu **kembali ke rumah**.

### Diperbaiki
- Busu sempat "melompat" dari pojok kiri atas saat mulai berjalan (elemen dipakai ulang oleh React).

## [0.3.2] — 2026-11-14 — Subtitle berjalan & Busu mondar-mandir

### Diubah
- Suara Busu seperti **remaja ±15 tahun** (nada 1,3; kecepatan 1,05×).
- Perkenalan di halaman Masuk tampil sebagai **subtitle berjalan** (potongan pendek, kata yang diucapkan disorot), bukan paragraf diam.
- Di halaman Masuk, Busu **mondar-mandir naik-turun** di sisi kanan layar setiap beberapa detik; berhenti saat diketuk dan berbicara.

## [0.3.1] — 2026-11-14 — Busu bicara saat diketuk

### Diubah
- Suara Busu **normal** (nada & kecepatan biasa).
- **Layar "Ketuk untuk mulai" dihapus.** Busu bicara **hanya saat diketuk** (atau tombol 🔊) di semua halaman.
- Perkenalan di halaman Masuk menjadi **satu kalimat utuh** yang diucapkan sekali.
- Busu **bergerak sendiri setiap beberapa detik** (lompat kecil & menoleh; di layar soal hanya miring sedikit).

## [0.3.0] — 2026-11-14 — Busu gadis remaja yang heboh + backsound

### Ditambahkan
- **Layar pembuka "Ketuk untuk mulai!"** — setelah diketuk, Busu langsung memperkenalkan diri dan musik menyala.
- **Backsound** ceria orisinal (disintesis Web Audio, tanpa file, offline): hanya di layar santai, berhenti di materi/soal/tes, mengecil saat Busu bicara; tombol 🎵/🔕.

### Diubah
- Busu berkarakter **gadis remaja yang bersemangat**: kalimat lebih seru, melompat saat bicara, suara perempuan Indonesia bila tersedia (nada 1,9; kecepatan 1,25×).
- Umpan balik lebih ceria ("Yeay, benar!", "Ups, belum tepat!").

## [0.2.1] — 2026-11-14 — Busu bicara otomatis

### Diubah
- Busu **langsung berbicara** setiap kali muncul (perkenalan, Beranda, balon umpan balik, Tanya Busu); perkenalan berlanjut sendiri kalimat demi kalimat dengan teks yang muncul mengikuti suara.
- **Ekspresi mengikuti kalimat** yang sedang diucapkan.
- Suara lebih **lucu dan cepat** (pitch 1,75; kecepatan 1,2×).
- Tombol **🔊/🔇** di header untuk mematikan suara (penting di kelas).
- Balon yang berisi teks tebal/angka kini ikut dibacakan.

## [0.2.0] — 2026-11-14 — Busu lebih hidup, Tanya Busu, 12 misi

### Ditambahkan
- **Busu**: 8 ekspresi (senang, berpikir, bersorak, ups, mengedip, kagum, sedih, bangga), mulut bergerak saat berbicara, suara text-to-speech bawaan HP (tombol 🔊), perkenalan di halaman Masuk yang menyebut pembuat (Kak Rian Subekti), Busu bisa diketuk di Beranda.
- **Tanya Busu** (offline): 27 topik tanya-jawab, kalkulator persamaan x & pasangan sudut dengan langkah, toleran salah ketik & bahasa sehari-hari, jujur bila tidak tahu. Bisa dibuka sebagai halaman atau lembar melayang (💬) di halaman belajar.
- **Misi Dunia Nyata**: 12 misi (dari 5), adegan 3D baru *kursi lipat* & *penggaris siku*, daftar misi dengan tanda selesai.
- Tes: 128 unit test, 10 tes E2E.

### Privasi
- Teks pertanyaan Tanya Busu **tidak disimpan**; yang dicatat hanya jenis jawaban (`ask_busu`).

## [0.1.0] — 2026-11-14 — Prototipe lengkap (siap uji coba terbatas)

### Ditambahkan
- **Bagian belajar:** Pemanasan, Kenali Hubungan (3 konsep, pembanding, 6 kuis), Lab Sudut interaktif, Contoh Bertahap (6 contoh + soal kembar), Latihan adaptif (fading, soal acak ber-seed), Misi Dunia Nyata 3D (5 misi, Three.js), Progres & 6 lencana.
- **Maskot Busu** (busur derajat) dengan 4 ekspresi.
- **Instrumen penelitian:** pretest/posttest 10 butir PG paralel, skala Paas, angket IL/EL/GL per pertemuan, SUS, angket pendapat siswa.
- **Mode Peneliti** (PIN): buka/kunci instrumen, pertemuan, statistik data, ekspor ZIP berisi 10 CSV, cetak kartu kode siswa.
- **Kode dari guru** (`TESAWAL`, `ANGKET1`, `ANGKET2`, `TESAKHIR`, `PENDAPAT`) untuk membuka instrumen di banyak HP.
- Multi-profil per HP, kode siswa dengan huruf cek, auto-keluar setelah 20 menit tidak aktif.
- PWA offline (termasuk 3D), ikon PNG, banner pembaruan versi.
- Pengujian: 100 unit test, 8 tes end-to-end (alur siswa, penelitian, mode pesawat).

### Status konten
- Semua butir tes, angket, materi, dan misi berstatus **DRAF** (`validated: false`). Perlu validasi ahli sebelum uji coba resmi.
- Konteks misi sengaja berbeda dari konteks butir tes, dan soal latihan dijamin tidak sama dengan butir tes (dicek otomatis).

### Perubahan keputusan
- D8b: maskot ditambahkan atas permintaan peneliti (sebelumnya tanpa maskot).
- Contoh di api.md yang sama dengan butir pretest tidak dipakai sebagai materi belajar.
