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
- **680+ gerakan (termasuk peregangan), model pria dan wanita** dengan filter, pencarian, animasi 3D, dan gerakan buatan sendiri. Animasi diunduh saat pertama dibuka lalu disimpan di perangkat (atau unduh semuanya lewat Profil → Tampilan), jadi aplikasinya kecil.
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

### APK Android

[Unduh tenax.apk](https://github.com/akukuat17/tenax/releases/latest/download/tenax.apk), buka berkasnya di HP, lalu izinkan pemasangan dari sumber ini. Semua isi aplikasi sudah ada di dalam APK, jadi pemakaian pertama pun tidak butuh internet. Versi baru dipasang dengan mengunduh APK terbaru.

Data APK terpisah dari versi web. Untuk pindah, ekspor JSON di versi web lalu impor di APK.

## Privasi

Tidak ada akun, iklan, atau pelacak. Data latihan hanya ada di browser perangkatmu, jadi **ekspor cadangan secara berkala**: menghapus data browser juga menghapus riwayat latihan.

Pengingat streak di APK tetap muncul walau aplikasi ditutup. Di versi web, hanya selama aplikasi masih terbuka.

## Teknologi

React, TypeScript, Vite, Tailwind CSS, Recharts, three.js, PWA, dan Capacitor.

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

## Membangun APK

APK dibangun di GitHub: tab **Actions**, **APK Android**, **Run workflow**. Hasilnya muncul di **Releases**. Perlu dua secret di repo: `KEYSTORE_BASE64` dan `KEYSTORE_PASSWORD` (kunci tanda tangan, jangan pernah di-commit).

## Kredit

- Animasi 3D: [talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises), lisensi MIT.
- Font Plus Jakarta Sans (SIL OFL).
- Ikon Material Symbols (Apache 2.0).
