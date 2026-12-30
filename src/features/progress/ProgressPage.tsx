import { tr } from '../../lib/i18n'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon } from '../../components/ui/Icon'
import { Illustration } from '../../components/ui/Illustration'
import { Modal } from '../../components/ui/Modal'
import { Segmented } from '../../components/ui/Segmented'
import { useSettings } from '../../context/SettingsContext'
import { COMPARISONS } from '../../data/comparisons'
import { useWorkouts } from '../../hooks/useWorkouts'
import { lifetimeVolume } from '../../lib/comparison'
import { relativeDay } from '../../lib/dates'
import type { Range } from '../../lib/progress'
import { allRecords, KIND_LABELS } from '../../lib/records'
import { formatWeight } from '../../lib/units'
import type { Workout } from '../../types'
import { RecordsList } from './RecordsList'
import { TrendCard } from './TrendCard'
import { WeeklyVolume } from './WeeklyVolume'

export function ProgressPage() {
  const history = useWorkouts()
  const [params, setParams] = useSearchParams()
  const [showRecords, setShowRecords] = useState(false)
  const asked = Number(params.get('rentang'))
  const range: Range = asked === 1 || asked === 12 ? asked : 3

  const setParam = (key: string, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.set(key, value)
        return next
      },
      { replace: true },
    )

  return (
    <>
      <PageHeader title={tr('Progres')}>
        {history.length > 0 && (
          <Segmented
            label={tr('Rentang waktu')}
            value={range}
            options={[{ value: 1, label: tr('1B') }, { value: 3, label: tr('3B') }, { value: 12, label: tr('1T') }]}
            onChange={(value) => setParam('rentang', String(value))}
          />
        )}
      </PageHeader>

      {history.length === 0 ? (
        <EmptyState
          title={tr('Belum ada data')}
          message={tr('Selesaikan latihan dulu, atau muat data contoh dari Beranda.')}
          action={<Link to="/" className="inline-flex min-h-11 items-center font-bold text-accent-ink">{tr('Ke Beranda')}</Link>}
        />
      ) : (
        <div className="mt-2 space-y-3">
          <RecordBanner history={history} />
          <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <TrendCard history={history} range={range} setParam={setParam} />
            <div className="min-w-0 space-y-3">
              <WeeklyVolume history={history} />
              <Button variant="secondary" className="w-full" onClick={() => setShowRecords(true)}>
                <Icon name="trophy" className="size-5" />{' '}{tr('Semua rekor pribadi')}
              </Button>
            </div>
          </div>
          <CollectionPreview history={history} />
        </div>
      )}
      {showRecords && (
        <Modal title={tr('Rekor pribadi')} onClose={() => setShowRecords(false)}>
          <RecordsList history={history} />
        </Modal>
      )}
    </>
  )
}

/** Tiga benda di sekitar capaian terakhir: dua yang sudah terkumpul dan satu target. */
function CollectionPreview({ history }: { history: Workout[] }) {
  const total = lifetimeVolume(history)
  const count = COMPARISONS.filter((i) => total + 1e-6 >= i.weightKg).length
  const from = Math.max(0, Math.min(count - 2, COMPARISONS.length - 3))

  return (
    <Link to="/koleksi" className="block">
      <h2 className="flex min-h-11 items-center justify-between text-xs font-extrabold tracking-wider text-muted uppercase">
        <span>{tr('Koleksi Benda (')}{count}/{COMPARISONS.length})</span>
        <span className="text-accent-ink">{tr('Lihat semua')}</span>
      </h2>
      <ul className="grid grid-cols-3 gap-2">
        {COMPARISONS.slice(from, from + 3).map((item, i) => (
          <li key={item.id} className="flex min-w-0 flex-col items-center rounded-2xl border border-line bg-surface p-2 text-center">
            <Illustration item={item} locked={from + i >= count} className="size-12" />
            <span className="mt-1 text-xs font-extrabold first-letter:uppercase">{item.name}</span>
            <span className="sr-only">{from + i < count ? tr('Sudah terkumpul') : tr('Belum terkumpul')}</span>
          </li>
        ))}
      </ul>
    </Link>
  )
}

/** Rekor dari latihan terbaru yang memecahkan rekor; beban terberat didahulukan. */
function RecordBanner({ history }: { history: Workout[] }) {
  const { unit } = useSettings().settings
  const record = useMemo(() => {
    const records = allRecords(history)
    const last = records[records.length - 1]
    if (!last) return null
    const same = records.filter((r) => r.workoutId === last.workoutId)
    return same.find((r) => r.kind === 'beban') ?? same[0]
  }, [history])
  if (!record) return null
  const name = history.find((w) => w.id === record.workoutId)?.exercises.find((e) => e.exerciseId === record.exerciseId)?.exerciseName

  return (
    <Link to={`/riwayat/${record.workoutId}`} className="bg-obsidian flex min-h-14 items-center gap-3 rounded-2xl p-3 text-white">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent"><Icon name="trophy" className="size-5" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold text-accent">{tr('Rekor Pribadi Baru!')}</span>
        <span className="block text-xs">
          {name}: {KIND_LABELS[record.kind].toLowerCase()} {formatWeight(record.value, unit)} (+
          {formatWeight(record.value - (record.previousValue ?? 0), unit)})
        </span>
      </span>
      <span className="shrink-0 text-xs text-muted">{relativeDay(record.achievedAt)}</span>
    </Link>
  )
}
