import type { HTMLAttributes } from 'react'

/** `dark` = kartu obsidian di desain: tetap gelap pada kedua tema. */
export function Card({ dark = false, className = '', ...props }: HTMLAttributes<HTMLDivElement> & { dark?: boolean }) {
  return (
    <div
      className={`rounded-3xl p-5 ${dark ? 'bg-obsidian text-white shadow-xl' : 'border border-line bg-surface'} ${className}`}
      {...props}
    />
  )
}
