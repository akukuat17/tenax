import { Dropdown } from '../../components/ui/Dropdown'
import { tr } from '../../lib/i18n'
import { Icon } from '../../components/ui/Icon'
import { useSettings } from '../../context/SettingsContext'
import { formatNumber, fromKg, toKg } from '../../lib/units'
import type { Measure, SetType, WorkoutSet } from '../../types'
import { DecimalInput } from './DecimalInput'

export const SET_GRID = 'grid grid-cols-[2.75rem_minmax(0,1fr)_4.25rem_3.25rem_2.75rem] items-center gap-1.5 px-1'

const TYPES: Record<SetType, { label: string; short: string }> = {
  pemanasan: { label: tr('Pemanasan'), short: 'P' },
  normal: { label: tr('Normal'), short: '' },
  drop: { label: tr('Drop set'), short: 'D' },
  gagal: { label: tr('Gagal'), short: 'G' },
}

interface Props {
  set: WorkoutSet
  number: number
  previous?: WorkoutSet
  measure: Measure
  targetReps?: number
  onChange: (patch: Partial<WorkoutSet>) => void
  onToggle: () => void
  onRemove: () => void
}

export function SetRow({ set, number, previous, measure, targetReps, onChange, onToggle, onRemove }: Props) {
  const { unit } = useSettings().settings
  const weight = (kg: number | null) => (kg === null ? null : fromKg(kg, unit))
  const previousText = previous
    ? `${previous.weightKg ? `${formatNumber(fromKg(previous.weightKg, unit))} × ` : ''}${previous.reps ?? 0}${measure === 'detik' ? tr(' dtk') : ''}`
    : '—'

  return (
    <li className={`${SET_GRID} rounded-2xl py-1.5 ${set.completed ? 'bg-accent/15' : 'bg-raised/40'}`}>
      <Dropdown<SetType | 'hapus'>
        label={tr('Tipe set {0}', number)}
        className={`flex min-h-11 items-center justify-center rounded-xl border border-line text-sm font-extrabold ${set.type === 'pemanasan' ? 'bg-amber-400/25' : 'bg-surface'}`}
        value={set.type}
        options={[
          ...Object.entries(TYPES).map(([value, type]) => ({ value: value as SetType, label: type.label })),
          { value: 'hapus', label: tr('Hapus set…') },
        ]}
        onChange={(type) => (type === 'hapus' ? onRemove() : onChange({ type }))}
      >
        <span aria-hidden="true" className={set.type === 'normal' ? '' : 'text-accent-ink'}>{TYPES[set.type].short || number}</span>
      </Dropdown>
      <button
        type="button"
        disabled={!previous}
        aria-label={tr('Sebelumnya {0}. Ketuk untuk menyalin', previousText)}
        onClick={() => previous && onChange({ weightKg: previous.weightKg, reps: previous.reps })}
        className="min-h-11 truncate text-sm text-muted tabular-nums"
      >
        {previousText}
      </button>
      <DecimalInput
        decimals
        label={tr('Beban set {0} ({1})', number, unit)}
        value={weight(set.weightKg)}
        placeholder={previous?.weightKg ? formatNumber(fromKg(previous.weightKg, unit)) : '0'}
        onChange={(value) => onChange({ weightKg: value === null ? null : toKg(value, unit) })}
      />
      <DecimalInput
        label={tr('{0} set {1}', measure === 'detik' ? tr('Detik') : tr('Repetisi'), number)}
        value={set.reps}
        placeholder={String(previous?.reps ?? targetReps ?? 0)}
        onChange={(reps) => onChange({ reps })}
      />
      <button
        type="button"
        aria-pressed={set.completed}
        aria-label={tr('Set {0} selesai', number)}
        onClick={onToggle}
        className={`flex min-h-11 items-center justify-center rounded-xl ${set.completed ? 'bg-accent text-on-accent' : 'border border-line bg-surface text-muted'}`}
      >
        <Icon name="check" className="size-5" />
      </button>
    </li>
  )
}
