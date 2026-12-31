import { useState } from 'react'
import { useWorkouts } from '../../hooks/useWorkouts'
import { tr } from '../../lib/i18n'
import { between } from '../../lib/muscles'
import { PeriodPicker, periodOf, SubPage } from './common'
import { ExerciseCountList } from './ExerciseCountList'
import { exerciseCounts } from './summary'

export function MainExercisesPage() {
  const workouts = useWorkouts()
  const [days, setDays] = useState(30)
  const { from, to } = periodOf(days)
  return (
    <SubPage title={tr('Gerakan utama')}>
      <PeriodPicker value={days} onChange={setDays} />
      <ExerciseCountList items={exerciseCounts(between(workouts, from, to))} />
    </SubPage>
  )
}
