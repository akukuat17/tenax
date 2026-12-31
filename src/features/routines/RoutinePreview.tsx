import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { useRoutines } from '../../hooks/useRoutines'
import { useStartSession } from '../../hooks/useStartSession'
import { tr } from '../../lib/i18n'
import { duplicateRoutine, formatTarget, restSummary } from '../../lib/routine'
import { routineRepository } from '../../storage/repositories/routineRepository'
import type { Routine } from '../../types'

/** Isi rutinitas dulu, baru pilih: mulai, ubah, atau salin. */
export function RoutinePreview({ routine, template = false, onClose }: { routine: Routine; template?: boolean; onClose: () => void }) {
  const exercises = useExercises()
  const routines = useRoutines()
  const start = useStartSession()
  const navigate = useNavigate()
  const toast = useToast()
  const byId = new Map(exercises.map((e) => [e.id, e]))

  const edit = () =>
    template ? navigate('/rutinitas/baru', { state: { dari: routine.id } }) : navigate(`/rutinitas/${routine.id}`)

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
    <Modal title={routine.name} onClose={onClose}>
      <p className="mt-1 text-xs text-muted">{routine.exercises.length}{' '}{tr('gerakan •')}{' '}{restSummary(routine)}</p>
      {routine.description && <p className="mt-1 text-sm text-muted">{routine.description}</p>}
      <ol className="mt-3 divide-y divide-line border-y border-line">
        {routine.exercises.map((item, index) => {
          const exercise = byId.get(item.exerciseId)
          return (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="min-w-0 font-bold">{index + 1}. {exercise?.name ?? tr('Latihan terhapus')}</span>
              <span className="shrink-0 text-xs text-muted">{formatTarget(item, exercise?.measure === 'detik')}</span>
            </li>
          )
        })}
      </ol>
      <Button className="mt-4 w-full" onClick={() => start(routine)}>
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
    </Modal>
  )
}
