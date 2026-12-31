import { tr } from '../../lib/i18n'
import type { IconName } from '../ui/Icon'

export interface Section {
  to: string
  label: string
  icon: IconName
  activeIcon?: IconName
  /** Halaman yang disatukan di bawah satu menu, dipilih lewat tab. */
  tabs: { to: string; label: string }[]
}

export const SECTIONS: Section[] = [
  { to: '/', label: tr('Beranda'), icon: 'home', activeIcon: 'homeFill', tabs: [] },
  {
    to: '/latihan',
    label: tr('Latihan'),
    icon: 'barbell',
    activeIcon: 'barbellFill',
    tabs: [{ to: '/latihan', label: tr('Gerakan') }, { to: '/rutinitas', label: tr('Rutinitas') }],
  },
  {
    to: '/riwayat',
    label: tr('Riwayat'),
    icon: 'calendar',
    activeIcon: 'calendarFill',
    tabs: [{ to: '/riwayat', label: tr('Riwayat') }, { to: '/progres', label: tr('Progres') }],
  },
  {
    to: '/profil',
    label: tr('Profil'),
    icon: 'person',
    tabs: [{ to: '/profil', label: tr('Profil & Setelan') }, { to: '/koleksi', label: tr('Koleksi Benda') }],
  },
]

const under = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`)

/** Menu yang memuat alamat ini, atau -1 untuk layar di luar menu (sesi latihan). */
export function sectionOf(pathname: string) {
  if (under(pathname, '/bagikan')) return 2
  if (['/statistik', '/ukuran', '/tampilan'].some((base) => under(pathname, base))) return 3
  return SECTIONS.findIndex((s) => (s.to === '/' ? pathname === '/' : [s, ...s.tabs].some((t) => under(pathname, t.to))))
}

/** Urutan kiri ke kanan, untuk menentukan arah animasi pindah halaman. */
export function rankOf(pathname: string) {
  const section = sectionOf(pathname)
  if (section < 0) return 100
  const tab = Math.max(0, SECTIONS[section].tabs.findIndex((t) => under(pathname, t.to)))
  const deeper = SECTIONS[section].tabs.some((t) => t.to === pathname) || pathname === '/' ? 0 : 1
  return section * 10 + tab * 2 + deeper
}
