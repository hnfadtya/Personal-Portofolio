# Desain: Rombak Total Portfolio (hanifaditya.netlify.app)

Tanggal: 2026-12-22 · Status: menunggu persetujuan akhir pemilik

## 1. Maksud dan alasan

Portfolio ini dibuka terutama oleh **rekruter magang**. Pemiliknya (mahasiswa Teknik Informatika ITB semester 7) melamar dengan dua versi CV: **AI/ML Engineer** dan **Fullstack/Software Engineer**. Setiap CV punya link "Portfolio" ke situs ini.

Tujuan perombakan:
1. **Personal branding bergeser ke AI/ML engineering.** Software engineering tetap ditampilkan sebagai kemampuan yang kuat.
2. **Desain baru**: tema terang, profesional, dan modern, dengan liquid glass sebagai aksen. Desainnya harus tidak terasa AI-generated. Versi kedua web ini dinilai terlalu AI-generated, dan itu alasan utama perombakan.
3. **Konten diperbarui**: pengalaman, project baru, dan prestasi. Konten web lama sudah lama tidak di-update.
4. **Repo rapi dan mudah di-update.** Menambah project atau info baru harus semudah menambah satu file.

Proyek ini juga percobaan pertama pemilik memakai Orca beserta workflow agen yang sudah ia susun.

## 2. Goals, non-goals, anti-goals

**Goals**
- Rekruter AI dan rekruter software sama-sama menemukan project yang relevan untuk mereka dalam beberapa detik pertama.
- Project AI unggulan punya halaman case study yang meyakinkan: masalah, pendekatan, hasil dengan angka, peran, dan pelajaran.
- Menambah project baru cukup dengan menambah 1 file Markdown dan folder aset.

**Non-goals**
- Dark mode.
- Blog.
- CMS online.
- Analytics.
- Formulir kontak dengan backend.
- Versi bahasa Indonesia. Situs dibuat dalam bahasa Inggris saja.

**Anti-goals** (gagal walaupun secara teknis berjalan)
- Terlihat seperti template atau buatan AI. Pola yang harus dihindari ada di §6.4.
- Ada angka atau klaim yang tidak sesuai dengan sumber (§5.4), atau sampel artefak karangan yang tampil seolah hasil asli.
- Project tersembunyi di balik toggle sehingga tidak terlihat.
- JS berat atau halaman lambat. Situs ini konten statis.

## 3. Kondisi saat ini

- **Stack lama:** vanilla `index.html`, `style.css`, `script.js`. Data 9 project disimpan sebagai array di `script.js`. Ada folder `images/<Project>/` berisi 36 gambar.
- **Struktur halaman lama:** Hero (typewriter, stat "15+ projects" yang tidak akurat), Featured, Archive + filter, Skills & Education, Contact. Bagian Experience belum ada.
- **Bug lama:**
  - Link email adalah `mailto:placeholder@email.com`, dan teks yang tampil `...@email.com`. Email yang benar: `hanifaditya2304@gmail.com`.
  - Link GitHub di data lama diawali `#` (contoh `#https://github.com/...`). Tanda `#` itu harus dibuang.
- **Deploy:** Netlify gratis dari repo `hnfadtya/Personal-Portofolio` branch `main`. Saat ini publish langsung dari root.

## 4. Pendekatan

Opsi yang dipertimbangkan:

| Opsi | Kelebihan | Kekurangan |
|---|---|---|
| **A. Astro, situs statis + content collections** ✅ dipilih | 1 file per project dengan validasi schema. Halaman case study dibuat otomatis. Optimasi gambar. Output HTML statis dengan JS minimal, gratis di Netlify. | Butuh Node.js dan langkah build. |
| B. Tetap vanilla, dirapikan | Tanpa build, familiar | Case study ditulis manual atau dirender JS (preview link LinkedIn kosong). Tanpa validasi data dan tanpa optimasi gambar. |
| C. Next.js / React | Nilai tambah "React" | Terlalu berat untuk konten statis. JS ke browser jauh lebih besar tanpa manfaat bagi pengunjung. |

Pemilik memilih **A (Astro)**.

**Arah visual** juga dipilih dari 3 opsi:
- (A) full liquid glass;
- (B) glass sebagai aksen;
- (C) editorial tanpa kaca.

Pemilik memilih **B**. Setelah dua iterasi, mockup **v3 disetujui**.

## 5. Konten dan informasi

