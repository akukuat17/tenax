import type { ReactNode } from 'react'
import { ThemeButton } from './ThemeButton'

/** Judul halaman, aksi utama, dan tombol tema, seperti bilah atas pada desain. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="sticky top-(--aman-atas) z-20 -mx-5 flex items-center justify-between gap-2 bg-bg/95 px-5 py-3 backdrop-blur-md lg:static lg:mx-0 lg:px-0">
      <h1 className="text-xl font-extrabold tracking-tight lg:text-2xl">{title}</h1>
      <div className="flex items-center gap-2">
        {children}
        <span className="rounded-full border border-line bg-surface lg:hidden">
          <ThemeButton />
        </span>
      </div>
    </header>
  )
}
