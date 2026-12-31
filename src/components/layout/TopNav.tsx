import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSession } from '../../hooks/useSession'
import { tr } from '../../lib/i18n'
import { Logo } from '../brand/Logo'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { SECTIONS, sectionOf } from './nav'
import { NotificationBell } from './NotificationBell'
import { ThemeButton } from './ThemeButton'

/** Bilah menu atas untuk layar lebar. */
export function TopNav() {
  const navigate = useNavigate()
  const { session } = useSession()
  const active = sectionOf(useLocation().pathname)

  return (
    <header className="sticky top-(--aman-atas) z-30 hidden border-b border-line bg-bg/90 backdrop-blur-md lg:block">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-8 py-3">
        <Logo />
        <nav aria-label={tr('Menu utama')} className="relative mx-auto grid w-[30rem] grid-cols-4 rounded-full border border-line bg-surface p-1">
          {active >= 0 && (
            <span
              aria-hidden="true"
              className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/4)] rounded-full bg-accent transition-transform duration-300 ease-out"
              style={{ transform: `translateX(${active * 100}%)` }}
            />
          )}
          {SECTIONS.map((section, index) => (
            <Link
              key={section.to}
              to={section.to}
              aria-current={index === active ? 'page' : undefined}
              className={`relative flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-bold transition-colors duration-300 ${
                index === active ? 'text-on-accent' : 'text-muted hover:text-ink'
              }`}
            >
              <Icon name={section.icon} className="size-5" />
              {section.label}
            </Link>
          ))}
        </nav>
        <Button className="!rounded-full whitespace-nowrap" onClick={() => navigate('/sesi')}>
          <Icon name="plus" /> {session ? tr('Lanjutkan latihan') : tr('Mulai latihan')}
        </Button>
        <div className="flex items-center">
          <ThemeButton />
          <NotificationBell />
        </div>
      </div>
    </header>
  )
}
