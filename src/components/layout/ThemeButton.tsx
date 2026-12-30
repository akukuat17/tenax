import { tr } from '../../lib/i18n'
import { useSettings } from '../../context/SettingsContext'
import { Icon } from '../ui/Icon'

export function ThemeButton({ withLabel = false, className = 'text-ink dark:text-accent' }: { withLabel?: boolean; className?: string }) {
  const { settings, update } = useSettings()
  const dark = settings.theme === 'gelap'
  const label = dark ? tr('Mode terang') : tr('Mode gelap')
  return (
    <button
      type="button"
      onClick={() => update({ theme: dark ? 'terang' : 'gelap' })}
      aria-label={label}
      className={`flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-full px-2 hover:bg-raised ${className}`}
    >
      <Icon name={dark ? 'sun' : 'moon'} />
      {withLabel && <span className="text-sm font-bold text-ink">{label}</span>}
    </button>
  )
}
