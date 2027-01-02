// Membuat docs/PANDUAN.md dan docs/Panduan-Tenax.docx dari satu sumber isi.
// Jalankan: npm install --no-save docx && node scripts/buat-panduan.cjs
const fs = require('fs')
const path = require('path')
const d = require('docx')

const docs = path.join(__dirname, '..', 'docs')
const panel = path.join(docs, 'panel')
const sizes = JSON.parse(fs.readFileSync(path.join(panel, 'ukuran.json')))
const APK = 'https://github.com/akukuat17/tenax/releases/latest/download/tenax.apk'
const WEB = 'https://akukuat17.github.io/tenax/'
const ORANGE = 'F97316'
const DARK = '161616'

// art: gambar bertanda di docs/panel; steps: nomornya sama dengan penanda di gambar.
const PAGES = [
  { title: 'Pasang aplikasi', sub: 'Android memakai APK, iPhone memakai versi web.', steps: [
    ['Android: buka tautan di HP', APK], ['Ketuk berkas tenax.apk', 'Ada di folder Unduhan atau di notifikasi.'], ['Izinkan pemasangan', 'Kalau diminta, nyalakan "Izinkan dari sumber ini".'], ['Ketuk Instal, lalu Buka', 'Tutorial singkat muncul sekali.'],
    ['iPhone: buka di Safari', WEB], ['Ketuk Bagikan, lalu Tambah ke Layar Utama', 'Buka Tenax dari ikonnya.'],
  ], tip: 'Data di APK dan di versi web terpisah. Pindahkan dengan Ekspor JSON lalu Impor Data.' },
  { title: 'Kenali menu', sub: 'Lima tombol di bagian bawah layar.', art: 'menu', steps: [
    ['Beranda', 'Ringkasan minggu ini, streak, dan rekomendasi program.'], ['Latihan', 'Daftar 684 gerakan dan rutinitasmu.'], ['Tombol +', 'Mulai latihan, atau kembali ke latihan yang sedang jalan.'], ['Riwayat', 'Latihan yang sudah selesai dan grafik progres.'], ['Profil', 'Statistik, ukuran badan, tampilan, dan cadangan data.'],
  ], tip: 'Baru mencoba? Ketuk Muat data contoh di Beranda. Data contoh bisa dihapus lagi.' },
  { title: 'Mulai latihan', sub: 'Dari nol atau dari rutinitas.', art: 'mulai', steps: [
    ['Ketuk tombol +', 'Halaman Mulai Latihan terbuka.'], ['Mulai latihan kosong', 'Gerakan ditambahkan sendiri sambil latihan.'], ['Atau pilih rutinitas', 'Isinya terbuka dulu. Ubah kalau perlu, lalu ketuk Mulai Latihan.'],
  ] },
  { title: 'Catat tiap set', sub: 'Isi, lalu centang.', art: 'set', steps: [
    ['Nomor set', 'Ketuk untuk memilih tipe: Normal, Pemanasan, Drop set, atau Gagal.'], ['Sebelumnya', 'Hasil sesi lalu. Ketuk untuk menyalinnya.'], ['Beban (kg)', 'Ketuk kotaknya lalu ketik angkanya.'], ['Repetisi', 'Untuk gerakan tahan, kolom ini berisi detik.'], ['Centang', 'Set tersimpan. Timer istirahat muncul di bawah: −15, +15, atau Lewati.'], ['Tambah set', 'Menambah satu baris set baru.'],
  ], tip: 'Hanya set yang dicentang yang masuk riwayat.' },
  { title: 'Kurangi atau hapus set', sub: 'Misalnya rencana 4 set, hari ini cukup 3.', art: 'hapus', steps: [
    ['Ketuk nomor set', 'Pilih nomor set yang mau dibuang, di kolom paling kiri.'], ['Pilih "Hapus set…"', 'Ada di urutan paling bawah pada daftar.'], ['Ketuk Hapus', 'Set hilang dan nomor set lain menyesuaikan.'],
  ], tip: 'Set yang tidak dicentang juga tidak disimpan, jadi boleh dibiarkan saja. Untuk mengurangi set di rutinitas secara tetap, lihat "Atur set dan repetisi".' },
  { title: 'Ganti, urutkan, hapus gerakan', sub: 'Alat dipakai orang? Ganti saja.', art: 'gerakan', steps: [
    ['Ganti', 'Ketuk ⇄, lalu ketuk gerakan pengganti. Daftarnya disaring ke otot yang sama.'], ['Naik atau turun', 'Tombol panah mengubah urutan gerakan.'], ['Hapus gerakan', 'Tombol tempat sampah, lalu konfirmasi.'], ['Lihat instruksi', 'Animasi 3D dan cara melakukan gerakan.'], ['Atur waktu istirahat', 'Ketuk tulisannya, lalu pakai − dan +.'],
  ], tip: 'Gerakan yang sudah punya set tercentang akan minta konfirmasi sebelum diganti, karena set itu dihapus.' },
  { title: 'Selesaikan latihan', sub: 'Simpan, beri nama, atau buang.', art: 'selesai', steps: [
    ['Tambah latihan', 'Menambah gerakan ke sesi ini.'], ['Selesai Latihan', 'Ketuk, lalu konfirmasi. Sesi tersimpan di Riwayat.'], ['Nama sesi', 'Buka lewat tombol tiga titik di kanan atas.'], ['Buang sesi', 'Membatalkan latihan tanpa menyimpan.'],
  ] },
  { title: 'Buka dan ubah program', sub: 'PPL x UL, Upper Lower, Anterior Posterior, FBEOD, Bro, Arnold.', art: 'rekomendasi', steps: [
    ['Ubah isinya', 'Ketuk ⇄ untuk ganti, tempat sampah untuk membuang, − dan + untuk set dan repetisi.'], ['Mulai Latihan', 'Langsung berlatih dengan daftar ini.'], ['Ubah', 'Layar lengkap: nama, waktu istirahat, dan urutan.'], ['Salin', 'Simpan ke rutinitasmu.'],
  ], tip: 'Berlaku untuk rutinitasmu dan rekomendasi. Rutinitasmu langsung tersimpan; rekomendasi baru tersimpan setelah disalin.' },
  { title: 'Atur set dan repetisi', sub: 'Di layar buat atau ubah rutinitas.', art: 'editor', steps: [
    ['Kurangi set', 'Ketuk − sekali untuk turun satu set.'], ['Tambah set', 'Ketuk + untuk naik satu set.'], ['Repetisi minimum', 'Bisa diketik langsung.'], ['Repetisi maksimum', 'Sama dengan minimum berarti tanpa rentang.'], ['Istirahat', 'Dalam detik.'], ['Ganti gerakan', 'Pilih gerakan lain di posisi yang sama.'], ['Keluarkan', 'Menghapus gerakan dari rutinitas.'],
  ], tip: 'Ketuk Simpan rutinitas di bagian bawah, kalau tidak perubahan hilang.' },
  { title: 'Riwayat dan progres', sub: 'Lihat apa yang sudah dikerjakan.', art: 'riwayat', steps: [
    ['Kalender', 'Tanggal latihan ditandai.'], ['Daftar', 'Semua sesi berurutan. Ketuk satu untuk mengubah atau menghapus.'], ['Pilih gerakan', 'Grafik 1RM, beban maksimal, dan volume.'],
  ] },
  { title: 'Statistik dan ukuran badan', sub: 'Keduanya ada di Profil.', art: 'statistik', steps: [
    ['Distribusi tubuh', 'Model 3D menunjukkan otot yang dilatih.'], ['Catat ukuran', 'Ketuk +, isi berat dan lingkar tubuh, lalu Simpan.'],
  ] },
  { title: 'Bagikan hasil latihan', sub: 'Buka dari layar selesai atau detail riwayat.', art: 'bagikan', steps: [
    ['Ganti kartu', 'Panah atau geser untuk melihat desain lain.'], ['Rasio', '9:16 untuk story, 1:1 untuk feed.'], ['Gaya', 'Gelap, Terang, atau Bening.'], ['Bagikan', 'Di sebelahnya ada Unduh, Salin Teks, dan Foto Latar.'],
  ], tip: 'Ketuk gambarnya untuk menggeser dan mengubah ukuran hasil. Unduh menyimpan kartu yang sedang tampil. Gaya Bening lebih baik diunduh, karena WhatsApp mengisi bagian tembus pandang jadi putih.' },
  { title: 'Ubah tampilan', sub: 'Profil, lalu Tampilan.', art: 'tampilan', steps: [
    ['Mode', 'Gelap atau terang.'], ['Model tubuh', 'Pria atau wanita.'], ['Ikon aplikasi', 'Barbel atau panah. Di Android berganti setelah aplikasi diminimalkan.'], ['Unduh semua', 'Animasi bisa dibuka tanpa internet. Sekitar 180 MB, pakai Wi-Fi.'],
  ], tip: 'Warna aksen, ikon, dan latar ada di bagian bawah halaman Tampilan.' },
  { title: 'Streak dan pengingat', sub: 'Streak bertambah tiap hari kamu latihan.', art: 'pengingat', steps: [
    ['Matikan pengingat', 'Di Pengingat Streak, pilih Tidak.'], ['Izin notifikasi', 'Saat pengingat menyala, ketuk Aktifkan.'],
  ], tip: 'Libur 1 sampai 2 hari dihitung rest. Kalau jatah habis, pengingat muncul jam 22.00.' },
  { title: 'Cadangkan data', sub: 'Data hanya ada di HP-mu.', art: 'cadangan', steps: [
    ['Ekspor JSON', 'Cadangan seluruh data. Simpan di Drive atau kirim ke dirimu sendiri.'], ['Ekspor CSV', 'Riwayat latihan saja, bisa dibuka di Excel.'], ['Impor Data', 'Memulihkan dari berkas cadangan. Data yang sama ditimpa.'],
  ], tip: 'Menghapus aplikasi juga menghapus riwayat. Cadangkan secara berkala.' },
  { title: 'Kalau ada masalah', sub: 'Cek ini dulu.', steps: [
    ['Animasi tidak muncul', 'Sambungkan internet lalu buka gerakannya lagi.'], ['Notifikasi tidak muncul', 'Izinkan notifikasi dan "Alarm & pengingat" di setelan HP.'], ['APK tidak bisa dipasang', 'Izinkan pemasangan dari sumber tidak dikenal.'], ['Mau versi terbaru', 'Unduh APK terbaru lalu pasang di atas yang lama.'], ['Ikon di layar utama hilang setelah update', 'Tambahkan lagi dari daftar aplikasi. Data tetap ada.'],
  ] },
]
const no = (i) => String(i + 1).padStart(2, '0')
const pageNo = (i) => i + 2 // halaman 1 berisi daftar isi

