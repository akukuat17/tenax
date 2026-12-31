// Membuat docs/PANDUAN.md dan docs/Panduan-Tenax.docx dari satu sumber isi.
// Jalankan: npm install --no-save docx && node scripts/buat-panduan.cjs
const fs = require('fs')
const path = require('path')
const d = require('docx')

const docs = path.join(__dirname, '..', 'docs')
const APK = 'https://github.com/akukuat17/tenax/releases/latest/download/tenax.apk'
const WEB = 'https://akukuat17.github.io/tenax/'

// [judul, gambar, isi]; isi: teks biasa, { steps: [] } bernomor, atau { list: [] } berpoin.
const SECTIONS = [
  ['Memasang aplikasi', null, [
    'Android (APK):',
    { steps: [`Buka tautan ini di HP: ${APK}`, 'Ketuk berkas tenax.apk yang sudah terunduh.', 'Kalau diminta, izinkan pemasangan dari sumber tidak dikenal.', 'Ketuk Instal, lalu Buka.'] },
    `iPhone atau tanpa memasang APK: buka ${WEB} di Safari atau Chrome, lalu pilih Tambah ke Layar Utama atau Instal aplikasi.`,
    'Data di APK terpisah dari data di versi web. Untuk memindahkannya, pakai Ekspor JSON lalu Impor Data.',
  ]],
  ['Pertama kali dibuka', 'tutorial', [
    'Tutorial singkat muncul sekali. Ketuk Lanjut untuk membacanya atau Lewati. Untuk melihatnya lagi: Profil, lalu Lihat tutorial lagi.',
    'Mau melihat-lihat dulu? Ketuk Muat data contoh di Beranda. Data contoh bisa dihapus lagi kapan saja lewat Hapus data contoh.',
  ]],
  ['Beranda', 'beranda', [
    { list: ['Ringkasan minggu ini atau minggu lalu: sesi, volume, waktu aktif, dan streak.', 'Target mingguan bisa diatur sesuai jadwalmu (1 sampai 14 sesi).', 'Rekomendasi split: PPL x UL, Upper Lower, Anterior Posterior, FBEOD, Bro Split, Arnold Split, dan Peregangan.', 'Tiga latihan terakhir.'] },
  ]],
  ['Daftar gerakan', 'latihan', [
    'Menu Latihan berisi 684 gerakan. Cari lewat nama, otot, atau alat, atau saring dengan tombol otot (termasuk Peregangan). Tombol Tambah dipakai untuk membuat gerakan sendiri.',
  ]],
  ['Animasi gerakan', 'animasi', [
    'Ketuk satu gerakan untuk melihat animasi 3D, otot yang bekerja, dan kesalahan umum. Geser untuk memutar.',
    'Animasi butuh internet saat pertama kali dibuka, sesudah itu tersimpan di HP.',
  ]],
  ['Rutinitas', 'rutinitas', [
    { list: ['Buat Baru: susun nama, gerakan, set, repetisi, dan waktu istirahat.', 'Ambil dari rekomendasi: pilih split, lihat isinya, lalu Mulai Latihan, Ubah, atau Salin.', 'Rutinitas milikmu bisa diubah, diduplikat, atau dihapus.'] },
  ]],
  ['Mencatat latihan', 'sesi', [
    { steps: ['Tekan tombol + di bawah, pilih Mulai latihan kosong atau salah satu rutinitas.', 'Isi beban dan repetisi (atau detik) tiap set. Ketuk angka sebelumnya untuk menyalinnya.', 'Centang set yang sudah selesai. Timer istirahat jalan sendiri.', 'Pakai Tambah set atau Tambah latihan bila perlu.', 'Ketuk Selesai Latihan. Hanya set yang dicentang yang disimpan.'] },
    'Tipe set: Normal, Pemanasan, Drop set, atau Gagal. Rekor baru diberi tahu otomatis.',
  ]],
  ['Riwayat', 'riwayat', ['Lihat latihan lewat Kalender atau Daftar. Dari detail latihan kamu bisa mengubah, menghapus, atau membagikan sesi.']],
  ['Progres', 'progres', ['Grafik estimasi 1RM, beban maksimal, dan volume per gerakan, lengkap dengan rekor pribadi. Pilih rentang 1 bulan, 3 bulan, atau 1 tahun.']],
  ['Statistik dan distribusi otot', 'tubuh', [
    'Profil, lalu Statistik. Ada peta otot 7 hari, set per otot, distribusi (grafik dan tubuh 3D), gerakan utama, dan laporan bulanan. Warna pada model menunjukkan otot yang dilatih.',
  ]],
  ['Ukuran badan', 'ukuran', ['Profil, lalu Ukuran. Ketuk + untuk mencatat berat dan lingkar tubuh. Semua angka terakhir langsung tampil; ketuk satu baris untuk melihat grafiknya.']],
  ['Kartu bagikan', 'bagikan', ['Sesudah latihan, ketuk Bagikan. Geser untuk memilih kartu, atur rasio 9:16 atau 1:1 dan gaya Gelap, Terang, atau Bening, lalu Bagikan, Unduh, atau Salin Teks.']],
  ['Tampilan dan animasi offline', 'tampilan', [
    'Profil, lalu Tampilan:',
    { list: ['Mode gelap atau terang.', 'Model tubuh pria atau wanita.', 'Unduh semua: simpan seluruh animasi (sekitar 180 MB per model, sebaiknya pakai Wi-Fi).', 'Ikon aplikasi: barbel atau panah. Di Android berganti setelah aplikasi ditutup atau diminimalkan.', 'Warna aksen, ikon, dan latar.'] },
  ]],
  ['Streak dan pengingat', 'pengingat', [
    { list: ['Streak bertambah tiap hari kamu latihan.', 'Libur 1 sampai 2 hari dihitung rest, streak tidak putus.', 'Kalau jatah rest habis, pengingat muncul jam 22.00.', 'Matikan di Profil, Pengingat Streak, pilih Tidak.', 'Kalau dinyalakan, ketuk Aktifkan pada Izin Notifikasi.'] },
    'Di APK pengingat tetap muncul walau aplikasi ditutup. Di versi web hanya selama aplikasi terbuka.',
  ]],
  ['Cadangan data', 'profil', [
    'Semua data hanya tersimpan di HP. Menghapus aplikasi atau data browser juga menghapus riwayat, jadi cadangkan secara berkala.',
    { list: ['Ekspor JSON: seluruh data.', 'Ekspor CSV: riwayat latihan saja.', 'Impor Data: memulihkan dari berkas. Data yang sama akan ditimpa.'] },
  ]],
  ['Kalau ada masalah', null, [
    { list: ['Animasi tidak muncul: sambungkan internet lalu buka gerakannya lagi.', 'Notifikasi tidak muncul: izinkan notifikasi dan "Alarm & pengingat" di setelan HP.', 'APK tidak bisa dipasang: izinkan pemasangan dari sumber tidak dikenal.', 'Memperbarui: unduh APK terbaru lalu pasang di atas yang lama.'] },
  ]],
]

