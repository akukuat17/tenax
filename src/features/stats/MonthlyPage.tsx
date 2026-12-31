import { useMemo, useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { useExercises } from '../../hooks/useExercises'
import { useWorkouts } from '../../hooks/useWorkouts'
import { dayKey } from '../../lib/dates'
import { LOCALE, tr } from '../../lib/i18n'
import { between, setsByMuscle } from '../../lib/muscles'
import { allRecords } from '../../lib/records'
import { BodyMap } from './BodyMap'
import { SubPage } from './common'
import { ExerciseCountList } from './ExerciseCountList'
import { exerciseCounts, totals } from './summary'
import { TotalsGrid } from './TotalsGrid'

export function MonthlyPage() {
  const workouts = useWorkouts()
  const exercises = useExercises()
  const [offset, setOffset] = useState(0)
  const today = new Date()
  const month = (delta: number) => new Date(today.getFullYear(), today.getMonth() + offset + delta, 1)
  const [from, to] = [month(0).getTime(), month(1).getTime()]
  const now = between(workouts, from, to)
  const before = between(workouts, month(-1).getTime(), from)
  const records = useMemo(() => allRecords(workouts), [workouts])
  const newRecords = records.filter((r) => Date.parse(r.achievedAt) >= from && Date.parse(r.achievedAt) < to).length
  const activeDays = new Set(now.map((w) => dayKey(new Date(w.startedAt)))).size
  const arrow = 'flex size-11 items-center justify-center rounded-full bg-raised disabled:opacity-30'

  return (
    <SubPage title={tr('Laporan bulanan')}>
      <div className="flex items-center justify-between">
        <button type="button" className={arrow} aria-label={tr('Bulan sebelumnya')} onClick={() => setOffset(offset - 1)}><Icon name="back" /></button>
        <h2 className="font-extrabold" aria-live="polite">{month(0).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })}</h2>
        <button type="button" className={`${arrow} rotate-180`} aria-label={tr('Bulan berikutnya')} disabled={offset === 0} onClick={() => setOffset(offset + 1)}><Icon name="back" /></button>
      </div>
      <p className="text-center text-sm text-muted">{tr('{0} hari latihan, {1} rekor baru', activeDays, newRecords)}</p>
      <TotalsGrid now={totals(now)} before={totals(before)} />
      <Card><BodyMap sets={setsByMuscle(now, exercises)} /></Card>
      <h3 className="text-xs font-extrabold tracking-wider text-muted uppercase">{tr('Gerakan utama')}</h3>
      <ExerciseCountList items={exerciseCounts(now).slice(0, 5)} />
    </SubPage>
  )
}
