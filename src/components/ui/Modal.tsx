import { tr } from '../../lib/i18n'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  /** Isi di atas judul, misalnya label otot. */
  eyebrow?: ReactNode
  wide?: boolean
}

/** Di HP muncul sebagai lembar dari bawah, di layar lebar sebagai dialog tengah. */
export function Modal({ title, onClose, children, eyebrow, wide = false }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])

  // Portal: form di dalam modal tidak boleh bersarang di form halaman.
  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        // Peristiwa dari dialog bersarang merambat lewat pohon React; abaikan.
        if (event.target === event.currentTarget) onClose()
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={`m-auto mb-0 max-h-[92dvh] w-full max-w-full overflow-y-auto rounded-t-3xl border border-line bg-surface p-0 text-ink backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:mb-auto sm:rounded-3xl ${wide ? 'sm:w-[32rem] lg:w-[58rem]' : 'sm:w-[32rem]'}`}
    >
      <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {eyebrow && <div className="mb-2 flex flex-wrap gap-2">{eyebrow}</div>}
            <h2 id={titleId} className="text-lg font-extrabold">{title}</h2>
          </div>
          <button type="button" aria-label={tr('Tutup')} onClick={onClose} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-raised">
            <Icon name="close" className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>,
    document.body,
  )
}
