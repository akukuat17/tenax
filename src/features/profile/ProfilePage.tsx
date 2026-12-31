import { Link } from 'react-router-dom'
import { isNative } from '../../lib/native'
import { NotificationPermissionButton } from '../../components/layout/NotificationPermission'
import { tr } from '../../lib/i18n'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { Icon, type IconName } from '../../components/ui/Icon'
import { Segmented } from '../../components/ui/Segmented'
import { useSettings } from '../../context/SettingsContext'
import { LIMITS } from '../../lib/routine'
import type { ReactNode } from 'react'
import { BackupCard } from './BackupCard'
import { ProfileCard } from './ProfileCard'

const TILES: { to: string; icon: IconName; label: string }[] = [
  { to: '/statistik', icon: 'chart', label: tr('Statistik') },
  { to: '/ukuran', icon: 'person', label: tr('Ukuran') },
  { to: '/tampilan', icon: 'sun', label: tr('Tampilan') },
  { to: '/riwayat', icon: 'calendar', label: tr('Kalender') },
]

export function ProfilePage() {
  const { settings, update } = useSettings()

  return (
    <>
      <PageHeader title={tr('Profil & Setelan')} />
      <div className="mx-auto mt-1 max-w-xl space-y-4 lg:mx-0">
        <ProfileCard />
        <nav aria-label={tr('Menu profil')} className="grid grid-cols-2 gap-2">
          {TILES.map((tile) => (
            <Link key={tile.to} to={tile.to} className="flex min-h-16 items-center gap-3 rounded-2xl bg-surface px-4 text-sm font-extrabold">
              <Icon name={tile.icon} className="size-6 text-accent-ink" />
              {tile.label}
            </Link>
          ))}
        </nav>
        <Card>
          <h2 className="text-xs font-extrabold tracking-wider text-muted uppercase">{tr('Preferensi')}</h2>
          <Row icon="barbell" title={tr('Satuan Beban')} hint={tr('Kilogram atau pon')}>
            <Segmented
              label={tr('Satuan beban')}
              value={settings.unit}
              options={[{ value: 'kg', label: 'kg' }, { value: 'lbs', label: 'lbs' }]}
              onChange={(unit) => update({ unit })}
            />
          </Row>
          <Row icon="globe" title={tr('Bahasa')} hint="Indonesia / English">
            <Segmented
              label={tr('Bahasa')}
              value={settings.language}
              options={[{ value: 'id', label: 'Indonesia' }, { value: 'en', label: 'English' }]}
              onChange={(language) => update({ language })}
            />
          </Row>
          <Row icon="timer" title={tr('Istirahat Default')} hint={tr('Untuk gerakan baru')}>
            <Counter
              label={tr('istirahat default')}
              value={settings.defaultRestSeconds}
              text={`${settings.defaultRestSeconds}d`}
              {...LIMITS.rest}
              onChange={(defaultRestSeconds) => update({ defaultRestSeconds })}
            />
          </Row>
          <Row icon="sun" title={tr('Layar Tetap Nyala')} hint={tr('Selama halaman sesi dibuka')}>
            <Segmented
              label={tr('Layar tetap nyala')}
              value={settings.keepAwake ? 'ya' : 'tidak'}
              options={[{ value: 'ya', label: tr('Ya') }, { value: 'tidak', label: tr('Tidak') }]}
              onChange={(value) => update({ keepAwake: value === 'ya' })}
            />
          </Row>
          <Row icon="bell" title={tr('Pengingat Streak')} hint={isNative ? tr('Jam 22.00, walau aplikasi ditutup') : tr('Jam 22.00, selama aplikasi terbuka')}>
            <Segmented
              label={tr('Pengingat Streak')}
              value={settings.streakReminder ? 'ya' : 'tidak'}
              options={[{ value: 'ya', label: tr('Ya') }, { value: 'tidak', label: tr('Tidak') }]}
              onChange={(value) => update({ streakReminder: value === 'ya' })}
            />
          </Row>
          {settings.streakReminder && (
            <Row icon="bell" title={tr('Izin Notifikasi')} hint={tr('Supaya pengingat bisa muncul')}>
              <NotificationPermissionButton />
            </Row>
          )}
          <Row icon="bolt" title={tr('Target Mingguan')} hint={tr('Sesi per minggu')}>
            <Counter label={tr('target mingguan')} value={settings.weeklyGoal} text={`${settings.weeklyGoal}×`} min={1} max={14} step={1} onChange={(weeklyGoal) => update({ weeklyGoal })} />
          </Row>
        </Card>
        <BackupCard />
        <button type="button" onClick={() => update({ tutorialSeen: false })} className="min-h-11 w-full rounded-full bg-raised text-sm font-extrabold">
          {tr('Lihat tutorial lagi')}
        </button>
        <p className="text-center text-xs text-muted">{tr('Semua data hanya tersimpan di perangkat ini.')}</p>
      </div>
    </>
  )
}

function Row({ icon, title, hint, children }: { icon: IconName; title: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line py-3 last:border-0 last:pb-0">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-raised text-muted"><Icon name={icon} className="size-5" /></span>
        <span>
          <span className="block text-sm font-extrabold">{title}</span>
          <span className="block text-xs text-muted">{hint}</span>
        </span>
      </div>
      <div className="ml-auto">{children}</div>
    </div>
  )
}

interface CounterProps {
  label: string
  value: number
  text: string
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}

function Counter({ label, value, text, min, max, step, onChange }: CounterProps) {
  const button = 'size-11 rounded-full bg-raised text-lg font-bold disabled:opacity-40'
  return (
    <div className="flex items-center gap-1">
      <button type="button" className={button} aria-label={tr('Kurangi {0}', label)} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>−</button>
      <output className="w-12 text-center text-sm font-extrabold tabular-nums">{text}</output>
      <button type="button" className={button} aria-label={tr('Tambah {0}', label)} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>+</button>
    </div>
  )
}
