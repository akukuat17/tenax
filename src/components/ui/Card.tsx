import type { HTMLAttributes } from 'react'

/** `dark` = kartu obsidian di desain: tetap gelap pada kedua tema. */
export function Card({ dark = false, className = '', ...props }: HTMLAttributes<HTMLDivElement> & { dark?: boolean }) {
  return (
    <div
      className={`${dark ? 'bg-obsidian rounded-3xl p-5 text-white shadow-xl' : 'border-t border-line py-4'} ${className}`}
      {...props}
    />
  )
}
