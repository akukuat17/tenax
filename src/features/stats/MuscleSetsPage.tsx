import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '../../components/ui/Card'
import { Dropdown } from '../../components/ui/Dropdown'
import { FIELD } from '../../components/ui/fields'
import { useExercises } from '../../hooks/useExercises'
import { useWorkouts } from '../../hooks/useWorkouts'
import { addDays, shortDate, startOfWeek } from '../../lib/dates'
import { tr } from '../../lib/i18n'
import { between, setsByMuscle } from '../../lib/muscles'
import { MUSCLES, type Muscle } from '../../types'
import { SubPage } from './common'

const tick = { fill: 'var(--muted)', fontSize: 11 }

export default function MuscleSetsPage() {
  const workouts = useWorkouts()
  const exercises = useExercises()
  const [muscle, setMuscle] = useState<Muscle>('dada')
  const start = startOfWeek(new Date())
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const from = addDays(start, (i - 7) * 7)
    const sets = setsByMuscle(between(workouts, from.getTime(), addDays(from, 7).getTime()), exercises)
    return { label: shortDate(from.toISOString()), sets }
  })
  const data = weeks.map((w) => ({ label: w.label, value: w.sets[muscle] }))

  return (
    <SubPage title={tr('Set per otot')}>
      <Dropdown
        label={tr('Otot')}
        className={FIELD}
        value={muscle}
        options={(Object.keys(MUSCLES) as Muscle[]).map((m) => ({ value: m, label: MUSCLES[m] }))}
        onChange={setMuscle}
      />
      <Card>
        <p className="text-xs text-muted">{tr('Set kerja per minggu, 8 minggu terakhir')}</p>
        <div className="mt-2 h-56" role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(', ')}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="var(--line)" vertical={false} />
              <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} minTickGap={8} />
              <YAxis width={28} allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: 'var(--raised)' }}
                contentStyle={{ background: 'var(--raised)', border: '1px solid var(--line)', borderRadius: 12 }}
                labelStyle={{ color: 'var(--muted)' }}
                itemStyle={{ color: 'var(--ink)' }}
                formatter={(value) => [String(value), tr('Set')]}
              />
              <Bar dataKey="value" fill="var(--chart)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </SubPage>
  )
}
