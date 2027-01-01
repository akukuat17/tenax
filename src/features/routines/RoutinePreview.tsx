import { useState } from 'react'
import { useSettings } from '../../context/SettingsContext'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { useRoutines } from '../../hooks/useRoutines'
import { useStartSession } from '../../hooks/useStartSession'
import { tr } from '../../lib/i18n'
import { duplicateRoutine, LIMITS, newRoutineExercise, restSummary } from '../../lib/routine'
import { routineRepository } from '../../storage/repositories/routineRepository'
import type { Routine, RoutineExercise } from '../../types'
import { ExercisePicker } from '../exercises/ExercisePicker'
import { useSwap } from './useSwap'

const SQUARE = 'flex size-11 shrink-0 items-center justify-center rounded-xl bg-raised disabled:opacity-40'

function Counter({ label, name, value, atMin, atMax, onStep }: { label: string; name: string; value: string; atMin: boolean; atMax: boolean; onStep: (delta: 1 | -1) => void }) {
  const button = 'size-11 shrink-0 rounded-xl text-xl font-bold disabled:opacity-30'
  return (
    <div role="group" aria-label={`${label} ${name}`} className="flex items-center rounded-2xl bg-raised">
      <button type="button" className={button} disabled={atMin} aria-label={tr('Kurangi {0}', label)} onClick={() => onStep(-1)}>−</button>
      <span className="min-w-0 flex-1 text-center leading-tight">
        <span className="block font-extrabold tabular-nums">{value}</span>
        <span className="block text-[0.625rem] text-muted">{label}</span>
      </span>
      <button type="button" className={button} disabled={atMax} aria-label={tr('Tambah {0}', label)} onClick={() => onStep(1)}>+</button>
    </div>
  )
}

/** Isi rutinitas dulu, baru pilih: mulai, ubah, atau salin. */
export function RoutinePreview({ routine: initial, template = false, onClose }: { routine: Routine; template?: boolean; onClose: () => void }) {
  const [routine, setRoutine] = useState(initial)
  const exercises = useExercises()
  const routines = useRoutines()
  const start = useStartSession()
  const navigate = useNavigate()
  const toast = useToast()
  const byId = new Map(exercises.map((e) => [e.id, e]))

  const [adding, setAdding] = useState(false)
  const { settings } = useSettings()

  // Rutinitas sendiri langsung tersimpan; rekomendasi hanya berubah di sini sampai disalin.
  const apply = (next: Routine) => {
    if (!template) {
      try {
        routineRepository.save(next)
      } catch (error) {
        return toast((error as Error).message)
      }
    }
    setRoutine(next)
  }
  const change = (items: RoutineExercise[]) => apply({ ...routine, exercises: items, updatedAt: new Date().toISOString() })
  const patch = (id: string, part: Partial<RoutineExercise>) => change(routine.exercises.map((x) => (x.id === id ? { ...x, ...part } : x)))

  const { swap, picker } = useSwap(routine, (next) => {
    apply(next)
    toast(template ? tr('Tekan Salin untuk menyimpan perubahan ini.') : tr('Gerakan diganti'))
  })

  const edit = () =>
    template ? navigate('/rutinitas/baru', { state: { dari: routine.id, latihan: routine.exercises } }) : navigate(`/rutinitas/${routine.id}`)

  const copy = () => {
    const names = routines.map((r) => r.name)
    const made = duplicateRoutine(routine, names)
    // Templat tidak perlu embel-embel "(salinan)" kalau namanya belum dipakai.
    const next: Routine = {
      id: made.id,
      name: template && !names.includes(routine.name) ? routine.name : made.name,
      category: made.category,
      description: made.description,
      exercises: made.exercises,
      createdAt: made.createdAt,
      updatedAt: made.updatedAt,
    }
    try {
      routineRepository.save(next)
    } catch (error) {
      return toast((error as Error).message)
    }
    toast(tr('Disalin ke rutinitasmu'))
    onClose()
    navigate(`/rutinitas?pilih=${next.id}`)
  }

  return (
    <>
    <Modal title={routine.name} onClose={onClose}>
      <p className="mt-1 text-xs text-muted">{routine.exercises.length}{' '}{tr('gerakan •')}{' '}{restSummary(routine)}</p>
      {routine.description && <p className="mt-1 text-sm text-muted">{routine.description}</p>}
      <ol className="mt-3 divide-y divide-line border-y border-line">
        {routine.exercises.map((item, index) => {
          const exercise = byId.get(item.exerciseId)
          const name = exercise?.name ?? tr('Latihan terhapus')
          const timed = exercise?.measure === 'detik'
          const limit = timed ? LIMITS.seconds : LIMITS.reps
          // Rentang repetisi (mis. 8–12) ikut bergeser bersama batas bawahnya.
          const reps = (delta: number) => {
            const targetReps = Math.min(limit.max, Math.max(limit.min, item.targetReps + delta))
            const moved = targetReps - item.targetReps
            patch(item.id, { targetReps, targetRepsMax: item.targetRepsMax && Math.min(limit.max, item.targetRepsMax + moved) })
          }
          const range = item.targetRepsMax && item.targetRepsMax > item.targetReps ? `${item.targetReps}–${item.targetRepsMax}` : String(item.targetReps)
          return (
            <li key={item.id} className="py-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1 font-bold">{index + 1}. {name}</span>
                <button type="button" aria-label={tr('Ganti {0}', name)} onClick={() => swap(item.id)} className={SQUARE}><Icon name="swap" className="size-5" /></button>
                <button type="button" aria-label={tr('Keluarkan {0}', name)} disabled={routine.exercises.length === 1} onClick={() => change(routine.exercises.filter((x) => x.id !== item.id))} className={`${SQUARE} text-danger`}><Icon name="trash" className="size-5" /></button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Counter label={tr('Set')} name={name} value={String(item.targetSets)} atMin={item.targetSets <= LIMITS.sets.min} atMax={item.targetSets >= LIMITS.sets.max} onStep={(d) => patch(item.id, { targetSets: item.targetSets + d })} />
                <Counter label={timed ? tr('Detik') : 'Rep'} name={name} value={range} atMin={item.targetReps <= limit.min} atMax={(item.targetRepsMax ?? item.targetReps) >= limit.max} onStep={(d) => reps(d * limit.step)} />
              </div>
            </li>
          )
        })}
      </ol>
      <Button variant="secondary" className="mt-3 w-full text-sm" onClick={() => setAdding(true)}>
        <Icon name="plus" className="size-5" />{' '}{tr('Tambah latihan')}
      </Button>
      <div className="sticky bottom-0 -mx-5 mt-3 bg-surface px-5 pt-2 pb-3">
        <Button className="w-full" onClick={() => start(routine)}>
          <Icon name="play" className="size-5" />{' '}{tr('Mulai Latihan')}
        </Button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button variant="secondary" className="!px-2 text-sm" onClick={edit}>
            <Icon name="edit" className="size-5" />{' '}{tr('Ubah')}
          </Button>
          <Button variant="secondary" className="!px-2 text-sm" onClick={copy}>
            <Icon name="copy" className="size-5" />{' '}{tr('Salin')}
          </Button>
        </div>
      </div>
    </Modal>
    {picker}
    {adding && (
      <ExercisePicker
        exercises={exercises}
        onClose={() => setAdding(false)}
        onAdd={(selected) => {
          setAdding(false)
          change([...routine.exercises, ...selected.map((e) => newRoutineExercise(e.id, settings.defaultRestSeconds, e.measure === 'detik'))])
        }}
      />
    )}
    </>
  )
}
