import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { tr } from '../../lib/i18n'

interface Props {
  title: string
  onClose: () => void
  onDone: () => void
  ready?: boolean
  /** Tombol tengah di bilah bawah. */
  action?: ReactNode
  children: ReactNode
}

/** Layar penuh hitam seperti editor foto WhatsApp: gambar di tengah, Batal dan Selesai di bawah. */
export function FullEditor({ title, onClose, onDone, ready = true, action, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])
  const button = 'min-h-11 rounded-full px-4 text-sm font-extrabold'
  return createPortal(
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }}
      onClick={(event) => event.stopPropagation()}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-black p-0 text-white"
    >
      <div className="flex h-full flex-col">
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">{children}</div>
        <div className="relative flex items-center justify-between gap-3 bg-black px-4 pt-3 pb-[max(1rem,var(--aman-bawah))]">
          <button type="button" className={button} onClick={onClose}>{tr('Batal')}</button>
          {action}
          <button type="button" className={`${button} bg-accent text-on-accent`} disabled={!ready} onClick={onDone}>{tr('Selesai')}</button>
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
