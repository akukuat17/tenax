import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Icon } from './Icon'

interface Props<T extends string | number> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  className?: string
  /** Isi tombol pengganti. Tanpa ini, tombol menampilkan pilihan aktif dan panah. */
  children?: ReactNode
}

/** Pengganti <select>: daftar pilihan bergaya aplikasi, tampil di lapisan paling atas. */
export function Dropdown<T extends string | number>({ label, value, options, onChange, className = '', children }: Props<T>) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.value === value)

  const place = () => {
    const button = trigger.current!.getBoundingClientRect()
    const menu = list.current!
    menu.style.minWidth = `${Math.max(button.width, 176)}px`
    const below = window.innerHeight - button.bottom - 16
    const above = button.top - 16
    const up = below < Math.min(menu.scrollHeight, 240) && above > below
    menu.style.maxHeight = `${Math.min(320, up ? above : below)}px`
    menu.style.top = up ? 'auto' : `${button.bottom + 6}px`
    menu.style.bottom = up ? `${window.innerHeight - button.top + 6}px` : 'auto'
    menu.style.left = `${Math.max(8, Math.min(button.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8))}px`
    menu.dataset.arah = up ? 'atas' : 'bawah'
  }

  // Posisi tetap dihitung dari tombol, jadi ditutup kalau halaman bergeser.
  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      if (event.target !== list.current) list.current?.hidePopover()
    }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  const move = (event: KeyboardEvent) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const items = [...list.current!.querySelectorAll('button')]
    const at = items.indexOf(document.activeElement as HTMLButtonElement)
    items[(at + step + items.length) % items.length]?.focus()
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        popoverTarget={id}
        aria-label={current ? `${label}: ${current.label}` : label}
        aria-haspopup="listbox"
        aria-expanded={open}
        data-value={value}
        className={children ? className : `flex items-center justify-between gap-2 text-left ${className}`}
      >
        {children ?? (
          <>
            <span className="min-w-0 truncate">{current?.label}</span>
            <Icon name="down" className={`size-5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </>
        )}
      </button>
      <div
        ref={list}
        id={id}
        popover="auto"
        role="listbox"
        aria-label={label}
        onKeyDown={move}
        onToggle={(event) => {
          const shown = event.newState === 'open'
          setOpen(shown)
          if (!shown) return
          place()
          list.current!.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus()
        }}
        className="menu-pilihan fixed inset-auto m-0 overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 text-ink shadow-2xl"
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={option.value === value}
            onClick={() => {
              list.current!.hidePopover()
              onChange(option.value)
            }}
            className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-sm font-bold ${
              option.value === value ? 'bg-accent/15 text-accent-ink' : 'hover:bg-raised'
            }`}
          >
            {option.label}
            {option.value === value && <Icon name="check" className="size-4" />}
          </button>
        ))}
      </div>
    </>
  )
}