### 5.1 Urutan halaman utama (`/`)

```
Nav melayang (glass, sticky)
Hero  — headline 2 nada + 1 baris konteks + 2 tombol (See AI/ML work, See software work)
Hero artifact — jendela "Javanese ASR" (animasi decoding, lihat §6.3)
Experience
AI/ML projects        ┐  urutan kedua blok ini ditukar bila ?focus=software
Software projects     ┘
Achievements · About (pendidikan, organisasi, skills) · Contact/footer
```

**Parameter `?focus`:**
- `?focus=software` hanya **menukar urutan** blok AI/ML dan Software. Tombol *Download CV* ikut memberi CV software.
- Tanpa parameter, atau dengan nilai lain, berlaku default: AI dulu, CV AI.
- Hero dan identitas **tidak berubah**.
- Kedua bidang **selalu tampil**. Tidak ada toggle yang menyembunyikan project.
- Saat halaman dimuat tidak boleh ada flash urutan yang salah. Caranya: script inline kecil di `<head>` menyetel atribut di `<html>`, lalu CSS `order` membaca atribut itu.

**Isi tiap blok bidang:**
- Menampilkan **4–6 project unggulan** dengan panel "artefak".
- Project lain berada di balik tombol "Show all (n)". Tombol ini membuka daftar ringkas, dan transisinya menunjukkan apa yang berubah.
- Project lintas bidang hanya muncul **sekali**, di bidang utamanya, dengan penanda bidang kedua.

### 5.2 Model konten (Astro content collections, schema Zod)

**`projects/<slug>.md` — satu file per project**
```yaml
title: string
summary: string              # 1–2 kalimat untuk kartu/daftar
track: ai | software
secondaryTrack?: ai | software
featured: boolean            # tampil sebagai panel unggulan
order?: number               # urutan di dalam bidang
year: number
context?: string             # "More Than a Hack 2026, Metrica Sports and FC Barcelona"
role?: string                # "Fine-tuning & experiments (team of 5)"
facts?: [{ value: string, label: string, emphasis?: boolean }]   # baris fakta; emphasis = biru (dipakai untuk ranking)
stack: string[]
links?: { repo?: url, demo?: url }
cover?: image                # screenshot utama (project software)
gallery?: image[]
architecture?: image         # opsional — section muncul otomatis bila ada
report?: file (pdf)          # opsional — tombol muncul otomatis bila ada
artifact?: string            # nama komponen artefak, mis. "asr-decoding", "possession-timeline"
caseStudy: boolean           # true → punya halaman /projects/<slug>
```
Isi Markdown di bawah frontmatter adalah narasi case study. Isi ini hanya wajib bila `caseStudy: true`.

**Data lain:**
- `experience.yaml`: role, org, unit, start, end, ringkasan, dan `artifact?`.
- `achievements.yaml`: judul, penyelenggara, tanggal, dan `project?` (link ke slug).
- `organizations.yaml`: daftar organisasi.
- `profile.yaml`: nama, headline, kalimat konteks, link sosial, email, dan path kedua CV.

**Kesalahan schema harus menggagalkan build.**

### 5.3 Inventaris konten

**Experience**
1. **AI Engineer Intern, Telkomsel**, Transaction and Payment Domain, Jun–Aug 2026.
   - Isi: LLM assistant yang mengubah request multi-format (teks, gambar, PDF, Excel/DOCX) menjadi usulan perubahan config. Reviewer menerima atau menolak setiap usulan sebelum diterapkan.
   - **Rahasia perusahaan:** hanya alur umum yang boleh dijelaskan. Artefaknya berupa kartu "review perubahan" dengan nilai config generik.
2. **Frontend Developer, Ministry of HRD, KM ITB**, Oct 2024 – Jan 2025.
   - Isi: website volunteering mahasiswa memakai TypeScript dan React.

**AI/ML — case study penuh (4)**

| Slug | Sumber narasi | Artefak |
|---|---|---|
| `javanese-asr` | Research Portfolio PDF §2 | Decoding ASR. Juga dipakai sebagai **hero artifact**. |
| `ball-possession` | PDF §5.1 | Timeline possession: raw vs PossessionNet + Viterbi |
| `complaint-classifier` | PDF §5.2 | Komentar tersamar → hasil normalisasi → skor per pilar + garis threshold |
| `chess-rag` | PDF §4 | Pertanyaan → jawaban dengan kutipan bernomor |

