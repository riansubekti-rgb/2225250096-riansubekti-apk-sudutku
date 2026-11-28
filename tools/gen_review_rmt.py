"""Bangkitkan content/rmt/REVIEW-rmt.md dari content/rmt/rmt.json (lembar validasi ahli untuk konten RMT).
Jalankan: npm run content:review (ikut dijalankan bersama gen_review.py)."""
import json
import re
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D = json.loads((ROOT / 'content' / 'rmt' / 'rmt.json').read_text(encoding='utf-8'))

REL_NAME = {'supplementary': 'Sudut berpelurus (180°)', 'complementary': 'Sudut berpenyiku (90°)', 'vertical': 'Sudut bertolak belakang (sama besar)'}
TOTAL = {'supplementary': 180, 'complementary': 90}
MENU = {1: 'Pemanasan', 2: 'Pemanasan', 3: 'Kenali Hubungan', 4: 'Lab Sudut', 5: 'Contoh Bertahap', 6: 'Latihan'}
TOOL_NAME = {t['id']: t['name'] for t in D['tools']}


def parse(e):
    """Ekspresi linear 'ax+b' → (a, b)."""
    e = e.replace(' ', '').replace('−', '-')
    a = Fraction(0)
    b = Fraction(0)
    for sign, num, x in re.findall(r'([+-]?)(\d*)(x?)', e):
        if not num and not x:
            continue
        v = Fraction(int(num) if num else 1) * (-1 if sign == '-' else 1)
        if x:
            a += v
        else:
            b += v
    return a, b


def solve(rel, e1, e2):
    (a1, b1), (a2, b2) = parse(e1), parse(e2)
    if rel == 'vertical':
        x = (b2 - b1) / (a1 - a2)
    else:
        x = (TOTAL[rel] - b1 - b2) / (a1 + a2)
    return x, a1 * x + b1, a2 * x + b2


def fmt(n):
    return str(int(n)) if Fraction(n).denominator == 1 else str(float(n))


SCALE = '| Aspek yang dinilai | 1 | 2 | 3 | 4 | Catatan/saran |\n|---|:-:|:-:|:-:|:-:|---|'


def sheet(aspects):
    return [SCALE] + [f'| {a} | ☐ | ☐ | ☐ | ☐ | |' for a in aspects] + ['']


out = [
    '# Lembar Validasi Ahli — Konten RMT SudutKu',
    '',
    f'> Dibangkitkan otomatis dari `content/rmt/rmt.json` (versi konten **{D["version"]}**). Jangan diedit langsung; ubah JSON lalu jalankan `npm run content:review`.',
    '> Landasan: Kinard, J. T., & Kozulin, A. (2008). *Rigorous Mathematical Thinking*. Cambridge University Press. Rincian rancangan: [rmt.md](../../rmt.md).',
    '',
    '## Identitas validator',
    '',
    '| | |',
    '|---|---|',
    '| Nama | ………………………………… |',
    '| Bidang keahlian | ☐ Materi matematika ☐ Model RMT/pedagogi ☐ Bahasa |',
    '| Instansi | ………………………………… |',
    '| Tanggal | ………………………………… |',
    '',
    '## Petunjuk',
    '',
    '1. Bacalah setiap bagian. Teks bercetak miring adalah teks yang dilihat siswa di aplikasi.',
    '2. Beri tanda ✓ pada skala: **1** = tidak sesuai, **2** = kurang sesuai, **3** = sesuai, **4** = sangat sesuai.',
    '3. Tulis saran perbaikan pada kolom catatan atau langsung di samping teks.',
    '4. Kunci jawaban ditampilkan agar validator dapat memeriksa ketepatan matematika.',
    '',
    '## A. Letak langkah RMT di aplikasi',
    '',
    '| Fase / langkah | Judul layar | Menu aplikasi |',
    '|---|---|---|',
]
for s in D['steps']:
    out.append(f'| Fase {s["phase"]} · Langkah {s["step"]} | {s["title"]} | {MENU[s["step"]]} |')
out += ['| Setelah Fase III | Refleksi & evaluasi 7 aspek | Progres |', '']

out += ['## B. Tiga kriteria MLE di setiap langkah', '']
for s in D['steps']:
    out += [
        f'### Langkah {s["step"]} — {s["title"]} (Fase {s["phase"]})',
        '',
        f'- 🎯 **Tujuan (intensionalitas):** *{s["goal"]}*',
        f'- 💡 **Kenapa penting (makna):** *{s["meaning"]}*',
        f'- 🌏 **Di mana lagi? (transendensi):** *{s["transcend"]}*',
        f'- **Petunjuk bertahap Busu:** ' + ' → '.join(f'({i + 1}) *{h}*' for i, h in enumerate(D['hints'][str(s['step'])])),
        '',
    ]
out += ['Petunjuk refleksi: ' + ' → '.join(f'({i + 1}) *{h}*' for i, h in enumerate(D['hints']['7'])), '']
out += sheet([
    'Tujuan setiap langkah jelas (intensionalitas)',
    'Makna/pentingnya langkah dijelaskan (mediasi makna)',
    'Ajakan transendensi relevan dengan kehidupan siswa',
    'Petunjuk bertahap tidak langsung memberi jawaban',
    'Urutan 3 fase · 6 langkah sesuai Kinard & Kozulin (2008, hlm. 123)',
])

out += ['## C. Fungsi kognitif yang dilatih', '']
for c in D['cognitiveFunctions']:
    out.append(f'- **{c["name"]}** — *{c["desc"]}*')
out += ['']

