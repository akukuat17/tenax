import { tr } from '../../lib/i18n'
import { useState } from 'react'

interface Props {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}

/** Input angka dengan tombol kurang/tambah. Bisa juga diketik langsung. */
export function Stepper({ label, value, min, max, step, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next)))
  const button = 'min-h-11 min-w-11 shrink-0 rounded-xl bg-raised text-xl font-bold disabled:opacity-40'

  return (
    <div>
      <span className="block text-sm font-semibold text-muted">{label}</span>
      <div className="mt-1 flex items-center gap-1">
        <button type="button" className={button} disabled={value <= min} aria-label={tr('Kurangi {0}', label)} onClick={() => onChange(clamp(value - step))}>−</button>
        <input
          className="min-h-11 w-full min-w-12 rounded-xl border border-line bg-surface text-center text-base font-bold tabular-nums"
          aria-label={label}
          inputMode="numeric"
          value={draft ?? String(value)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const text = e.target.value.replace(/\D/g, '').slice(0, 3)
            setDraft(text)
            const typed = Number(text)
            if (text && typed >= min && typed <= max) onChange(typed)
          }}
          onBlur={() => {
            if (draft) onChange(clamp(Number(draft)))
            setDraft(null)
          }}
        />
        <button type="button" className={button} disabled={value >= max} aria-label={tr('Tambah {0}', label)} onClick={() => onChange(clamp(value + step))}>+</button>
      </div>
    </div>
  )
}
