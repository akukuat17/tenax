import { useStreakRisk } from '../../hooks/useStreakRisk'
import { dayStreak, MAX_REST_DAYS, warningText } from '../../lib/streak'
import { Dropdown } from '../../components/ui/Dropdown'
import { tr } from '../../lib/i18n'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ComparisonCard } from '../../components/ui/ComparisonCard'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon, type IconName } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { useSettings } from '../../context/SettingsContext'
import { SEED_PREFIX } from '../../data/seed'
import { SplitPicks } from './SplitPicks'
import { useProfile } from '../../hooks/useProfile'
import { useSeed } from '../../hooks/useSeed'
import { useSession } from '../../hooks/useSession'
import { useWorkouts } from '../../hooks/useWorkouts'
import { addDays, newestFirst, workoutsThisWeek } from '../../lib/dates'
import { lifetimeVolume } from '../../lib/comparison'
import { recordCounts } from '../../lib/records'
import { workoutVolume } from '../../lib/stats'
import { formatShortDuration, minutesOf } from '../../lib/time'
import { formatWeight } from '../../lib/units'
import { CATEGORIES } from '../../types'
import { WorkoutCard } from '../history/WorkoutCard'
import { BackupReminder } from './BackupReminder'


function greeting(name: string, hour = new Date().getHours()) {
  const time = hour >= 4 && hour < 11 ? tr('Selamat pagi') : hour >= 11 && hour < 15 ? tr('Selamat siang') : hour >= 15 && hour < 18 ? tr('Selamat sore') : tr('Selamat malam')
  return `${time}${name ? `, ${name}` : ''}!`
}

