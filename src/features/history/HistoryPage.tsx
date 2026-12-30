import { LOCALE, tr } from '../../lib/i18n'
import { useMemo, useState } from 'react'
import { Link, Outlet, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon } from '../../components/ui/Icon'
import { Segmented } from '../../components/ui/Segmented'
import { useSettings } from '../../context/SettingsContext'
import { useWorkouts } from '../../hooks/useWorkouts'
import { dayKey, monthCells, newestFirst } from '../../lib/dates'
import { recordCounts } from '../../lib/records'
import { completedSetCount, workoutVolume } from '../../lib/stats'
import { formatDuration } from '../../lib/time'
import { formatWeight } from '../../lib/units'
import type { Workout } from '../../types'
import { DeleteWorkoutDialog } from './DeleteWorkoutDialog'
import { WorkoutCard } from './WorkoutCard'

const PAGE = 30
const DAYS = [tr('Sen'), tr('Sel'), tr('Rab'), tr('Kam'), tr('Jum'), tr('Sab'), tr('Min')]
const monthName = (date: Date) => date.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })

export function HistoryPage() {
  const workouts = useWorkouts()
  const [params, setParams] = useSearchParams()
  const mode = params.get('tampil') === 'daftar' ? 'daftar' : 'kalender'
  const records = useMemo(() => recordCounts(workouts), [workouts])
  const sorted = newestFirst(workouts)
  const [limit, setLimit] = useState(PAGE)
  // Hanya yang tampil yang digambar dan dikelompokkan, supaya riwayat panjang tetap cepat.
  const months = new Map<string, Workout[]>()
  if (mode === 'daftar') {
    for (const w of sorted.slice(0, limit)) {
      const month = monthName(new Date(w.startedAt))
      const group = months.get(month)
      if (group) group.push(w)
      else months.set(month, [w])
    }
  }

  const patch = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key)
      else next.set(key, value)
    }
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader title={tr('Riwayat')}>
        <Segmented
          label={tr('Tampilan riwayat')}
          value={mode}
          options={[{ value: 'kalender', label: tr('Kalender') }, { value: 'daftar', label: tr('Daftar') }]}
          onChange={(value) => patch({ tampil: value === 'daftar' ? value : null })}
        />
      </PageHeader>

      {workouts.length === 0 ? (
        <EmptyState
          title={tr('Belum ada riwayat')}
          message={tr('Latihan yang kamu selesaikan muncul di sini.')}
          action={<Link to="/sesi" className="inline-flex min-h-11 items-center font-bold text-accent-ink">{tr('Mulai latihan')}</Link>}
        />
      ) : mode === 'daftar' ? (
        <div className="mt-2 space-y-5">
          {[...months].map(([month, items]) => (
            <section key={month}>
              <h2 className="text-xs font-extrabold tracking-wider text-muted uppercase">{month}</h2>
              <ul className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                {items.map((w) => <li key={w.id} className="min-w-0"><WorkoutCard workout={w} records={records.get(w.id) ?? 0} /></li>)}
              </ul>
            </section>
          ))}
          {sorted.length > limit && (
            <Button variant="secondary" className="w-full" onClick={() => setLimit(limit + PAGE)}>
              {tr('Tampilkan lebih banyak (')}{sorted.length - limit}{' '}{tr('lagi)')}
            </Button>
          )}
        </div>
      ) : (
        <Calendar workouts={sorted} records={records} selected={params.get('tanggal')} onSelect={(key) => patch({ tanggal: key })} />
      )}
      <Outlet />
    </>
  )
}

interface CalendarProps {
  workouts: Workout[]
  records: Map<string, number>
  selected: string | null
  onSelect: (key: string | null) => void
}

