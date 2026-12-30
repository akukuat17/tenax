import { tr } from '../../lib/i18n'
import { Card } from '../../components/ui/Card'
import { useSettings } from '../../context/SettingsContext'
import { addDays, dayKey, startOfWeek } from '../../lib/dates'
import { workoutVolume } from '../../lib/stats'
import { formatNumber, formatWeight, fromKg } from '../../lib/units'
import type { Workout } from '../../types'

const DAYS = [tr('Senin'), tr('Selasa'), tr('Rabu'), tr('Kamis'), tr('Jumat'), tr('Sabtu'), tr('Minggu')]

/** Volume per hari: minggu ini (oranye) di samping minggu lalu (abu-abu). */
export function WeeklyVolume({ history }: { history: Workout[] }) {
  const { unit } = useSettings().settings
  const totals = new Map<string, number>()
  for (const workout of history) {
    const key = dayKey(new Date(workout.startedAt))
    totals.set(key, (totals.get(key) ?? 0) + workoutVolume(workout))
  }
  const monday = startOfWeek(new Date())
  const days = DAYS.map((name, i) => ({
    name,
    now: totals.get(dayKey(addDays(monday, i))) ?? 0,
    before: totals.get(dayKey(addDays(monday, i - 7))) ?? 0,
  }))
  const max = Math.max(1, ...days.flatMap((d) => [d.now, d.before]))
  const total = days.reduce((sum, d) => sum + d.now, 0)
  const previous = days.reduce((sum, d) => sum + d.before, 0)
  const height = (value: number) => ({ height: value > 0 ? `max(4px, ${(value / max) * 100}%)` : 0 })
  const today = (new Date().getDay() + 6) % 7

  return (
    <Card className="!p-4">
      <h2 className="text-xs font-bold text-muted">{tr('Volume Mingguan')}</h2>
      <p className="flex items-baseline gap-1">
        <span className="text-2xl font-extrabold">{formatNumber(fromKg(total, unit))}</span>
        <span className="text-sm font-bold text-muted">{unit}</span>
      </p>
      <p className="text-xs text-muted">{tr('Minggu lalu:')}{' '}{formatWeight(previous, unit)}</p>
      <ul className="mt-3 grid grid-cols-7 gap-1">
        {days.map((day, i) => (
          <li key={day.name} title={tr('{0}: {1} (minggu lalu {2})', day.name, formatWeight(day.now, unit), formatWeight(day.before, unit))}>
            <div aria-hidden="true" className="flex h-28 items-end justify-center gap-1">
              <span className="w-2 rounded-full bg-muted/35" style={height(day.before)} />
              <span className="w-2 rounded-full bg-accent" style={height(day.now)} />
            </div>
            <span aria-hidden="true" className={`mt-1 block text-center text-[0.6875rem] ${i === today ? 'font-extrabold' : 'text-muted'}`}>{day.name.slice(0, 3)}</span>
            <span className="sr-only">
              {day.name}: {formatWeight(day.now, unit)}{tr(', minggu lalu')}{' '}{formatWeight(day.before, unit)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-accent" />{' '}{tr('Minggu ini')}</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-muted/35" />{' '}{tr('Minggu lalu')}</span>
      </p>
    </Card>
  )
}
