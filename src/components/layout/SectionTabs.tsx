import { Link, useLocation } from 'react-router-dom'
import { SECTIONS, sectionOf } from './nav'

/** Tab untuk halaman yang disatukan. Hanya tampil di halaman daftarnya, bukan di form atau detail. */
export function SectionTabs() {
  const { pathname } = useLocation()
  const section = SECTIONS[sectionOf(pathname)]
  if (!section) return null
  // Lembar detail latihan dan riwayat tampil di atas daftarnya, jadi tabnya tetap ada.
  const path = pathname.replace(/^\/(latihan|riwayat)\/[^/]+$/, '/$1')
  const active = section.tabs.findIndex((t) => t.to === path)
  if (active < 0) return null

  return (
    <nav key={section.to} aria-label={section.label} className="relative mx-auto mt-1 mb-1 grid max-w-sm grid-cols-2 rounded-full border border-line bg-surface p-1 lg:mx-0 lg:mb-4">
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-raised transition-transform duration-300 ease-out"
        style={{ transform: `translateX(${active * 100}%)` }}
      />
      {section.tabs.map((tab, index) => (
        <Link
          key={tab.to}
          to={tab.to}
          aria-current={index === active ? 'page' : undefined}
          className={`relative flex min-h-11 items-center justify-center rounded-full px-2 text-center text-sm font-bold ${index === active ? 'text-accent-ink' : 'text-muted'}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