**AI/ML — ringkas, tanpa halaman case study**
- Image Captioning (CNN + RNN/LSTM from scratch, 2026)
- Sea Mammals CNN (2026)
- Enhancement of KNN/DT/LogReg (dari data lama, ada gambar dan GIF)
- Image & Music Retrieval (2024, `secondaryTrack: software`)

**Software**
- **Dari CV:** Trast (2026, lead fullstack, blockchain), Nimons360 (2026, Kotlin), Plant Shipping Management (2026, Odoo/Python).
- **Dari data lama:** US Stock Market Dashboard, Nimonspedia, CV Analyzer, O.W.C.A Logistics, Anmategra, Little Alchemy 2 Finder, Purry Leveling.
- Semua project software memakai format ringkas: kartu/daftar plus galeri screenshot dalam modal atau dialog. Tidak ada halaman case study.

**Achievements**
- 42nd of 700, More Than a Hack 2026 (Nov 2026)
- Top 10, Action Data Mining 2026 (Oct 2026)
- 3rd, AstraTech Business Case Competition (Nov 2025)

**About**
- ITB Informatics Engineering, Jul 2023 – Oct 2027 (perkiraan lulus)
- Organisasi (5 entri di CV)
- Skills (dikelompokkan seperti di CV AI)

### 5.4 Sumber kebenaran untuk angka dan narasi

- **Narasi project AI:** `/Users/hanifu/Desktop/Lomba/AI Living Lab/Registration/Hanif Kalyana Aditya - Research and Product Portfolio.pdf`.
  - Framing "TechDoc AI / AI Living Lab" **harus dibuang**. Teks ditulis ulang untuk rekruter umum.
- **CV AI:** `/Users/hanifu/Desktop/Lomba/AI Living Lab/Registration/Hanif Kalyana Aditya - CV.pdf`.
- **CV Software:** `/Users/hanifu/Desktop/1. Pribadi/3. Magang/5. SWE/Full Stack Developer_Hanif Kalyana Aditya.pdf`.
- **Data project lama:** `script.js` (deskripsi, stack, gambar).
- **Bila CV dan PDF portfolio berbeda, angka di PDF yang dipakai.** Pemilik sudah mengonfirmasi bahwa CV keliru untuk Ball Possession. Angka yang benar: spellF1 0.758 pada validasi, serta 0.710 spellF1 dan 0.730 macro-F1 pada public check, *bukan* macro-F1 ~0.95. Untuk ASR, angka yang dipakai adalah WER 32.6% dan CER 12.8%.

## 6. Desain visual

**Referensi visual yang disetujui:**
- `docs/superpowers/specs/assets/2026-12-22-visual-direction-v3.html` (bisa dibuka langsung di browser)
- screenshot `...-v3.png`

Implementasi harus setia pada mockup ini. Mockup boleh ditulis ulang menjadi komponen.

### 6.1 Token

| Token | Nilai | Peran |
|---|---|---|
| `--paper` | `#ffffff` | latar |
| `--mist` | `#f5f7fb` | latar area artefak |
| `--ink` | `#131a2e` | teks utama (navy, serasi dengan aksen) |
| `--slate` | `#586176` | teks sekunder |
| `--hair` | `#e5e9f2` | garis/border tipis |
| `--blue` | `#2446c9` | aksen tunggal: tombol, ranking, angka aktif, kutipan |
| `--blue-soft` | `#e9efff` | latar aksen lembut |
| `--ok` / `--err` | `#138a63` / `#d23f57` | fungsional saja: kata benar/salah, diff +/− |

**Aurora di hero:** campuran biru `rgba(46,92,255)`, biru langit `rgba(110,205,255)`, periwinkle, dan sedikit tosca, di-blur. Hanya ada di pojok kanan atas hero.

**Tipografi:**
- **Instrument Sans** untuk semua teks. Variable, dengan `font-stretch` sekitar 92–94% untuk heading. Headline sekitar 68px, `letter-spacing: -0.038em`.
- **JetBrains Mono** hanya untuk konten yang memang kode atau teks mentah: diff config dan komentar tersamar.
- Font di-host sendiri (self-host) agar tidak bergantung pada Google Fonts saat runtime. Ini keputusan builder, tapi dianjurkan.

**Layout:**
- Container 1120px dengan *rails* (garis tipis kiri-kanan) dan gutter 40px.
- Konten rata kiri.
- Nav selebar kolom konten.

