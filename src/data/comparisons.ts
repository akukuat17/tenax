import { tr } from '../lib/i18n'
import type { ComparisonItem } from '../types'

/**
 * Daftar benda pembanding, urut dari yang teringan. Ubah di sini untuk menambah atau mengganti.
 * Ilustrasi buatan sendiri, kanvas 64×64, palet sama untuk semua benda.
 */
const O = '#f97316' // warna utama
const D = '#9a3412' // bayangan
const L = '#fed7aa' // terang
const K = '#431407' // detail

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${body}</svg>`
const wheel = (x: number, y: number, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${x}" cy="${y}" r="${r / 2.5}" fill="${L}"/>`
const leg = (x: number, y: number, h: number, w: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2.5}" fill="${fill}"/>`

export const COMPARISONS: ComparisonItem[] = [
  {
    id: 'anjing',
    name: tr('anjing besar'),
    weightKg: 50,
    illustration: svg(
      `<path d="M13 30C8 28 6 22 8 17" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/>` +
        leg(17, 38, 18, 5, D) + leg(37, 38, 18, 5, D) +
        `<rect x="11" y="27" width="35" height="18" rx="9" fill="${O}"/>` +
        leg(12, 38, 18, 5, O) + leg(42, 38, 18, 5, O) +
        `<circle cx="46" cy="22" r="11" fill="${O}"/><rect x="50" y="22" width="12" height="9" rx="4.5" fill="${L}"/>` +
        `<ellipse cx="40" cy="22" rx="4.5" ry="9" fill="${D}"/><circle cx="50" cy="19" r="1.8" fill="${K}"/><circle cx="60" cy="25" r="2.2" fill="${K}"/>`,
    ),
  },
  {
    id: 'panda',
    name: tr('panda'),
    weightKg: 100,
    illustration: svg(
      `<circle cx="18" cy="12" r="7" fill="${K}"/><circle cx="46" cy="12" r="7" fill="${K}"/>` +
        `<ellipse cx="32" cy="45" rx="19" ry="15" fill="${L}"/>` +
        `<ellipse cx="17" cy="52" rx="8" ry="6" fill="${K}"/><ellipse cx="47" cy="52" rx="8" ry="6" fill="${K}"/>` +
        `<circle cx="32" cy="23" r="17" fill="${L}"/>` +
        `<ellipse cx="24" cy="22" rx="5" ry="6" fill="${K}" transform="rotate(30 24 22)"/><ellipse cx="40" cy="22" rx="5" ry="6" fill="${K}" transform="rotate(-30 40 22)"/>` +
        `<circle cx="25" cy="21" r="1.7" fill="#fff"/><circle cx="39" cy="21" r="1.7" fill="#fff"/><ellipse cx="32" cy="30" rx="3" ry="2.2" fill="${K}"/>` +
        `<rect x="40" y="33" width="5" height="22" rx="2" fill="${O}" transform="rotate(20 42 44)"/><ellipse cx="40" cy="43" rx="7" ry="5" fill="${K}"/>`,
    ),
  },
  {
    id: 'piano',
    name: tr('piano'),
    weightKg: 250,
    illustration: svg(
      `<rect x="10" y="10" width="44" height="34" rx="4" fill="${O}"/><rect x="16" y="16" width="32" height="14" rx="2" fill="${D}"/>` +
        leg(10, 42, 15, 6, D) + leg(48, 42, 15, 6, D) +
        `<rect x="6" y="34" width="52" height="11" rx="2" fill="${K}"/><rect x="9" y="36" width="46" height="7" fill="${L}"/>` +
        [15, 21, 31, 37, 43, 51].map((x) => `<rect x="${x - 1.5}" y="36" width="3" height="4" fill="${K}"/>`).join(''),
    ),
  },
  {
    id: 'kuda',
    name: tr('kuda'),
    weightKg: 500,
    illustration: svg(
      `<path d="M13 28C6 29 5 38 6 46" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>` +
        leg(18, 36, 22, 4.5, D) + leg(38, 36, 22, 4.5, D) +
        `<ellipse cx="27" cy="33" rx="18" ry="10" fill="${O}"/>` +
        leg(12, 36, 22, 4.5, O) + leg(43, 36, 22, 4.5, O) +
        `<path d="M34 28L44 9l10 3-6 24z" fill="${O}"/><path d="M42 9C37 15 34 22 32 27" fill="none" stroke="${D}" stroke-width="5" stroke-linecap="round"/>` +
        `<rect x="42" y="7" width="20" height="11" rx="5" fill="${O}" transform="rotate(24 46 12)"/><path d="M45 9l1-7 5 7z" fill="${D}"/>` +
        `<circle cx="51" cy="13" r="1.6" fill="${K}"/>`,
    ),
  },
  {
    id: 'mobil',
    name: tr('mobil kecil'),
    weightKg: 1000,
    illustration: svg(
      `<path d="M5 45V34q0-4 5-5l6-1 7-11q2-3 6-3h11q4 0 7 3l9 11 3 2q3 2 3 6v9q0 3-3 3H8q-3 0-3-3z" fill="${O}"/>` +
        `<path d="M22 28l5-8q1-1 3-1h3v9zM37 19h3q2 0 4 2l6 7H37z" fill="${L}"/>` +
        `<rect x="56" y="35" width="6" height="5" rx="2" fill="${L}"/>` +
        wheel(18, 48, 7) + wheel(47, 48, 7),
    ),
  },
  {
    id: 'badak',
    name: tr('badak'),
    weightKg: 2500,
    illustration: svg(
      leg(16, 40, 17, 7, D) + leg(35, 40, 17, 7, D) +
        `<ellipse cx="25" cy="33" rx="21" ry="15" fill="${O}"/>` +
        leg(8, 40, 17, 7, O) + leg(27, 40, 17, 7, O) +
        `<path d="M36 22q14-2 20 10l6 7q1 9-9 9l-17-4z" fill="${O}"/>` +
        `<path d="M55 33q2-9 7-14 1 11-1 18zM49 27l3-9 4 11z" fill="${L}"/>` +
        `<path d="M40 24l-1-10 9 8z" fill="${D}"/><circle cx="48" cy="34" r="1.8" fill="${K}"/>`,
    ),
  },
  {
    id: 'gajah',
    name: tr('gajah'),
    weightKg: 5000,
    illustration: svg(
      leg(15, 38, 20, 8, D) + leg(31, 38, 20, 8, D) +
        `<ellipse cx="25" cy="29" rx="21" ry="17" fill="${O}"/>` +
        leg(6, 38, 20, 8, O) + leg(23, 38, 20, 8, O) +
        `<circle cx="44" cy="24" r="14" fill="${O}"/>` +
        `<path d="M52 27q8 6 4 18-1 7 5 6" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M49 36q2 9 10 7" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M37 12q-13 0-11 17 2 12 12 8 6-4 5-13-1-11-6-12z" fill="${D}"/><circle cx="50" cy="20" r="1.8" fill="${K}"/>`,
    ),
  },
  {
    id: 'bus',
    name: tr('bus'),
    weightKg: 10000,
    illustration: svg(
      `<rect x="3" y="13" width="58" height="36" rx="7" fill="${O}"/><rect x="3" y="36" width="58" height="4" fill="${D}"/>` +
        [8, 19, 30, 41].map((x) => `<rect x="${x}" y="19" width="9" height="12" rx="2" fill="${L}"/>`).join('') +
        `<rect x="52" y="19" width="9" height="24" rx="2" fill="${L}"/><rect x="56" y="42" width="5" height="4" rx="1" fill="#fff"/>` +
        wheel(15, 49) + wheel(45, 49),
    ),
  },
  {
    id: 'truk',
    name: tr('truk kontainer'),
    weightKg: 25000,
    illustration: svg(
      `<rect x="2" y="13" width="42" height="30" rx="2" fill="${O}"/>` +
        [8, 15, 22, 29, 36].map((x) => `<rect x="${x}" y="17" width="2.5" height="22" rx="1" fill="${D}"/>`).join('') +
        `<rect x="2" y="43" width="56" height="5" fill="${K}"/>` +
        `<path d="M46 23h8q3 0 4 3l4 9v10H46z" fill="${D}"/><path d="M49 26h5l4 9h-9z" fill="${L}"/>` +
        wheel(10, 49) + wheel(23, 49) + wheel(52, 49),
    ),
  },
  {
    id: 'pesawat',
    name: tr('pesawat penumpang kecil'),
    weightKg: 50000,
    illustration: svg(
      `<path d="M5 30L3 12h8l12 18z" fill="${D}"/>` +
        `<path d="M5 30q0-4 6-4h40q11 2 11 8t-11 7H22Q8 40 5 30z" fill="${O}"/>` +
        `<path d="M27 36h14L25 56h-8z" fill="${D}"/><rect x="30" y="39" width="12" height="7" rx="3.5" fill="${K}"/>` +
        [18, 25, 32, 39, 46].map((x) => `<circle cx="${x}" cy="31" r="2" fill="${L}"/>`).join('') +
        `<path d="M53 29h4q3 2 4 4h-8z" fill="${L}"/>`,
    ),
  },
  {
    id: 'paus',
    name: tr('paus biru'),
    weightKg: 100000,
    illustration: svg(
      `<path d="M13 34L2 22q9-3 12 6 4-9 11-5L17 36z" fill="${D}"/>` +
        `<path d="M11 33q9-14 31-13 20 2 20 16 0 16-24 15-19-2-27-18z" fill="${O}"/>` +
        `<path d="M28 46q18 4 33-7-3 13-23 12-6-1-10-5z" fill="${L}"/>` +
        `<path d="M36 40q4 8 12 7l-4-8z" fill="${D}"/><circle cx="51" cy="34" r="2" fill="${K}"/>` +
        `<path d="M45 17q-1-8-8-8M45 17q1-9 9-9" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`,
    ),
  },
  {
    id: 'feri',
    name: tr('kapal feri kecil'),
    weightKg: 200000,
    illustration: svg(
      `<rect x="36" y="8" width="8" height="14" rx="2" fill="${O}"/><rect x="36" y="11" width="8" height="3" fill="${K}"/>` +
        `<rect x="18" y="20" width="32" height="12" rx="2" fill="${L}"/><rect x="11" y="30" width="46" height="12" rx="2" fill="${L}"/>` +
        [23, 30, 37, 44].map((x) => `<rect x="${x - 2}" y="23" width="4" height="5" rx="1" fill="${D}"/>`).join('') +
        [16, 23, 30, 37, 44, 51].map((x) => `<circle cx="${x}" cy="36" r="2" fill="${D}"/>`).join('') +
        `<path d="M3 40h59l-8 13H11z" fill="${O}"/><path d="M7 46h51l-2 3H9z" fill="${D}"/>` +
        `<path d="M2 56q5-4 10 0t10 0 10 0 10 0 10 0 10 0" fill="none" stroke="${D}" stroke-width="3" stroke-linecap="round"/>`,
    ),
  },
]
