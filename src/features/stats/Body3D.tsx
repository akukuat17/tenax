import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useSettings } from '../../context/SettingsContext'
import { createBody } from '../../lib/body3d'
import type { MuscleSets } from '../../lib/muscles'

/** Model tubuh depan dan belakang, otot terlatih diberi warna aksen. Geser untuk memutar. */
export default function Body3D({ sets, fallback }: { sets: MuscleSets; fallback: ReactNode }) {
  const host = useRef<HTMLDivElement>(null)
  const paint = useRef<((values: MuscleSets, accent: string) => void) | null>(null)
  const latest = useRef(sets)
  const { settings } = useSettings()
  const accent = useRef(settings.accent)
  const [status, setStatus] = useState<'memuat' | 'siap' | 'gagal'>('memuat')

  useEffect(() => {
    let alive = true
    let cleanup = () => {}
    setStatus('memuat')
    const start = async () => {
      const body = await createBody(settings.figure)
      if (!alive) return body.dispose()
      const { canvas, figures, draw, resize, dispose } = body
      let last: number | null = null
      canvas.addEventListener('pointerdown', (e) => {
        last = e.clientX
        canvas.setPointerCapture(e.pointerId)
      })
      canvas.addEventListener('pointermove', (e) => {
        if (last === null) return
        for (const figure of figures) figure.rotation.y += (e.clientX - last) * 0.012
        last = e.clientX
        draw()
      })
      for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => (last = null))

      host.current!.append(canvas)
      const observer = new ResizeObserver(resize)
      observer.observe(canvas)
      cleanup = () => {
        observer.disconnect()
        canvas.remove()
        dispose()
      }
      paint.current = body.paint
      resize()
      body.paint(latest.current, accent.current)
      setStatus('siap')
    }
    start().catch(() => alive && setStatus('gagal'))
    return () => {
      alive = false
      paint.current = null
      cleanup()
    }
  }, [settings.figure])

  useEffect(() => {
    latest.current = sets
    accent.current = settings.accent
    paint.current?.(sets, settings.accent)
  }, [sets, settings.accent])

  return (
    <div className="relative h-72">
      <div ref={host} className="size-full" />
      {status !== 'siap' && <div className="absolute inset-0 flex justify-center">{fallback}</div>}
    </div>
  )
}