### 6.2 Elemen kunci

- **Nav:**
  - Kaca (blur + saturate, border putih), **melayang dan sticky saat scroll**.
  - Nama 19px semibold, link section, dan tombol *Download CV* (mengikuti `?focus`).
  - Di mobile, nav runtuh menjadi menu.
- **Latar hero:**
  - **Garis kontur "loss landscape"**: garis kontur dari fungsi beberapa Gaussian, digambar tipis biru sekitar 14% opacity dan memudar ke bawah/kiri. Ditambah aurora.
  - Di mockup kontur dibuat dengan canvas dan marching squares. Untuk produksi sebaiknya **digenerate sekali menjadi SVG statis** saat build atau sebagai aset, sehingga tidak ada JS untuk dekorasi.
- **Headline dua nada:** kalimat pertama `--ink`, kalimat lanjutan abu `#67708a`. **Jangan** mewarnai satu kata tertentu.
- **Panel project unggulan:** area artefak (`--mist`) + teks.
  - Baris konteks di atas judul berisi nama lomba atau konteks, sebagai teks biasa.
  - Baris *facts* di bawah deskripsi: angka besar dengan label kecil. Ranking ditampilkan sebagai fakta biru, mis. "42nd of 700". **Bukan pill/badge.**
  - Susunan tidak seragam: 1 panel lebar (Ball Possession), lalu 2 panel berdampingan.
- **Panel project software:** artefaknya berupa screenshot di dalam bingkai jendela, karena project software memang punya UI.
- **Experience Telkomsel:** teks di kiri, kartu "Proposed changes" (diff dengan tombol Accept/Decline) di kanan.
- **Kutipan RAG:** angka superscript biru.

### 6.3 Gerak (motion)

Hanya ada **satu momen orkestrasi** saat halaman dimuat: jendela ASR men-decode satu ucapan dalam 3 tahap (zero-shot → fine-tuned → + LM, sekitar 2,2 detik per tahap).
- Kata yang salah berwarna merah dengan garis bergelombang, lalu berubah benar.
- Panel WER di kanan menyorot tahap aktif.
- Setiap tahap bisa diklik.

Selain itu, gerak hanya muncul sebagai respons aksi pengguna: buka/tutup "Show all", modal, dan menu mobile.
- **Tidak ada** fade-up per section.
- **Tidak ada** efek mengetik (typewriter).
- **Tidak ada** penghitung angka.

`prefers-reduced-motion` langsung menampilkan tahap akhir.

### 6.4 Pola yang dilarang (penanda AI-generated)

- Label eyebrow `// ...` atau label ALL-CAPS di atas heading
- Ticker atau penghitung statistik
- Pill/badge bulat untuk label
- Satu kata berwarna atau bergradasi di headline
- Penanda bernomor 01/02/03 untuk konten yang bukan urutan
- Rangkaian meta yang dipisah titik tengah ("A · B · C")
- `→` di teks tombol
- Kartu seragam dengan shadow abu yang sama di semua tempat
- Efek mengetik

### 6.5 Kualitas minimum

- Responsif sampai lebar 360px.
- Fokus keyboard terlihat.
- Kontras teks memenuhi WCAG AA, termasuk teks di atas kaca.
- `alt` pada gambar.
- Meta Open Graph per halaman, supaya preview LinkedIn benar.

## 7. Halaman case study (`/projects/<slug>`)

```
← Back · judul · konteks · tahun
Facts row (angka kunci)
Artefak project (komponen yang sama dengan panel di beranda)
Problem → Approach → [Architecture image, bila ada] → Results (tabel) → My role → What I learned
[Repository] [Report PDF, bila ada]
```
- Konten berasal dari body Markdown. Heading bagian ditulis di Markdown, jadi strukturnya tetap fleksibel.
- Tabel hasil memakai tabel Markdown biasa dengan gaya yang rapi.

## 8. Struktur repo

