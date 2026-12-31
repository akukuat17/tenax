import { isStretch } from '../data/exercises'
import { tr } from './i18n'
import { EQUIPMENT, MUSCLES, type Exercise, type Muscle } from '../types'

/** Kelompok otot pada chip filter, mengikuti desain ("Kaki", "Lengan"). */
export const MUSCLE_GROUPS: Record<string, { label: string; muscles: Muscle[] }> = {
  dada: { label: tr('Dada'), muscles: ['dada'] },
  punggung: { label: tr('Punggung'), muscles: ['punggung'] },
  kaki: { label: tr('Kaki'), muscles: ['paha-depan', 'paha-belakang', 'bokong', 'betis'] },
  bahu: { label: tr('Bahu'), muscles: ['bahu'] },
  lengan: { label: tr('Lengan'), muscles: ['bisep', 'trisep', 'lengan-bawah'] },
  perut: { label: tr('Perut'), muscles: ['perut'] },
  'seluruh-tubuh': { label: tr('Seluruh tubuh'), muscles: ['seluruh-tubuh'] },
}

export const STRETCH = 'peregangan'

export const labelOf = (item: Exercise) => (isStretch(item.id) ? tr('Peregangan') : groupLabel(item.muscle))

export const groupLabel = (muscle: Muscle) =>
  Object.values(MUSCLE_GROUPS).find((group) => group.muscles.includes(muscle))?.label ?? MUSCLES[muscle]

/** Setiap kata yang diketik harus cocok dengan nama, otot, atau alat. */
export function filterExercises(list: Exercise[], query: string, group: string, equipment: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const muscles = MUSCLE_GROUPS[group]?.muscles
  return list.filter((item) => {
    if (group === STRETCH && !isStretch(item.id)) return false
    if (muscles && !muscles.includes(item.muscle)) return false
    if (equipment && item.equipment !== equipment) return false
    const text = `${item.name} ${MUSCLES[item.muscle]} ${groupLabel(item.muscle)} ${labelOf(item)} ${EQUIPMENT[item.equipment]}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
