import { tr } from '../../lib/i18n'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { ComparisonCard } from '../../components/ui/ComparisonCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon } from '../../components/ui/Icon'
import { useSettings } from '../../context/SettingsContext'
import { useWorkouts } from '../../hooks/useWorkouts'
import { KIND_LABELS, recordsIn } from '../../lib/records'
import { completedSetCount, workoutVolume } from '../../lib/stats'
import { formatDuration } from '../../lib/time'
import { formatNumber, formatWeight, fromKg } from '../../lib/units'

const LINK = 'inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-5 font-extrabold text-on-accent'

export function SummaryPage() {
  const { id } = useParams()
  const history = useWorkouts()
  const { unit } = useSettings().settings
  const workout = history.find((w) => w.id === id)

  if (!workout) {
    return (
      <>
        <PageHeader title={tr('Ringkasan')} />
        <EmptyState title={tr('Latihan tidak ditemukan')} message={tr('Mungkin sudah dihapus.')} action={<Link to="/sesi" className={LINK}>{tr('Ke sesi latihan')}</Link>} />
      </>
    )
  }
  const records = recordsIn(workout, history)
  const names = new Map(workout.exercises.map((e) => [e.exerciseId, e.exerciseName]))

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={tr('Latihan Selesai')} />
      <Card dark className="mt-1">
        <h2 className="text-2xl font-extrabold break-words">{workout.name}</h2>
        <p className="mt-4 text-[0.6875rem] font-bold tracking-widest text-muted uppercase">{tr('Total volume')}</p>
        <p className="text-4xl font-extrabold text-accent">
          {formatNumber(fromKg(workoutVolume(workout), unit))} <span className="text-lg">{unit}</span>
        </p>
        <dl className="mt-4 flex gap-6 border-t border-white/10 pt-4 text-sm">
          {[
            [tr('Durasi'), formatDuration(workout.startedAt, workout.endedAt)],
            [tr('Set'), String(completedSetCount(workout))],
            [tr('PR Baru'), tr('{0} Rekor', records.length)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="mt-4 empty:hidden">
        <ComparisonCard volumeKg={workoutVolume(workout)} eyebrow={tr('Latihan ini')} />
      </div>

      {records.length > 0 && (
        <section className="mt-4 rounded-3xl border border-accent bg-surface p-4">
          <h2 className="flex items-center gap-2 font-extrabold text-accent-ink"><Icon name="trophy" />{' '}{tr('Rekor Pribadi Baru!')}</h2>
          <ul className="mt-2 space-y-2">
            {records.map((r) => (
              <li key={r.exerciseId + r.kind}>
                <span className="text-sm font-bold">{names.get(r.exerciseId)}</span>
                <span className="block text-xs text-muted">
                  {KIND_LABELS[r.kind]}: {formatWeight(r.value, unit)} (+{formatWeight(r.value - (r.previousValue ?? 0), unit)})
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ul className="mt-4 divide-y divide-line rounded-3xl border border-line bg-surface px-4">
        {workout.exercises.map((e) => (
          <li key={e.id} className="flex justify-between gap-3 py-3 text-sm">
            <span className="font-bold">{e.exerciseName}</span>
            <span className="shrink-0 text-muted">{e.sets.length}{' '}{tr('set')}</span>
          </li>
        ))}
      </ul>
      <Link to={`/bagikan/${workout.id}`} className={`${LINK} mt-4 w-full gap-2`}>
        <Icon name="share" className="size-5" />{' '}{tr('Bagikan')}
      </Link>
      <Link to="/" className="mt-2 flex min-h-12 items-center justify-center rounded-full bg-raised font-bold">{tr('Tutup')}</Link>
    </div>
  )
}
