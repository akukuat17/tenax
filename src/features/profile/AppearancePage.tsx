import { Card } from '../../components/ui/Card'
import { Segmented } from '../../components/ui/Segmented'
import { useSettings } from '../../context/SettingsContext'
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
      <OfflineCard />
      <ThemeCard />
    </SubPage>
  )
}