```
src/
  content/
    projects/*.md
    experience.yaml  achievements.yaml  organizations.yaml  profile.yaml
  content.config.ts         # schema Zod
  components/
    Nav, Hero, Rails, ProjectPanel, ProjectList, Facts, Footer, ...
    artifacts/  AsrDecoding, PossessionTimeline, ComplaintNormalizer, RagAnswer, ConfigReview, ScreenshotWindow
  layouts/  Base.astro
  pages/    index.astro, projects/[slug].astro, 404.astro
  styles/   tokens.css, global.css
  assets/projects/<slug>/   # gambar yang dioptimasi Astro
public/
  cv/ai-ml.pdf  cv/software.pdf
  reports/<slug>.pdf
netlify.toml                # build: npm run build, publish: dist
AGENTS.md                   # diisi: stack, perintah install/dev/build/check, struktur, konvensi
README.md                   # cara menambah project (langkah singkat)
```

**Penanganan file lama:**
- File lama (`index.html`, `style.css`, `script.js`) dihapus setelah kontennya dimigrasikan.
- Isi `images/` dipindah ke `src/assets/projects/<slug>/`. Bila nama file ada salah ketik, perbaiki saat dipindah.

## 9. Verifikasi

- `astro check` dan `astro build` harus lulus. Kesalahan schema konten membuat build gagal.
- Pemeriksaan visual: screenshot halaman utama, satu case study, dan tampilan mobile (360px), lalu dibandingkan dengan mockup v3.
- `?focus=software` menukar urutan blok tanpa flash, dan tombol CV mengarah ke file software.
- Semua link (repo, CV, laporan, email) tidak rusak.

## 10. Keputusan tambahan (hasil builder check, sudah disetujui pemilik)

1. **Sampel artefak AI harus asli.**
   - Builder menggali sampel dari repo atau notebook GitHub project terkait. Link repo diambil dari hyperlink di PDF portfolio dan CV.
   - Bila sampel tidak tersedia, pemilik yang menyediakannya nanti.
   - **Selama sampel asli belum ada, panel tampil tanpa artefak**: hanya teks dan baris fakta. Jangan memakai ilustrasi.
   - Pengecualian: artefak Telkomsel (`ConfigReview`) memang generik karena kerahasiaan perusahaan. Nilai config-nya jelas contoh.
   - Komponen artefak menerima data sampel lewat props atau frontmatter, sehingga sampel bisa ditambahkan belakangan tanpa mengubah kode.
2. **Isi case study yang belum ada di sumber:**
   - **"My role"** untuk Ball Possession dan Complaint Classifier ditanyakan ke pemilik. Sampai ada jawaban, bagian itu dihilangkan. Jangan dikarang.
   - **Chess RAG**: bagian Results berisi contoh pertanyaan dan jawaban (dari repo), tanpa tabel metrik.
   - **Laporan PDF** belum ada yang dipublikasikan. Field `report` tetap disediakan dan opsional.
3. **CV:**
   - Kedua CV dipakai **apa adanya** dari path di §5.4, disalin ke `public/cv/ai-ml.pdf` dan `public/cv/software.pdf`.
   - Pemilik sadar CV AI masih memuat angka Ball Possession lama (~0.95), dan akan merevisinya sendiri nanti. Situs tetap memakai angka yang benar.
   - **Nomor HP tidak ditampilkan di web.** Kontak yang tampil hanya email, LinkedIn, dan GitHub. Nomor HP tetap ada di dalam file CV atas keputusan pemilik.
4. **Screenshot Trast, Nimons360, dan Plant Shipping:**
   - Pemilik ingat ketiga repo itu memuat screenshot. Builder mengambilnya dari sana.
   - Bila tidak ditemukan, project memakai panel teks dengan baris fakta, tanpa gambar.
   - Plant Shipping boleh tampil publik, karena sudah tercantum di CV publik.
5. **Keputusan kecil dari builder/agen** (boleh dikoreksi pemilik):
   - Project Tubes2-AI diberi judul sesuai repo dan gambarnya: **SVM, Decision Tree (ID3), dan Logistic Regression**, bukan "KNN".
   - **Experience diletakkan sebelum blok project**, sesuai §5.1. Di mockup v3, posisinya masih setelah AI/ML.

## 11. Yang diserahkan ke builder

- Pemilihan 4–6 project unggulan software dan urutannya. Saran: Trast, Nimonspedia, US Stock Dashboard, Nimons360.
- Detail responsif dan menu mobile, dengan tetap mengikuti token.
- Cara men-generate SVG kontur.
- Bentuk "Show all": daftar ringkas berupa baris (judul, tahun, stack singkat, link), bukan grid kartu.
- Penulisan ulang copy dalam bahasa Inggris. Aturannya: sederhana, kalimat aktif, sentence case, tanpa jargon jualan.
