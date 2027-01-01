import { useState } from 'react'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { tr } from '../../lib/i18n'
import { swapExercise } from '../../lib/routine'
import type { Routine } from '../../types'
import { ExercisePicker } from '../exercises/ExercisePicker'

/** Ganti satu gerakan langsung dari daftar rutinitas. `picker` harus dirender di luar modal lain. */
export function useSwap(routine: Routine, onChange: (next: Routine) => void) {
  const exercises = useExercises()
  const toast = useToast()
  const [itemId, setItemId] = useState<string | null>(null)
  const item = routine.exercises.find((x) => x.id === itemId)
  const old = item && exercises.find((e) => e.id === item.exerciseId)

  const picker = item && (
    <ExercisePicker
      exercises={exercises}
      replace={old}
      onClose={() => setItemId(null)}
      onAdd={([next]) => {
        setItemId(null)
        try {
          onChange({
            ...routine,
            updatedAt: new Date().toISOString(),
            exercises: routine.exercises.map((x) => (x.id === item.id ? swapExercise(x, next.id, old?.measure === 'detik', next.measure === 'detik') : x)),
          })
        } catch (error) {
          toast((error as Error).message)
        }
      }}
    />
  )
  return { swap: setItemId, picker }
}
