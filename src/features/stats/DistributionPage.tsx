import { useState } from 'react'
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts'
import { Card } from '../../components/ui/Card'
import { useExercises } from '../../hooks/useExercises'
import { useWorkouts } from '../../hooks/useWorkouts'
import { tr } from '../../lib/i18n'
import { between, GROUPS, groupSets, setsByMuscle } from '../../lib/muscles'
import { PeriodPicker, periodOf, SubPage } from './common'
import { totals } from './summary'
import { TotalsGrid } from './TotalsGrid'

export default function DistributionPage() {
  const workouts = useWorkouts()
  const exercises = useExercises()
  const [days, setDays] = useState(30)
  const { from, to, previous } = periodOf(days)
  const now = between(workouts, from, to)
  const before = between(workouts, previous, from)
  const current = groupSets(setsByMuscle(now, exercises))
  const last = groupSets(setsByMuscle(before, exercises))
  const data = GROUPS.map((g, i) => ({ label: g.label, current: current[i], previous: last[i] }))

  return (
    <SubPage title={tr('Distribusi otot')}>
      <PeriodPicker value={days} onChange={setDays} />
      <Card>
        <div className="h-72" role="img" aria-label={data.map((d) => tr('{0}: {1} set, sebelumnya {2}', d.label, d.current, d.previous)).join('; ')}>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data} outerRadius="70%">
              <PolarGrid stroke="var(--line)" />
              <PolarAngleAxis dataKey="label" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
              <PolarRadiusAxis tick={false} axisLine={false} />
              <Radar dataKey="previous" stroke="var(--muted)" fill="var(--muted)" fillOpacity={0.15} strokeDasharray="4 3" isAnimationActive={false} />
              <Radar dataKey="current" stroke="var(--chart)" fill="var(--chart)" fillOpacity={0.3} strokeWidth={2} isAnimationActive={false} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <p className="flex justify-center gap-4 text-xs text-muted">
          <span><span className="mr-1 inline-block size-2 rounded-full bg-(--chart)" />{tr('Sekarang')}</span>
          <span><span className="mr-1 inline-block size-2 rounded-full bg-muted" />{tr('Sebelumnya')}</span>
        </p>
      </Card>
      <TotalsGrid now={totals(now)} before={totals(before)} />
    </SubPage>
  )
}