out += ['## D. Alat khusus matematika (Langkah 5)', '', '| Alat | Bentuknya (struktur) | Gunanya (fungsi) |', '|---|---|---|']
for t in D['tools']:
    out.append(f'| {t["name"]} | {t["structure"]} | {t["function"]} |')
out += ['']
out += sheet(['Deskripsi struktur alat tepat', 'Deskripsi fungsi alat tepat', 'Alat sesuai untuk materi hubungan antar sudut'])

for rel, r in D['relations'].items():
    out += [f'## E. {REL_NAME[rel]}', '', f'**Tujuan pembelajaran:** *{r["goal"]}*  ', f'Aturan: **{r["rule"]}** · kata kunci gambar: *{r["cue"]}*', '']
    s1 = r['step1']
    out += [f'**Langkah 1 — Kenali modelnya.** Gambar: {s1["figure"]["type"]}, a = {s1["figure"]["a"]}°.', '']
    for a in s1['attributes']:
        out.append(f'- {"✅" if a["correct"] else "❌"} *{a["text"]}*')
    out += [f'- *{s1["functionPrompt"]}* → kunci: **{s1["functionOptions"][s1["functionAnswer"]]}** (pengecoh: {"; ".join(o for i, o in enumerate(s1["functionOptions"]) if i != s1["functionAnswer"])})', '']
    s2 = r['step2']
    out += [f'**Langkah 2 — Bandingkan.** Gambar A: {s2["figA"]["type"]} {s2["figA"]["a"]}°; Gambar B: {s2["figB"]["type"]} {s2["figB"]["a"]}°.', '', '| Aspek | Kunci |', '|---|---|']
    out += [f'| *{row["param"]}* | {row["answer"]} |' for row in s2['rows']] + ['']
    s3 = r['step3']
    out += [
        f'**Langkah 3 — Kata "{s3["word"]}".** *{s3["q1"]}* · *{s3["q2"]}*',
        f'Jembatan konsep: *{s3["bridge"]}*',
        f'Tugas: *{s3["q3"]}* (kata kunci dinilai: {", ".join(s3["keywords"])})',
        '',
    ]
    s4 = r['step4']
    rule4 = s4['ruleOptions'][s4['ruleAnswer']] if 'ruleOptions' in s4 else f'{s4["total"]}°'
    out += [
        f'**Langkah 4 — Temukan pola** (sudut awal {s4["start"]}°). Yang berubah: **{s4["changeOptions"][s4["changeAnswer"]]}**; yang tetap: **{s4["constantOptions"][s4["constantAnswer"]]}**; *{s4["rulePrompt"]}* **{rule4}**',
        '',
    ]
    s5 = r['step5']
    out += ['**Langkah 5 — Kotak alat.**', '']
    out.append(f'- Skema: *{s5["schema"]["prompt"]}* → **{s5["schema"]["answer"]}°**')
    rows = ', '.join(f'({a}, {b if b is not None else "?"})' for a, b in s5['table']['rows'])
    out.append(f'- Tabel {s5["table"]["colA"]}–{s5["table"]["colB"]}: {rows} → **{s5["table"]["answer"]}°**')
    out.append(f'- Grafik: *{s5["graph"]["prompt"]}* → **{s5["graph"]["answer"]}°**')
    lang = s5['language']
    out += [f'- Bahasa matematika: *"{lang["sentence"]}"* → **{lang["options"][lang["answer"]]}**', '']
    s6 = r['step6']
    out += ['**Langkah 6 — Latihan dengan alat.**', '', '| Soal | Sudut 1 | Sudut 2 | Kunci | Alat yang cocok |', '|---|---|---|---|---|']
    for it in s6['items']:
        x, v1, v2 = solve(rel, it['e1'], it['e2'])
        has_x = 'x' in it['e1'] and 'x' in it['e2']
        key = f'x = {fmt(x)} → {fmt(v1)}° dan {fmt(v2)}°' if has_x else f'x = {fmt(x)}°'
        out.append(f'| {it["id"]} | {it["e1"]} | {it["e2"]} | {key} | {", ".join(TOOL_NAME[t] for t in it["goodTools"])} |')
    out += ['', f'Bukti logis yang benar: *{s6["reasons"][s6["reasonAnswer"]]}*', '']
    out += sheet([
        'Ketepatan konsep dan kunci jawaban',
        'Gambar dan angka sesuai jenjang SMP kelas 7',
        'Bahasa mudah dipahami siswa',
        'Tugas Fase I mengasah alat berpikir (bukan hafalan)',
        'Latihan Fase III menuntut pemilihan alat & bukti logis',
    ])

out += ['## F. Refleksi', '']
out += [f'- *{v}*' for v in D['reflection'].values()] + ['']
out += ['## G. Rubrik evaluasi (skor 0–3, usulan otomatis; penilaian akhir oleh guru)', '']
out += [f'{i + 1}. {a["name"]}' for i, a in enumerate(D['rubric'])] + ['']
out += sheet(['Pertanyaan refleksi memicu metakognisi', 'Tujuh aspek rubrik mewakili kemampuan berpikir RMT', 'Sumber data tiap aspek (lihat rmt.md §4) tepat'])

out += [
    '## H. Kesimpulan validator',
    '',
    '☐ Layak digunakan tanpa revisi  ☐ Layak digunakan dengan revisi  ☐ Belum layak digunakan',
    '',
    'Saran umum: ………………………………………………………………………………………………',
    '',
    'Tanda tangan validator: …………………………',
    '',
]

(ROOT / 'content' / 'rmt' / 'REVIEW-rmt.md').write_text('\n'.join(out), encoding='utf-8')
print('OK -> content/rmt/REVIEW-rmt.md')
