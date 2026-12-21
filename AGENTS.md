# Web Portfolio

## Ringkasan

- Tujuan: web portfolio pribadi (Hanif Aditya) yang rapih, elegan, dan modern; situs statis berbahasa Inggris
- Jenis: web

## Stack

- Astro 7, TypeScript, CSS biasa dengan design token (`src/styles/tokens.css`)
- Test: Vitest (unit), Playwright (e2e)
- Deploy: Netlify dari `main` (`netlify.toml`: `npm run build`, publish `dist`)

## Perintah

- Install: `npm install`
- Dev server: `npm run dev`
- Test cepat (satu file): `npx vitest run <file>`
- Test lengkap: `npm test && npm run test:e2e`
- Build (termasuk `astro check`): `npm run build`
- Lint/format: tidak ada; `npm run build` menjalankan type check

## Struktur

- `src/content/`: semua konten (`projects/*.md`, `experience.yaml`, `achievements.yaml`, `profile.yaml`, `organizations.yaml`) dan skema (`schemas.ts`)
- `src/assets/projects/<slug>/`: gambar proyek
- `src/components/`: komponen Astro; `artifacts/` untuk panel artefak per proyek
- `src/pages/`: `index.astro`, `projects/[slug].astro`, `404.astro`
- `src/layouts/`, `src/lib/`, `src/styles/`: layout, logika (focus, ASR, kontur), CSS
- `public/`: `cv/` dan `reports/`
- `tests/unit`, `tests/e2e`: test
- `docs/superpowers/plans/`: rencana dan daftar sampel yang masih kurang
- `openspec/`: spec dan catatan perubahan (OpenSpec)

## Konvensi proyek

- Konten hanya di `src/content`; komponen tidak berisi teks konten
- Warna, ukuran, dan font hanya dari `src/styles/tokens.css`
- Artefak harus memakai sampel nyata; kalau belum ada, hilangkan field `artifact` (jangan buat sampel ilustrasi)
- Pola yang dilarang: eyebrow `//` dan label KAPITAL, stat ticker/counter, pill/badge, satu kata berwarna/gradient di headline, penanda 01/02/03, meta "A · B · C", `→` di teks tombol, kartu identik dengan shadow abu, efek typewriter, fade-up saat scroll
- Satu-satunya gerak otomatis: urutan ASR di hero; `prefers-reduced-motion` langsung menampilkan tahap akhir
- Teks situs: bahasa Inggris, kalimat biasa, bahasa aktif; nomor telepon tidak ditampilkan

## Jangan disentuh

- `dist/`, `.astro/`, `test-results/` (hasil generate)
- `public/cv/*` (disediakan pemilik)
