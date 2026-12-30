import { Dropdown } from '../../components/ui/Dropdown'
import { tr } from '../../lib/i18n'
import { useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { FIELD } from '../../components/ui/fields'
import { Modal } from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { createId } from '../../lib/id'
import { exerciseRepository } from '../../storage/repositories/exerciseRepository'
import { EQUIPMENT, MUSCLES, type Equipment, type Exercise, type Measure, type Muscle } from '../../types'

interface Props {
  exercise?: Exercise
  existingNames: string[]
  onClose: () => void
}

export function ExerciseForm({ exercise, existingNames, onClose }: Props) {
  const toast = useToast()
  const [name, setName] = useState(exercise?.name ?? '')
  const [muscle, setMuscle] = useState<Muscle>(exercise?.muscle ?? 'dada')
  const [equipment, setEquipment] = useState<Equipment>(exercise?.equipment ?? 'barbel')
  const [measure, setMeasure] = useState<Measure>(exercise?.measure ?? 'repetisi')
  const [instructions, setInstructions] = useState(exercise?.instructions.join('\n') ?? '')
  const [error, setError] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const clean = name.trim()
    if (!clean) return setError(tr('Nama latihan wajib diisi.'))
    const taken = existingNames.some(
      (other) => other.toLowerCase() === clean.toLowerCase() && other !== exercise?.name,
    )
    if (taken) return setError(tr('Sudah ada latihan dengan nama itu.'))
    try {
      exerciseRepository.save({
        id: exercise?.id ?? `sendiri-${createId()}`,
        name: clean,
        muscle,
        equipment,
        measure,
        secondaryMuscles: exercise?.secondaryMuscles ?? [],
        instructions: instructions.split('\n').map((line) => line.trim()).filter(Boolean),
        commonMistakes: [],
        isCustom: true,
      })
    } catch (failure) {
      return setError((failure as Error).message)
    }
    toast(exercise ? tr('Latihan diperbarui') : tr('Latihan ditambahkan'))
    onClose()
  }

  return (
    <Modal title={exercise ? tr('Ubah latihan') : tr('Latihan baru')} onClose={onClose}>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <label className="block text-sm font-semibold">
          {tr('Nama')}
          <input className={`${FIELD} mt-1`} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="block text-sm font-semibold">
          {tr('Otot utama')}
          <Dropdown<Muscle> label={tr('Otot utama')} className={`${FIELD} mt-1`} value={muscle} options={Object.entries(MUSCLES).map(([value, label]) => ({ value: value as Muscle, label }))} onChange={setMuscle} />
        </div>
        <div className="block text-sm font-semibold">
          {tr('Alat')}
          <Dropdown<Equipment> label={tr('Alat')} className={`${FIELD} mt-1`} value={equipment} options={Object.entries(EQUIPMENT).map(([value, label]) => ({ value: value as Equipment, label }))} onChange={setEquipment} />
        </div>
        <div className="block text-sm font-semibold">
          {tr('Dihitung dalam')}
          <Dropdown<Measure> label={tr('Dihitung dalam')} className={`${FIELD} mt-1`} value={measure} options={[{ value: 'repetisi', label: tr('Repetisi') }, { value: 'detik', label: tr('Detik (ditahan)') }]} onChange={setMeasure} />
        </div>
        <label className="block text-sm font-semibold">
          {tr('Instruksi (opsional, satu langkah per baris)')}
          <textarea className={`${FIELD} mt-1 py-2`} rows={4} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
        </label>
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>{tr('Batal')}</Button>
          <Button type="submit">{tr('Simpan')}</Button>
        </div>
      </form>
    </Modal>
  )
}
