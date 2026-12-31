import { Card } from '../../components/ui/Card'
import { Segmented } from '../../components/ui/Segmented'
import { useSettings } from '../../context/SettingsContext'
import { iconFile } from '../../lib/appIcon'
import { tr } from '../../lib/i18n'
import { SubPage } from '../stats/common'
import { OfflineCard } from './OfflineCard'
import { ThemeCard } from './ThemeCard'

export function AppearancePage() {
  const { settings, update } = useSettings()
  return (
    <SubPage title={tr('Tampilan')}>
      <Card className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-extrabold">{tr('Mode terang / gelap')}</span>
        <Segmented
          label={tr('Tampilan')}
          value={settings.theme}
          options={[{ value: 'terang', label: tr('Terang') }, { value: 'gelap', label: tr('Gelap') }]}
          onChange={(theme) => update({ theme })}
        />
      </Card>
      <Card className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-extrabold">{tr('Model tubuh')}</span>
        <Segmented
          label={tr('Model tubuh')}
          value={settings.figure}
          options={[{ value: 'male', label: tr('Pria') }, { value: 'female', label: tr('Wanita') }]}
          onChange={(figure) => update({ figure })}
        />
      </Card>
      <Card className="flex flex-col gap-3">
        <span className="text-sm font-extrabold">{tr('Ikon aplikasi')}</span>
        <div role="radiogroup" aria-label={tr('Ikon aplikasi')} className="flex gap-4">
          {([['barbel', tr('Barbel')], ['panah', tr('Panah')]] as const).map(([name, label]) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={settings.appIcon === name}
              onClick={() => update({ appIcon: name })}
              className="flex flex-col items-center gap-1 text-xs font-bold"
            >
              <img
                src={`./${iconFile(name)}`}
                alt=""
                width={64}
                height={64}
                className="rounded-2xl"
                style={{ outline: settings.appIcon === name ? '3px solid var(--color-accent)' : 'none', outlineOffset: 3 }}
              />
              {label}
            </button>
          ))}
        </div>
        <p className="text-xs opacity-70">
          {tr('Di Android, ikon berganti setelah aplikasi ditutup atau diminimalkan. Di web, hanya ikon tab yang langsung berganti.')}
        </p>
      </Card>
      <OfflineCard />
      <ThemeCard />
    </SubPage>
  )
}