export function HomePage() {
  const workouts = useWorkouts()
  const profile = useProfile()
  const { session } = useSession()
  const { settings, update } = useSettings()
  const { unit, weeklyGoal } = settings
  const seed = useSeed()
  const atRisk = useStreakRisk()
  const [clearing, setClearing] = useState(false)
  const [lastWeek, setLastWeek] = useState(false)
  const records = useMemo(() => recordCounts(workouts), [workouts])

  const week = workoutsThisWeek(workouts, lastWeek ? addDays(new Date(), -7) : new Date())
  const streak = dayStreak(workouts)
  const stats: { icon: IconName; label: string; value: string; to: string; badge?: string }[] = [
    { icon: 'barbell', label: tr('Latihan'), value: tr('{0} / {1} sesi', week.length, weeklyGoal), to: '/riwayat' },
    { icon: 'fire', label: tr('Total Volume'), value: formatWeight(week.reduce((sum, w) => sum + workoutVolume(w), 0), unit), to: '/progres' },
    { icon: 'clock', label: tr('Waktu Aktif'), value: formatShortDuration(week.reduce((sum, w) => sum + minutesOf(w.startedAt, w.endedAt), 0)), to: '/riwayat' },
    { icon: 'bolt', label: tr('Streak'), value: tr('{0} hari', streak.count), to: '/riwayat', badge:
      streak.status === 'rest' ? `Rest ${streak.rested}/${MAX_REST_DAYS}` : streak.status === 'terancam' ? tr('Latihan hari ini') : undefined },
  ]

  return (
    <>
      <div className="flex items-center gap-3 py-2">
        <Link to="/profil" aria-label={tr('Profil & Setelan')} className="rounded-2xl">
          <Avatar profile={profile} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-extrabold tracking-tight break-words">{greeting(profile.name.trim())}</h1>
          <p className="text-xs text-muted">{tr('Siap pecahkan target latihan hari ini?')}</p>
        </div>
      </div>

      {atRisk && !session && (
        <div role="alert" className="mt-3 flex items-center gap-3 rounded-3xl border border-accent bg-accent/10 p-4">
          <Icon name="bolt" className="size-6 text-accent-ink" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold">{warningText().title}</p>
            <p className="text-xs text-muted">{warningText().body}</p>
          </div>
          <Link to="/sesi" className="flex min-h-11 items-center rounded-full bg-accent px-4 text-sm font-extrabold text-on-accent">{tr('Mulai')}</Link>
        </div>
      )}

      <BackupReminder workouts={workouts} />

      <div className="mt-3 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <Card dark>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-extrabold">{tr('Ringkasan Aktivitas')}</h2>
            <Dropdown
              label={tr('Periode ringkasan')}
              value={lastWeek ? 'lalu' : 'ini'}
              options={[{ value: 'ini', label: tr('Minggu Ini') }, { value: 'lalu', label: tr('Minggu Lalu') }]}
              onChange={(v) => setLastWeek(v === 'lalu')}
              className="min-h-11 rounded-full bg-white/10 pr-3 pl-4 text-xs font-bold"
            />
          </div>
          <div className="mt-3 flex items-center gap-4">
            <ProgressRing ratio={week.length / weeklyGoal} label={tr('Target')} />
            <ul className="min-w-0 flex-1">
              {stats.map((stat) => (
                <li key={stat.label}>
                  <Link to={stat.to} className="flex min-h-12 items-center gap-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-accent"><Icon name={stat.icon} className="size-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[0.6875rem] text-muted">
                        {stat.label}
                        {stat.badge && <span className="truncate rounded-full bg-accent/20 px-1.5 text-[0.625rem] font-extrabold tracking-wide text-accent uppercase">{stat.badge}</span>}
                      </span>
                      <span className="block truncate text-sm font-extrabold">{stat.value}</span>
                    </span>
                    <Icon name="chevron" className="size-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Dropdown
            label={tr('Target mingguan')}
            value={weeklyGoal}
            options={Array.from({ length: Math.max(7, weeklyGoal) }, (_, i) => ({ value: i + 1, label: tr('{0} sesi per minggu', i + 1) }))}
            onChange={(value) => update({ weeklyGoal: value })}
            className="mt-3 flex min-h-11 w-full items-center justify-between rounded-full bg-white/10 px-4 text-xs font-bold"
          />
          <Link to="/sesi" className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent font-extrabold text-on-accent">
            <Icon name="play" className="size-5" /> {session ? tr('Lanjutkan Latihan') : tr('Mulai Latihan')}
          </Link>
        </Card>

        <div className="min-w-0 space-y-6">
          <SplitPicks title={tr('Rekomendasi Untukmu')} />

          <div className="empty:hidden">
            <ComparisonCard volumeKg={lifetimeVolume(workoutsThisWeek(workouts))} eyebrow={tr('Pencapaian minggu ini')} />
          </div>

          <section>
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold">{tr('3 Latihan Terakhir')}</h2>
              {workouts.length > 0 && <Link to="/riwayat?tampil=daftar" className="inline-flex min-h-11 items-center px-1 text-xs font-extrabold text-accent-ink">{tr('Semua')}</Link>}
            </div>
            {workouts.length === 0 ? (
              <div className="mt-1">
                <EmptyState
                  title={tr('Belum ada latihan')}
                  message={tr('Catat latihan pertamamu, atau isi data contoh untuk melihat-lihat dulu.')}
                  action={<Button variant="secondary" onClick={seed.load}>{tr('Muat data contoh')}</Button>}
                />
              </div>
            ) : (
              <ul className="mt-1 space-y-2">
                {newestFirst(workouts).slice(0, 3).map((w) => <li key={w.id}><WorkoutCard workout={w} records={records.get(w.id) ?? 0} relative /></li>)}
              </ul>
            )}
          </section>
        </div>
      </div>

      {workouts.some((w) => w.id.startsWith(SEED_PREFIX)) && (
        <Button variant="secondary" className="mt-6 w-full" onClick={() => setClearing(true)}>{tr('Hapus data contoh')}</Button>
      )}
      {clearing && (
        <ConfirmDialog
          title={tr('Hapus data contoh?')}
          message={tr('Latihan dan rutinitas contoh akan dihapus, termasuk yang sudah kamu ubah. Data buatanmu sendiri tetap ada.')}
          confirmLabel={tr('Hapus')}
          onCancel={() => setClearing(false)}
          onConfirm={() => {
            seed.clear()
            setClearing(false)
          }}
        />
      )}
    </>
  )
}
