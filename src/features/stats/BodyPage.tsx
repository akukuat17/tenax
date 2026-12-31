import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { useExercises } from '../../hooks/useExercises'
import { useWorkouts } from '../../hooks/useWorkouts'
import { addDays, shortDate, startOfWeek } from '../../lib/dates'
import { tr } from '../../lib/i18n'
import { between, setsByMuscle } from '../../lib/muscles'
import { MUSCLES, type Muscle } from '../../types'
import { BodyMap } from './BodyMap'
import { SubPage } from './common'

export function BodyPage() {
  const workouts = useWorkouts()
  const exercises = useExercises()
  const [offset, setOffset] = useState(0)
  const from = addDays(startOfWeek(new Date()), offset * 7)
  const sets = setsByMuscle(between(workouts, from.getTime(), addDays(from, 7).getTime()), exercises)
  const muscles = (Object.keys(MUSCLES) as Muscle[]).sort((a, b) => sets[b] - sets[a])
  const total = muscles.reduce((sum, m) => sum + sets[m], 0)
  const arrow = 'flex size-11 items-center justify-center rounded-full bg-raised disabled:opacity-30'

  return (
    <SubPage title={tr('Distribusi tubuh')}>
      <Card>
        <div className="flex items-center justify-between">
          <button type="button" className={arrow} aria-label={tr('Minggu sebelumnya')} onClick={() => setOffset(offset - 1)}><Icon name="back" /></button>
          <h2 className="text-sm font-extrabold" aria-live="polite">{shortDate(from.toISOString())} – {shortDate(addDays(from, 6).toISOString())}</h2>
          <button type="button" className={`${arrow} rotate-180`} aria-label={tr('Minggu berikutnya')} disabled={offset === 0} onClick={() => setOffset(offset + 1)}><Icon name="back" /></button>
        </div>
        <div className="mt-4"><BodyMap sets={sets} /></div>
      </Card>
      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted"><th scope="col" className="pb-2 text-left">{tr('Otot')}</th><th scope="col" className="pb-2 text-right">{tr('Set')}</th></tr>
          </thead>
          <tbody>
            <tr className="border-t border-line font-extrabold"><th scope="row" className="py-2 text-left">{tr('Total')}</th><td className="text-right tabular-nums">{total}</td></tr>
            {muscles.map((m) => (
              <tr key={m} className={`border-t border-line ${sets[m] ? '' : 'text-muted'}`}>
                <th scope="row" className="py-2 text-left font-bold">{MUSCLES[m]}</th><td className="text-right tabular-nums">{sets[m]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </SubPage>
  )
}
