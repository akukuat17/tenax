import { SplitPicks } from '../home/SplitPicks'
import { RoutinePreview } from './RoutinePreview'
import { useSwap } from './useSwap'
import { tr } from '../../lib/i18n'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon } from '../../components/ui/Icon'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { useRoutines } from '../../hooks/useRoutines'
import { useStartSession } from '../../hooks/useStartSession'
import { duplicateRoutine, formatTarget, restSummary } from '../../lib/routine'
import { routineRepository } from '../../storage/repositories/routineRepository'
import { CATEGORIES, type Exercise, type Routine } from '../../types'

const NEW_LINK = 'inline-flex min-h-11 items-center gap-1 rounded-full bg-accent px-4 text-sm font-extrabold text-on-accent'

export function RoutineListPage() {
  const routines = useRoutines()
  const exercises = useExercises()
  const toast = useToast()
  const start = useStartSession()
  const [params, setParams] = useSearchParams()
  const [deleting, setDeleting] = useState<Routine | null>(null)
  const [preview, setPreview] = useState<Routine | null>(null)
  const byId = new Map(exercises.map((item) => [item.id, item]))
  const selected = routines.find((r) => r.id === params.get('pilih')) ?? routines[0]
  const select = (id: string) => setParams({ pilih: id }, { replace: true })

  const attempt = (action: () => void, success: string) => {
    try {
      action()
      toast(success)
    } catch (error) {
      toast((error as Error).message)
    }
  }

  const duplicate = (routine: Routine) => {
    const copy = duplicateRoutine(routine, routines.map((r) => r.name))
    attempt(() => {
      routineRepository.save(copy)
      select(copy.id)
    }, tr('Rutinitas diduplikat'))
  }

  return (
    <>
      <PageHeader title={tr('Rutinitas')}>
        <Link to="/rutinitas/baru" className={NEW_LINK}>
          <Icon name="plus" className="size-5" />{' '}{tr('Buat Baru')}
        </Link>
      </PageHeader>

      {!selected ? (
        <div className="mt-1">
          <EmptyState
            title={tr('Belum ada rutinitas')}
            message={tr('Susun daftar latihanmu sekali, lalu pakai berulang kali.')}
            action={<Link to="/rutinitas/baru" className={NEW_LINK}><Icon name="plus" className="size-5" />{' '}{tr('Buat rutinitas')}</Link>}
          />
        </div>
      ) : (
        <div className="mt-1 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          <Featured
            routine={selected}
            exercises={byId}
            onStart={() => start(selected)}
            onOpen={() => setPreview(selected)}
            onDuplicate={() => duplicate(selected)}
            onDelete={() => setDeleting(selected)}
          />
          {routines.length > 1 && (
            <ul aria-label={tr('Rutinitas lain')} className="space-y-3">
              {routines.filter((r) => r.id !== selected.id).map((routine) => (
                <li key={routine.id} className="flex items-center gap-3 border-b border-line py-3">
                  <button type="button" aria-label={tr('Lihat {0}', routine.name)} onClick={() => setPreview(routine)} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-extrabold">{routine.name}</span>
                      <span className="block text-xs text-muted">{routine.exercises.length}{' '}{tr('gerakan •')}{' '}{restSummary(routine)}</span>
                    </span>
                    <Icon name="chevron" className="size-5 text-muted" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-6">
        <SplitPicks title={tr('Ambil dari rekomendasi')} />
      </div>

      {preview && <RoutinePreview routine={preview} onClose={() => setPreview(null)} />}

      {deleting && (
        <ConfirmDialog
          title={tr('Hapus rutinitas?')}
          message={tr('"{0}" akan dihapus permanen.', deleting.name)}
          confirmLabel={tr('Hapus')}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            attempt(() => routineRepository.remove(deleting.id), tr('Rutinitas dihapus'))
            setDeleting(null)
          }}
        />
      )}
    </>
  )
}

interface FeaturedProps {
  routine: Routine
  exercises: Map<string, Exercise>
  onStart: () => void
  onOpen: () => void
  onDuplicate: () => void
  onDelete: () => void
}

function Featured({ routine, exercises, onStart, onOpen, onDuplicate, onDelete }: FeaturedProps) {
  const toast = useToast()
  const { swap, picker } = useSwap(routine, (next) => {
    routineRepository.save(next)
    toast(tr('Gerakan diganti'))
  })
  const iconButton = 'flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10'
  return (
    <Card dark className="!p-4 sm:!p-5" aria-label={tr('Rutinitas {0}', routine.name)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {routine.category && (
            <span className="rounded-full bg-accent/20 px-3 py-1 text-[0.6875rem] font-extrabold text-accent">{CATEGORIES[routine.category]}</span>
          )}
          <h2 className="mt-2 text-xl font-extrabold break-words">{routine.name}</h2>
          {routine.description && <p className="mt-1 text-xs text-muted">{routine.description}</p>}
        </div>
        <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-[0.6875rem] font-bold">{routine.exercises.length}{' '}{tr('gerakan')}</span>
      </div>
      <ol className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
        {routine.exercises.map((item, index) => {
          const exercise = exercises.get(item.exerciseId)
          return (
            <li key={item.id} className="flex items-center justify-between gap-2">
              <button type="button" onClick={onOpen} className="flex min-h-9 min-w-0 flex-1 items-center justify-between gap-2 text-left">
                <span className="min-w-0 font-bold">{index + 1}. {exercise?.name ?? tr('Latihan terhapus')}</span>
                <span className="shrink-0 text-muted">{formatTarget(item, exercise?.measure === 'detik')}</span>
              </button>
              <button type="button" aria-label={tr('Ganti {0}', exercise?.name ?? '')} onClick={() => swap(item.id)} className={`${iconButton} !size-9`}><Icon name="swap" className="size-4" /></button>
            </li>
          )
        })}
      </ol>
      <div className="mt-4 flex gap-1.5">
        <button type="button" onClick={onStart} className="flex min-h-12 min-w-0 flex-1 items-center justify-center gap-1 rounded-2xl bg-accent text-sm font-extrabold whitespace-nowrap text-on-accent">
          <Icon name="play" className="size-5" />{' '}{tr('Mulai Latihan')}
        </button>
        <Link to={`/rutinitas/${routine.id}`} aria-label={tr('Ubah rutinitas')} className={iconButton}><Icon name="edit" className="size-5" /></Link>
        <button type="button" aria-label={tr('Duplikat rutinitas')} onClick={onDuplicate} className={iconButton}><Icon name="copy" className="size-5" /></button>
        <button type="button" aria-label={tr('Hapus rutinitas')} onClick={onDelete} className={`${iconButton} text-[#ff8f8f]`}><Icon name="trash" className="size-5" /></button>
      </div>
      {picker}
    </Card>
  )
}
