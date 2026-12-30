<div align="center">

<img src="public/favicon.svg" width="88" alt="Logo Tenax">

# Tenax

**Pencatat latihan gym yang ringan, bisa dipakai offline, tanpa akun.**

### [Buka aplikasinya](https://akukuat17.github.io/tenax/)

</div>

![Tampilan Beranda, Riwayat, Progres, dan Koleksi Benda](docs/tampilan.png)

## Tentang

*Tenax* berasal dari bahasa Latin, artinya "menggenggam erat" atau gigih. Aplikasi ini membantu kamu mencatat setiap set, melihat perkembangan, dan menjaga konsistensi latihan. Semua data tersimpan di perangkatmu sendiri, tanpa server.

## Fitur

- **Catat sesi latihan:** tipe set, data latihan sebelumnya, dan timer istirahat.
- **60+ gerakan** dengan filter, pencarian, animasi 3D, dan gerakan buatan sendiri.
- **Rutinitas dan split siap pakai:** PPL x UL, Upper Lower, Anterior Posterior, FBEOD, Bro Split, dan Arnold Split.
- **Riwayat dan progres:** kalender, grafik, estimasi 1RM, dan deteksi rekor otomatis.
- **Streak harian** dengan jatah rest 2 hari dan peringatan jam 10 malam.
- **Perbandingan benda:** total angkatanmu setara berapa mobil, gajah, atau paus.
- **Kartu bagikan** ukuran 9:16 dan 1:1, bisa pakai foto sendiri.
- **Tema:** mode gelap/terang serta warna aksen, ikon, dan latar pilihanmu.
- **Dua bahasa:** Indonesia dan Inggris.
- **Cadangan data:** ekspor JSON/CSV dan impor JSON.

## Pasang di HP

| Perangkat | Cara |
|---|---|
| Android | Buka di Chrome, menu ⋮, **Instal aplikasi** |
| iPhone | Buka di Safari, **Bagikan**, **Tambah ke Layar Utama** |

Setelah terpasang, aplikasi bisa dibuka tanpa internet.

## Privasi

Tidak ada akun, iklan, atau pelacak. Data latihan hanya ada di browser perangkatmu, jadi **ekspor cadangan secara berkala**: menghapus data browser juga menghapus riwayat latihan.

Notifikasi pengingat streak hanya muncul selama aplikasi masih terbuka.

## Teknologi

React, TypeScript, Vite, Tailwind CSS, Recharts, three.js, dan PWA.

## Menjalankan di komputer

Butuh Node.js 22 atau lebih baru.

```bash
git clone https://github.com/akukuat17/tenax.git
cd tenax
npm install
npm run dev       # pengembangan
npm test          # tes otomatis
npm run build     # cek tipe dan build produksi
npm run preview   # coba hasil build, termasuk mode offline
```

Untuk mencoba tanpa mengisi data sendiri, ketuk **Muat data contoh** di Beranda.

Setiap push ke `main` otomatis dites, dibuild, dan dipublikasikan ke GitHub Pages.

## Kredit

- Animasi 3D: [talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises), lisensi MIT.
- Font Plus Jakarta Sans (SIL OFL).
- Ikon Material Symbols (Apache 2.0).
