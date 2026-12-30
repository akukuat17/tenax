import { tr } from '../../lib/i18n'
import { Link, useLocation } from 'react-router-dom'
import { useSettings } from '../../context/SettingsContext'
import { relativeDay, shortDate } from '../../lib/dates'
import { completedSetCount, workoutVolume } from '../../lib/stats'
import { formatShortDuration, minutesOf } from '../../lib/time'
import { formatWeight } from '../../lib/units'
import type { Workout } from '../../types'

export function WorkoutCard({ workout, records, relative = false }: { workout: Workout; records: number; relative?: boolean }) {
  const { unit } = useSettings().settings
  const { pathname, search } = useLocation()
  return (
    <Link
      to={{ pathname: `/riwayat/${workout.id}`, search: pathname.startsWith('/riwayat') ? search : '' }}
      className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-surface p-4 hover:border-accent"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-extrabold">{workout.name}</span>
        <span className="block text-xs text-muted">
          {(relative ? relativeDay : shortDate)(workout.startedAt)} • {formatShortDuration(minutesOf(workout.startedAt, workout.endedAt))} •{' '}
          {completedSetCount(workout)}{' '}{tr('set')}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-sm font-extrabold text-accent-ink">{formatWeight(workoutVolume(workout), unit)}</span>
        {records > 0 && <span className="text-[0.6875rem] font-bold text-muted">{records}{' '}{tr('PR')}</span>}
      </span>
    </Link>
  )
}
