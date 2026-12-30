import { tr } from '../../lib/i18n'
import { lazy, Suspense, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { useRoutines } from '../../hooks/useRoutines'
import { exerciseRepository } from '../../storage/repositories/exerciseRepository'
import { EQUIPMENT, MUSCLES, type Exercise } from '../../types'
import { ExerciseForm } from './ExerciseForm'

const ExerciseAnimation = lazy(() => import('./ExerciseAnimation'))

const NO_SHARES: number[] = []

export function ExerciseDetailSheet() {
  const { id } = useParams()
  const exercises = useExercises()
  const exercise = exercises.find((item) => item.id === id)

  const close = useClose()

  if (!exercise) {
    return (
      <Modal title={tr('Latihan tidak ditemukan')} onClose={close}>
        <p className="mt-2 text-muted">{tr('Latihan ini mungkin sudah dihapus.')}</p>
      </Modal>
    )
  }
  return <Detail key={exercise.id} exercise={exercise} names={exercises.map((e) => e.name)} />
}

function Detail({ exercise, names }: { exercise: Exercise; names: string[] }) {
  const navigate = useNavigate()
  const toast = useToast()
  const usedIn = useRoutines().filter((r) => r.exercises.some((e) => e.exerciseId === exercise.id)).length
  const [mistake, setMistake] = useState<Exercise['commonMistakes'][number] | null>(null)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const remove = () => {
    try {
      exerciseRepository.remove(exercise.id)
      toast(tr('Latihan dihapus'))
      navigate('/latihan', { replace: true })
    } catch (error) {
      toast((error as Error).message)
      setDeleting(false)
    }
  }

  const close = useClose()
  const chip = 'rounded-full px-3 py-1 text-[0.6875rem] font-extrabold'

  return (
    <>
      <Modal
        wide
        title={exercise.name}
        onClose={close}
        eyebrow={
          <>
            <span className={`${chip} bg-accent/20 text-accent-ink`}>{MUSCLES[exercise.muscle]}</span>
            <span className={`${chip} bg-raised`}>{EQUIPMENT[exercise.equipment]}</span>
          </>
        }
      >
        {exercise.secondaryMuscles.length > 0 && (
          <p className="mt-1 text-xs text-muted">{tr('Otot pendukung:')}{' '}{exercise.secondaryMuscles.map((m) => MUSCLES[m]).join(', ')}</p>
        )}
        <div className={`mt-4 grid grid-cols-1 gap-5 ${exercise.animationId ? 'lg:grid-cols-2' : ''}`}>
          {exercise.animationId && (
            <div className="min-w-0">
              <Suspense fallback={<div className="flex h-80 items-center justify-center text-muted">{tr('Memuat animasi…')}</div>}>
                <ExerciseAnimation animationId={exercise.animationId} shares={exercise.animationShares ?? NO_SHARES} name={exercise.name} mistake={mistake} />
              </Suspense>
              <p className="mt-2 text-xs text-muted">{tr('Geser untuk memutar. Gerakan 3D adalah perkiraan, bukan saran medis.')}</p>
            </div>
          )}
          <div>
            <h3 className="text-[0.6875rem] font-bold tracking-wider text-muted uppercase">{tr('Instruksi Singkat')}</h3>
            {exercise.instructions.length > 0 ? (
              <ol className="mt-2 space-y-2 text-sm">
                {exercise.instructions.map((step, index) => (
                  <li key={index} className="flex gap-3">
                    <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-raised text-xs font-extrabold text-accent-ink">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 text-sm text-muted">{tr('Belum ada instruksi.')}</p>
            )}

            {exercise.commonMistakes.length > 0 && (
              <>
                <h3 className="mt-5 text-[0.6875rem] font-bold tracking-wider text-muted uppercase">{tr('Kesalahan umum')}</h3>
                <p className="text-xs text-muted">{tr('Ketuk untuk melihatnya di animasi.')}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {exercise.commonMistakes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={mistake?.id === item.id}
                      onClick={() => setMistake(mistake?.id === item.id ? null : item)}
                      className={`min-h-11 rounded-2xl border px-3 text-left text-xs font-bold ${mistake?.id === item.id ? 'border-danger text-danger' : 'border-line'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          {exercise.isCustom && (
            <>
              <Button variant="secondary" onClick={() => setEditing(true)}>{tr('Ubah')}</Button>
              <Button variant="danger" onClick={() => setDeleting(true)}>{tr('Hapus')}</Button>
            </>
          )}
          <Button variant="secondary" className="flex-1" onClick={close}>{tr('Tutup')}</Button>
        </div>
      </Modal>

      {editing && <ExerciseForm exercise={exercise} existingNames={names} onClose={() => setEditing(false)} />}
      {deleting && (
        <ConfirmDialog
          title={tr('Hapus latihan?')}
          message={tr('"{0}" akan dihapus permanen.{1}', exercise.name, usedIn > 0 ? tr(' Latihan ini dipakai di {0} rutinitas.', usedIn) : '')}
          confirmLabel={tr('Hapus')}
          onConfirm={remove}
          onCancel={() => setDeleting(false)}
        />
      )}
    </>
  )
}

/** Kembali ke halaman asal (daftar atau sesi); kalau dibuka lewat tautan langsung, ke daftar. */
function useClose() {
  const navigate = useNavigate()
  const { key } = useLocation()
  return () => (key === 'default' ? navigate('/latihan', { replace: true }) : navigate(-1))
}
