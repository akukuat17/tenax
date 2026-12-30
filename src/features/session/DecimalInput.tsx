import { useState } from 'react'

interface Props {
  label: string
  value: number | null
  placeholder: string
  decimals?: boolean
  onChange: (value: number | null) => void
}

const show = (value: number | null) => (value === null ? '' : String(Math.round(value * 100) / 100).replace('.', ','))

export function DecimalInput({ label, value, placeholder, decimals = false, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <input
      aria-label={label}
      inputMode={decimals ? 'decimal' : 'numeric'}
      className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-bg text-center text-base font-bold tabular-nums placeholder:font-normal placeholder:text-muted"
      placeholder={placeholder}
      value={draft ?? show(value)}
      onFocus={(e) => e.target.select()}
      onBlur={() => setDraft(null)}
      onChange={(e) => {
        const text = e.target.value
        if (!(decimals ? /^\d{0,4}([.,]\d{0,2})?$/ : /^\d{0,3}$/).test(text)) return
        setDraft(text)
        const parsed = Number(text.replace(',', '.'))
        onChange(text === '' || Number.isNaN(parsed) ? null : parsed)
      }}
    />
  )
}