function Calendar({ workouts, records, selected, onSelect }: CalendarProps) {
  const [month, setMonth] = useState(() => {
    const base = selected ? new Date(`${selected}T00:00`) : new Date()
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })
  const active = new Set(workouts.map((w) => dayKey(new Date(w.startedAt))))
  const prefix = dayKey(month).slice(0, 7)
  // Tanpa pilihan, tampilkan latihan terbaru di bulan yang terbuka.
  const shown = selected ?? [...active].filter((key) => key.startsWith(prefix)).sort().pop() ?? null
  const list = workouts.filter((w) => dayKey(new Date(w.startedAt)) === shown)
  const shift = (delta: number) => {
    setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1))
    onSelect(null)
  }
  const arrow = 'flex size-11 items-center justify-center rounded-full bg-raised'
  const today = dayKey(new Date())

  return (
    <div className="mt-2 grid grid-cols-1 items-start gap-4 lg:grid-cols-[24rem_minmax(0,1fr)]">
      <section aria-label={tr('Kalender')} className="-mx-3 rounded-3xl border border-line bg-surface p-1.5 sm:mx-0 sm:p-3">
        <div className="flex items-center justify-between">
          <button type="button" className={arrow} aria-label={tr('Bulan sebelumnya')} onClick={() => shift(-1)}><Icon name="back" /></button>
          <h2 className="font-extrabold">{monthName(month)}</h2>
          <button type="button" className={`${arrow} rotate-180`} aria-label={tr('Bulan berikutnya')} onClick={() => shift(1)}><Icon name="back" /></button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-0.5 text-center sm:gap-1">
          {DAYS.map((d) => <span key={d} className="text-[0.625rem] font-extrabold text-muted uppercase">{d}</span>)}
          {monthCells(month.getFullYear(), month.getMonth()).map((date, i) => {
            if (!date) return <span key={`kosong-${i}`} />
            const key = dayKey(date)
            const has = active.has(key)
            const on = shown === key
            return (
              <button
                key={key}
                type="button"
                disabled={!has}
                aria-pressed={on}
                aria-label={`${date.getDate()}${has ? tr(', ada latihan') : ''}`}
                onClick={() => onSelect(key)}
                className={`relative min-h-11 rounded-xl text-sm font-bold tabular-nums disabled:cursor-default ${
                  on ? 'bg-accent text-on-accent' : has ? 'bg-accent/15' : 'text-muted'
                } ${key === today ? 'ring-1 ring-line' : ''}`}
              >
                {date.getDate()}
                {has && <span aria-hidden="true" className={`absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full ${on ? 'bg-on-accent' : 'bg-accent'}`} />}
              </button>
            )
          })}
        </div>
      </section>

      <section aria-label={tr('Latihan terpilih')} className="min-w-0 space-y-3">
        {list.length === 0 ? (
          <EmptyState title={tr('Tidak ada latihan')} message={tr('Belum ada latihan di bulan ini.')} />
        ) : (
          list.map((w) => <SelectedCard key={w.id} workout={w} records={records.get(w.id) ?? 0} />)
        )}
      </section>
    </div>
  )
}

function SelectedCard({ workout, records }: { workout: Workout; records: number }) {
  const { unit } = useSettings().settings
  const [params] = useSearchParams()
  const [deleting, setDeleting] = useState(false)
  return (
    <article className="bg-obsidian rounded-3xl p-5 text-white shadow-xl">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[0.6875rem] font-extrabold tracking-wider text-accent uppercase">
          {new Date(workout.startedAt).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        {records > 0 && <span className="rounded-full bg-accent/20 px-3 py-1 text-[0.6875rem] font-extrabold text-accent">{records}{' '}{tr('PR')}</span>}
      </div>
      <h3 className="font-extrabold break-words">{workout.name}</h3>
      <p className="text-xs text-muted">
        {formatDuration(workout.startedAt, workout.endedAt)} • {completedSetCount(workout)}{' '}{tr('set •')}{' '}{formatWeight(workoutVolume(workout), unit)}
      </p>
      <div className="mt-4 flex gap-2">
        <Link to={{ pathname: `/riwayat/${workout.id}`, search: params.toString() }} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-accent text-sm font-extrabold text-on-accent">
          {tr('Lihat Detail')}
        </Link>
        <button type="button" aria-label={tr('Hapus {0}', workout.name)} onClick={() => setDeleting(true)} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-red-400">
          <Icon name="trash" />
        </button>
      </div>
      {deleting && <DeleteWorkoutDialog id={workout.id} onClose={() => setDeleting(false)} />}
    </article>
  )
}
