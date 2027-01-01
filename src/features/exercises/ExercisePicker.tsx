import { Dropdown } from '../../components/ui/Dropdown'
import { tr } from '../../lib/i18n'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { FIELD } from '../../components/ui/fields'
import { Modal } from '../../components/ui/Modal'
import { useLimit } from '../../hooks/useLimit'
import { filterExercises, MUSCLE_GROUPS } from '../../lib/exerciseFilter'
import { EQUIPMENT, MUSCLES, type Exercise } from '../../types'

interface Props {
  exercises: Exercise[]
  onAdd: (selected: Exercise[]) => void
  onClose: () => void
  /** Mode ganti: sekali ketuk langsung memilih, filter awal mengikuti otot gerakan lama. */
  replace?: Exercise
}

export function ExercisePicker({ exercises, onAdd, onClose, replace }: Props) {
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState(() => Object.entries(MUSCLE_GROUPS).find(([, group]) => replace && group.muscles.includes(replace.muscle))?.[0] ?? '')
  const [equipment, setEquipment] = useState('')
  const [selected, setSelected] = useState<string[]>([])

  const shown = filterExercises(exercises, query, muscle, equipment)

  const [limit, more] = useLimit(`${query}|${muscle}|${equipment}`)

  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))

  return (
    <Modal title={replace ? tr('Ganti {0}', replace.name) : tr('Pilih latihan')} onClose={onClose}>
      {replace && <p className="text-xs text-muted">{tr('Ketuk salah satu gerakan pengganti.')}</p>}
      <input type="search" aria-label={tr('Cari latihan')} placeholder={tr('Cari latihan…')} className={`${FIELD} mt-3`} value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Dropdown
          label={tr('Filter otot')}
          className={FIELD}
          value={muscle}
          options={[{ value: '', label: tr('Semua otot') }, ...Object.entries(MUSCLE_GROUPS).map(([value, group]) => ({ value, label: group.label }))]}
          onChange={setMuscle}
        />
        <Dropdown
          label={tr('Filter alat')}
          className={FIELD}
          value={equipment}
          options={[{ value: '', label: tr('Semua alat') }, ...Object.entries(EQUIPMENT).map(([value, label]) => ({ value, label }))]}
          onChange={setEquipment}
        />
      </div>

      <ul className="mt-2 h-[45dvh] space-y-1 overflow-y-auto">
        {shown.slice(0, limit).map((item) => (
          <li key={item.id}>
            {replace ? (
              <button type="button" disabled={item.id === replace.id} onClick={() => onAdd([item])} className="flex min-h-12 w-full flex-col justify-center rounded-xl px-2 py-1 text-left hover:bg-raised disabled:opacity-40">
                <span className="block font-semibold">{item.name}</span>
                <span className="block text-sm text-muted">{MUSCLES[item.muscle]} · {EQUIPMENT[item.equipment]}</span>
              </button>
            ) : (
              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-2 py-1 has-checked:bg-raised">
                <input type="checkbox" className="size-5 shrink-0 accent-accent" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} />
                <span>
                  <span className="block font-semibold">{item.name}</span>
                  <span className="block text-sm text-muted">{MUSCLES[item.muscle]} · {EQUIPMENT[item.equipment]}</span>
                </span>
              </label>
            )}
          </li>
        ))}
        {shown.length > limit && (
          <li><Button variant="secondary" className="w-full text-sm" onClick={more}>{tr('Tampilkan lebih banyak ({0} lagi)', shown.length - limit)}</Button></li>
        )}
        {shown.length === 0 && <li className="py-6 text-center text-muted">{tr('Tidak ada latihan yang cocok.')}</li>}
      </ul>

      <div className="mt-3 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>{tr('Batal')}</Button>
        {!replace && <Button
          disabled={selected.length === 0}
          className="disabled:opacity-40"
          onClick={() => onAdd(selected.flatMap((id) => exercises.find((item) => item.id === id) ?? []))}
        >
          {tr('Tambahkan')}{selected.length > 0 && ` (${selected.length})`}
        </Button>}
      </div>
    </Modal>
  )
}
