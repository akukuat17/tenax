import type { ButtonHTMLAttributes } from 'react'

export function Chip({ active, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-bold ${
        active ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-muted'
      } ${className}`}
      {...props}
    />
  )
}