// --- Markdown
const md = ['<img src="sampul.jpg" width="320" alt="Sampul buku panduan Tenax">', '', '# Panduan Pengguna Tenax', '']
PAGES.forEach((p, i) => {
  md.push(`## ${i + 1}. ${p.title}`, '', p.sub, '')
  if (p.art) md.push(`<img src="panel/cara-${p.art}.jpg" width="${sizes[p.art][0] > 1000 ? 520 : 280}" alt="${p.title}">`, '')
  p.steps.forEach(([a, b], n) => md.push(`${n + 1}. **${a}.** ${b}`))
  if (p.tip) md.push('', `> ${p.tip}`)
  md.push('')
})
fs.writeFileSync(path.join(docs, 'PANDUAN.md'), md.join('\n'))

// --- Word
const WIDTH = 9638
const none = { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' }
const borders = { top: none, bottom: none, left: none, right: none }
const noBorders = { ...borders, insideHorizontal: none, insideVertical: none }
const run = (text, extra) => new d.TextRun({ text, ...extra })
const par = (children, extra) => new d.Paragraph({ children, spacing: { after: 0 }, ...extra })
const cell = (width, children, extra) => new d.TableCell({ width: { size: width, type: d.WidthType.DXA }, borders, children, ...extra })
const fill = (color) => ({ fill: color, type: d.ShadingType.CLEAR, color: 'auto' })
const table = (widths, rows, extra) => new d.Table({ width: { size: widths.reduce((a, b) => a + b), type: d.WidthType.DXA }, columnWidths: widths, borders: noBorders, rows, ...extra })
const row = (cells) => new d.TableRow({ cantSplit: true, children: cells })
const gap = (after = 200) => new d.Paragraph({ spacing: { after, before: 0, line: 240 }, children: [] })
const image = (file, type, width, height, name) => new d.ImageRun({ type, data: fs.readFileSync(path.join(docs, file)), transformation: { width, height }, altText: { name, title: name, description: name } })

// Judul halaman: blok nomor oranye di samping blok judul gelap.
const header = (i, p) => table([1300, WIDTH - 1300], [row([
  cell(1300, [par([run(no(i), { bold: true, size: 48, color: 'FFFFFF' })], { alignment: d.AlignmentType.CENTER })], { shading: fill(ORANGE), verticalAlign: d.VerticalAlign.CENTER }),
  cell(WIDTH - 1300, [
    new d.Paragraph({ heading: d.HeadingLevel.HEADING_1, children: [run(p.title)] }),
    par([run(p.sub, { color: 'C9C9CE', size: 20 })]),
  ], { shading: fill(DARK), margins: { top: 180, bottom: 180, left: 260, right: 160 } }),
])])

const stepTable = (steps, width) => table([620, width - 620], steps.map(([a, b], n) => row([
  cell(620, [table([440], [row([cell(440, [par([run(String(n + 1), { bold: true, color: 'FFFFFF' })], { alignment: d.AlignmentType.CENTER })], { shading: fill(ORANGE), margins: { top: 50, bottom: 50, left: 0, right: 0 } })])]), par([])], { margins: { top: 100, bottom: 60, left: 0, right: 0 } }),
  cell(width - 620, [par([run(a, { bold: true, size: 23 })]), par([run(b, { color: '4B5563', size: 20 })])], { margins: { top: 100, bottom: 100, left: 60, right: 60 } }),
])))

const tip = (text, width) => table([width], [row([cell(width, [par([run('TIPS', { bold: true, size: 18, color: ORANGE })]), par([run(text, { size: 20 })])], {
  shading: fill('FFF1E6'), borders: { ...borders, left: { style: d.BorderStyle.SINGLE, size: 36, color: ORANGE } }, margins: { top: 140, bottom: 140, left: 220, right: 220 },
})])])

const body = (p) => {
  if (!p.art) return [stepTable(p.steps, WIDTH), ...(p.tip ? [gap(), tip(p.tip, WIDTH)] : [])]
  const [w, h] = sizes[p.art]
  const file = `panel/cara-${p.art}.jpg`
  if (w > 1000) {
    const width = 540
    return [par([image(file, 'jpg', width, Math.round((width * h) / w), p.title)], { alignment: d.AlignmentType.CENTER }), gap(160), stepTable(p.steps, WIDTH), ...(p.tip ? [gap(), tip(p.tip, WIDTH)] : [])]
  }
  const height = Math.min(730, Math.round((300 * h) / w))
  const right = 4838
  return [table([WIDTH - right, right], [row([
    cell(WIDTH - right, [par([image(file, 'jpg', Math.round((height * w) / h), height, p.title)])]),
    cell(right, [stepTable(p.steps, right), ...(p.tip ? [gap(), tip(p.tip, right)] : []), par([])]),
  ])])]
}

const children = [
  par([image('panel/banner.jpg', 'jpg', 642, 300, 'Catat latihan, lihat progres')]),
  gap(),
  new d.Paragraph({ heading: d.HeadingLevel.TITLE, children: [run('Daftar isi')] }),
  table([900, WIDTH - 1900, 1000], PAGES.map((p, i) => row([
    cell(900, [par([run(no(i), { bold: true, color: ORANGE, size: 22 })])], { margins: { top: 45, bottom: 45 } }),
    cell(WIDTH - 1900, [par([new d.InternalHyperlink({ anchor: `bab${i}`, children: [run(p.title, { size: 22 })] })])], { margins: { top: 45, bottom: 45 }, borders: { ...borders, bottom: { style: d.BorderStyle.SINGLE, size: 4, color: 'E5E7EB' } } }),
    cell(1000, [par([run(String(pageNo(i)), { color: '6B7280', size: 22 })], { alignment: d.AlignmentType.RIGHT })], { margins: { top: 45, bottom: 45 } }),
  ]))),
]
PAGES.forEach((p, i) => {
  children.push(new d.Paragraph({ pageBreakBefore: true, spacing: { after: 0 }, children: [new d.Bookmark({ id: `bab${i}`, children: [] })] }), header(i, p), gap(240), ...body(p))
})

// Sampul: gambar satu halaman penuh (A4), tanpa margin dan nomor halaman.
const A4 = { width: 11906, height: 16838 }
const cover = (name, description) => ({
  properties: { page: { size: A4, margin: { top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 } } },
  headers: { default: new d.Header({ children: [new d.Paragraph({})] }) },
  footers: { default: new d.Footer({ children: [new d.Paragraph({})] }) },
  children: [par([new d.ImageRun({
    type: 'jpg', data: fs.readFileSync(path.join(docs, `${name}.jpg`)), transformation: { width: 794, height: 1123 },
    floating: { horizontalPosition: { relative: d.HorizontalPositionRelativeFrom.PAGE, offset: 0 }, verticalPosition: { relative: d.VerticalPositionRelativeFrom.PAGE, offset: 0 }, behindDocument: true },
    altText: { name, title: name, description },
  })])],
})

const heading = (size, color) => ({ run: { font: 'Arial', size, bold: true, color }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } })
const doc = new d.Document({
  styles: {
    default: {
      document: { run: { font: 'Arial', size: 22 }, paragraph: { spacing: { after: 100, line: 259, lineRule: 'auto' } } },
      title: heading(40, DARK),
      heading1: heading(34, 'FFFFFF'),
    },
  },
  sections: [cover('sampul', 'Sampul: Buku Panduan Tenax'), {
    properties: { page: { size: A4, margin: { top: 1134, bottom: 850, left: 1134, right: 1134 }, pageNumbers: { start: 1 } } },
    headers: { default: new d.Header({ children: [new d.Paragraph({
      border: { bottom: { style: d.BorderStyle.SINGLE, size: 12, color: ORANGE, space: 6 } },
      children: [image('panel/kop.png', 'png', 140, 20, 'Logo Tenax')],
    })] }) },
    footers: { default: new d.Footer({ children: [new d.Paragraph({ children: [
      new d.TextRun({ children: [d.PageNumber.CURRENT], bold: true, color: ORANGE }),
      run('   Buku Panduan Tenax', { color: '6B7280', size: 18 }),
    ] })] }) },
    children,
  }, cover('sampul-belakang', 'Sampul belakang: tautan unduhan Tenax')],
})
d.Packer.toBuffer(doc).then((buffer) => fs.writeFileSync(path.join(docs, 'Panduan-Tenax.docx'), buffer))
