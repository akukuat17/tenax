<div align="center">

<img src="public/favicon.svg" width="112" alt="Ikon Tenax, desain barbel">&nbsp;&nbsp;
<img src="public/favicon-panah.svg" width="112" alt="Ikon Tenax, desain panah">

# Tenax

**Pencatat latihan gym: ringan, tanpa akun, tanpa iklan.**
684 gerakan dengan animasi 3D, model pria dan wanita.

[![Unduh APK](https://img.shields.io/badge/Unduh_APK-Android-f97316?style=for-the-badge&logo=android&logoColor=white)](https://github.com/akukuat17/tenax/releases/latest/download/tenax.apk)
[![Buka versi web](https://img.shields.io/badge/Buka-versi_web-1f2937?style=for-the-badge&logo=googlechrome&logoColor=white)](https://akukuat17.github.io/tenax/)

**[Panduan pengguna](docs/PANDUAN.md)** · **[Unduh manual book (.docx)](docs/Panduan-Tenax.docx?raw=true)**

</div>

---

<p align="center">
  <img src="docs/layar/beranda.jpg" width="24%" alt="Beranda">
  <img src="docs/layar/sesi.jpg" width="24%" alt="Sesi latihan">
  <img src="docs/layar/animasi.jpg" width="24%" alt="Animasi 3D">
  <img src="docs/layar/tubuh.jpg" width="24%" alt="Distribusi otot">
</p>
<p align="center">
  <img src="docs/layar/rutinitas.jpg" width="24%" alt="Rutinitas">
  <img src="docs/layar/progres.jpg" width="24%" alt="Progres">
  <img src="docs/layar/ukuran.jpg" width="24%" alt="Ukuran badan">
  <img src="docs/layar/bagikan.jpg" width="24%" alt="Kartu bagikan">
</p>

## Fitur

| | |
|---|---|
| **Catat latihan** | Tipe set, data sesi sebelumnya, timer istirahat, deteksi rekor |
| **Gerakan** | 684 gerakan termasuk peregangan, animasi 3D, kesalahan umum, gerakan buatan sendiri |
| **Rutinitas** | PPL x UL, Upper Lower, Anterior Posterior, FBEOD, Bro Split, Arnold Split, atau susun sendiri |
| **Progres** | Kalender, grafik, estimasi 1RM, peta otot 3D, ukuran badan |
| **Motivasi** | Streak harian, target mingguan, perbandingan benda, kartu bagikan |
| **Tampilan** | Dua pilihan ikon, gelap/terang, warna tema, model pria/wanita, Indonesia/Inggris |
| **Data** | Tersimpan di perangkat, ekspor JSON/CSV, impor JSON |

## Pasang di HP

**Android:** ketuk **Unduh APK** di atas, buka berkasnya, izinkan pemasangan dari sumber ini, lalu **Instal**.

**iPhone:** buka [versi web](https://akukuat17.github.io/tenax/) di Safari, **Bagikan**, **Tambah ke Layar Utama**.

> Animasi 3D diunduh saat pertama dibuka lalu disimpan di perangkat, jadi aplikasinya kecil. Untuk dipakai penuh tanpa internet: **Profil → Tampilan → Unduh semua** (sekitar 180 MB per model).

## Privasi

Tidak ada akun, iklan, atau pelacak, dan data latihan tidak dikirim ke mana pun. Internet hanya dipakai untuk mengunduh animasi dari GitHub. **Cadangkan data secara berkala:** menghapus aplikasi atau data browser juga menghapus riwayat.

## Untuk pengembang

React, TypeScript, Vite, Tailwind CSS, Recharts, three.js, PWA, dan Capacitor. Butuh Node.js 22 atau lebih baru.

```bash
git clone https://github.com/akukuat17/tenax.git
cd tenax
npm install
npm run dev       # pengembangan
npm test          # tes otomatis
npm run build     # cek tipe dan build produksi
```

- Push ke `main` otomatis dites dan dipublikasikan ke GitHub Pages.
- APK: tab **Actions → APK Android → Run workflow**. Perlu secret `KEYSTORE_BASE64` dan `KEYSTORE_PASSWORD`.
- Manual book dibuat ulang dengan `npm install --no-save docx && node scripts/buat-panduan.cjs`.

## Kredit

- Animasi 3D: [talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises), lisensi MIT ([salinan lisensi](public/lisensi-animasi.txt)).
- Font Plus Jakarta Sans (SIL OFL).
- Ikon Material Symbols (Apache 2.0).
