import { useStreakReminder } from '../../hooks/useStreakReminder'
import { useSession } from '../../hooks/useSession'
import { useStreakRisk } from '../../hooks/useStreakRisk'
import { notifyStreak } from '../../lib/streak'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Logo } from '../brand/Logo'
import { applyAppIcon } from '../../lib/appIcon'
import { BottomNav } from './BottomNav'
import { DamagedNotice } from './DamagedNotice'
import { rankOf } from './nav'
import { NotificationBell } from './NotificationBell'
import { SectionTabs } from './SectionTabs'
import { SessionBar } from './SessionBar'
import { ThemeButton } from './ThemeButton'
import { TopNav } from './TopNav'
import { Tutorial } from './Tutorial'
import { useSettings } from '../../context/SettingsContext'

export function AppLayout() {
  const { pathname } = useLocation()
  const atRisk = useStreakRisk()
  const { session } = useSession()
  useStreakReminder()
  const { settings } = useSettings()
  useEffect(() => {
    applyAppIcon(settings.appIcon)
  }, [settings.appIcon])
  useEffect(() => {
    if (atRisk && !session) void notifyStreak()
  }, [atRisk, session])

  // Detail latihan adalah lembar di atas daftar, jadi posisi gulir daftar dipertahankan.
  const page = pathname.startsWith('/latihan') ? '/latihan' : /^\/riwayat(\/[^/]+)?$/.test(pathname) ? '/riwayat' : pathname
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  // Arah animasi mengikuti urutan menu: maju masuk dari kanan, mundur dari kiri.
  const [move, setMove] = useState({ page, rank: rankOf(page), className: 'hal-muncul' })
  if (move.page !== page) {
    const rank = rankOf(page)
    setMove({ page, rank, className: rank < move.rank ? 'hal-kiri' : 'hal-kanan' })
  }

  // Halaman yang sudah mengikuti desain baru punya bilah judul sendiri.
  const ownHeader = ['/latihan', '/rutinitas', '/sesi', '/selesai', '/riwayat', '/progres', '/profil', '/bagikan', '/koleksi', '/statistik', '/ukuran', '/tampilan'].some((path) => page.startsWith(path))

  return (
    <div className="min-h-[calc(100dvh-var(--aman-atas))]">
      <TopNav />
      {!ownHeader && (
        <header className="flex items-center justify-between px-5 py-2 lg:hidden">
          <Logo />
          <div className="flex items-center">
            <ThemeButton />
            <NotificationBell />
          </div>
        </header>
      )}

      <main className="mx-auto max-w-6xl overflow-x-clip px-5 pt-2 pb-[calc(8rem+var(--aman-bawah))] lg:px-8 lg:pt-6 lg:pb-12">
        <DamagedNotice />
        <SectionTabs />
        <div key={move.page} className={move.className}>
          <Outlet />
        </div>
      </main>

      <SessionBar />
      <BottomNav />
      {!settings.tutorialSeen && <Tutorial />}
    </div>
  )
}
