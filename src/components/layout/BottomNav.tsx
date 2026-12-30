import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSession } from '../../hooks/useSession'
import { tr } from '../../lib/i18n'
import { Icon } from '../ui/Icon'
import { SECTIONS, sectionOf } from './nav'

/** Kolom tiap menu pada bilah lima kolom; kolom tengah milik tombol +. */
const COLUMNS = [0, 1, 3, 4]

export function BottomNav() {
  const navigate = useNavigate()
  const { session } = useSession()
  const active = sectionOf(useLocation().pathname)
  const [first, second, third, fourth] = SECTIONS.map((item, index) => {
    const on = index === active
    return (
      <Link key={item.to} to={item.to} aria-current={on ? 'page' : undefined} className="relative flex h-full min-w-11 flex-col items-center justify-center pt-1">
        <span className={`transition-all duration-300 ${on ? '-translate-y-0.5 scale-110 text-accent-ink' : 'text-muted'}`}>
          <Icon name={on ? (item.activeIcon ?? item.icon) : item.icon} />
        </span>
        <span className={`text-[0.625rem] leading-none font-bold transition-colors duration-300 ${on ? 'text-ink' : 'text-muted'}`}>{item.label}</span>
      </Link>
    )
  })

  return (
    <nav aria-label={tr('Navigasi bawah')} className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-5 lg:hidden">
      <div className="pointer-events-auto relative grid h-[58px] w-full max-w-[344px] grid-cols-5 items-center">
        <svg viewBox="0 0 344 58" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full drop-shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
          <path
            d="M29 5H125C140 5 147 0 172 0S204 5 219 5H315C331 5 344 17 344 31.5S331 58 315 58H29C13 58 0 46 0 31.5S13 5 29 5Z"
            className="fill-surface stroke-line"
          />
        </svg>
        <span
          aria-hidden="true"
          className={`absolute bottom-0.5 left-0 flex w-1/5 justify-center transition-[transform,opacity] duration-300 ease-out ${active < 0 ? 'opacity-0' : ''}`}
          style={{ transform: `translateX(${(COLUMNS[active] ?? 2) * 100}%)` }}
        >
          <span className="h-1 w-5 rounded-full bg-accent" />
        </span>
        {first}
        {second}
        <div className="relative flex justify-center">
          <button
            type="button"
            aria-label={session ? tr('Lanjutkan latihan') : tr('Mulai latihan')}
            onClick={() => navigate('/sesi')}
            className="-mt-3 flex size-12 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_4px_14px_color-mix(in_srgb,var(--accent)_35%,transparent)] transition-transform active:scale-90 dark:border-[1.5px] dark:border-accent dark:bg-surface dark:text-accent"
          >
            <Icon name="plus" />
          </button>
        </div>
        {third}
        {fourth}
      </div>
    </nav>
  )
}