const INTRO = 'Tenax adalah pencatat latihan gym tanpa akun. Panduan ini menjelaskan cara memakainya.'

// --- Markdown
const md = ['# Panduan Pengguna Tenax', '', INTRO, '']
SECTIONS.forEach(([title, image, body], i) => {
  md.push(`## ${i + 1}. ${title}`, '')
  if (image) md.push(`<img src="layar/${image}.jpg" width="260" alt="${title}">`, '')
  for (const part of body) {
    if (typeof part === 'string') md.push(part)
    else (part.steps || part.list).forEach((t, n) => md.push(`${part.steps ? `${n + 1}.` : '-'} ${t}`))
    md.push('')
  }
})
fs.writeFileSync(path.join(docs, 'PANDUAN.md'), md.join('\n'))

// --- Word
const numbering = []
const para = (text, extra) => new d.Paragraph({ text, ...extra })
const picture = (name) =>
  new d.Paragraph({
    alignment: d.AlignmentType.CENTER,
    spacing: { after: 0 },
    children: [new d.ImageRun({ type: 'jpg', data: fs.readFileSync(path.join(docs, 'layar', `${name}.jpg`)), transformation: { width: 175, height: 379 }, altText: { name, title: name, description: `Layar ${name}` } })],
  })
const level = (reference, format, text) => ({ reference, levels: [{ level: 0, format, text, alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] })
numbering.push(level('poin', d.LevelFormat.BULLET, '•'))

const children = [para('Panduan Pengguna Tenax', { heading: d.HeadingLevel.TITLE }), para(INTRO)]
const none = { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' }
const line = { style: d.BorderStyle.SINGLE, size: 4, color: 'E2E8F0' }
const cell = (width, content) => new d.TableCell({ width: { size: width, type: d.WidthType.DXA }, margins: { top: 160, bottom: 160, left: 0, right: 160 }, children: content })

SECTIONS.forEach(([title, image, body], i) => {
  const content = [para(`${i + 1}. ${title}`, { heading: d.HeadingLevel.HEADING_1 })]
  body.forEach((part, p) => {
    if (typeof part === 'string') return content.push(para(part))
    let reference = 'poin'
    if (part.steps) {
      reference = `langkah-${i}-${p}`
      numbering.push(level(reference, d.LevelFormat.DECIMAL, '%1.'))
    }
    for (const t of part.steps || part.list) content.push(para(t, { numbering: { reference, level: 0 } }))
  })
  if (!image) return children.push(...content)
  // Teks di kiri, gambar layar di kanan; satu bagian tidak dipecah antar halaman.
  children.push(
    new d.Table({
      width: { size: 9638, type: d.WidthType.DXA },
      columnWidths: [6638, 3000],
      borders: { top: line, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
      rows: [new d.TableRow({ cantSplit: true, children: [cell(6638, content), cell(3000, [picture(image)])] })],
    }),
  )
})

const heading = (size, extra) => ({ run: { font: 'Arial', size, bold: true, color: 'C2410C' }, paragraph: { keepNext: true, ...extra } })
const doc = new d.Document({
  numbering: { config: numbering },
  styles: {
    default: {
      document: { run: { font: 'Arial', size: 22 }, paragraph: { spacing: { after: 100, line: 264, lineRule: 'auto' } } },
      title: heading(44, { spacing: { before: 0, after: 160 } }),
      heading1: heading(28, { spacing: { before: 120, after: 120 } }),
    },
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: { default: new d.Footer({ children: [new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [new d.TextRun({ children: [d.PageNumber.CURRENT] })] })] }) },
    children,
  }],
})
d.Packer.toBuffer(doc).then((buffer) => fs.writeFileSync(path.join(docs, 'Panduan-Tenax.docx'), buffer))
