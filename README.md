# tenax — Pencatat Latihan Gym

Status: **semua 9 tahap versi desain baru selesai** (komponen dasar, navigasi, PWA, latihan, rutinitas, sesi, riwayat, beranda, data contoh, progres, profil & setelan, kartu bagikan, perbandingan benda).
Semua data disimpan di perangkat (localStorage), tanpa akun dan tanpa server.
Daftar benda pembanding dan ilustrasinya ada di `src/data/comparisons.ts`.

## Menjalankan
Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev       # pengembangan
npm test          # tes hitungan, impor/ekspor, dan penyimpanan
npm run build     # cek tipe + build produksi
npm run preview   # coba hasil build, termasuk mode offline
```

Mode offline dan pemasangan aplikasi hanya aktif pada hasil build (`npm run preview`
di `localhost`, atau hosting HTTPS).

## Data contoh 4 minggu
Buka **Beranda**, lalu ketuk **Muat data contoh** (muncul saat riwayat masih kosong).
Data dari versi TEMPA di alamat yang sama dipindahkan otomatis.

## Aset pihak ketiga
- Animasi 3D (`src/vendor/exercise-player`, `public/exercise-data`):
  https://github.com/cihataykas/talktofit-3d-exercises, lisensi MIT.
- Plus Jakarta Sans (SIL OFL) dan Material Symbols (Apache 2.0), dari paket npm.

## Bahasa

Indonesia (bawaan) dan Inggris, diganti di Profil & Setelan. Teks Indonesia adalah kuncinya: `tr('...')` di `src/lib/i18n.ts`, terjemahan Bahasa Inggris di `src/data/en.ts`. `npm test` gagal kalau ada teks yang belum diterjemahkan.

## Online lewat GitHub Pages

Setiap push ke `main` dites, dibuild, lalu dipublikasikan oleh `.github/workflows/deploy.yml`. Di repo: **Settings → Pages → Source: GitHub Actions**.
