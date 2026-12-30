interface Props<T extends string | number> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  className?: string
}

export function Segmented<T extends string | number>({ label, value, options, onChange, className = '' }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={`flex gap-1 rounded-full border border-line bg-surface p-1 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-h-11 flex-1 rounded-full px-4 text-sm font-bold whitespace-nowrap ${
            value === option.value ? 'bg-accent text-on-accent' : 'text-muted'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
