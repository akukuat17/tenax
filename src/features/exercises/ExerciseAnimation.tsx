import { DATA_URL } from '../../lib/animasi'
import { tr } from '../../lib/i18n'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { useSettings } from '../../context/SettingsContext'
import type { Exercise } from '../../types'
import { ExercisePlayer } from '../../vendor/exercise-player'

type Mistake = Exercise['commonMistakes'][number]

interface Props {
  animationId: string
  shares: number[]
  name: string
  mistake: Mistake | null
}

export default function ExerciseAnimation({ animationId, shares, name, mistake }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<ExercisePlayer | null>(null)
  const { settings } = useSettings()
  const [status, setStatus] = useState<'memuat' | 'siap' | 'gagal'>('memuat')
  const [playing, setPlaying] = useState(true)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    const canvas = document.createElement('canvas')
    canvas.className = 'size-full touch-none'
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', tr('Animasi 3D gerakan {0}', name))
    host.current!.append(canvas)
    setStatus('memuat')
    setPlaying(true)

    let current: ExercisePlayer | null = null
    const fail = () => alive && setStatus('gagal')
    try {
      current = new ExercisePlayer(canvas, {
        data: DATA_URL,
        accent: settings.accent,
      })
      player.current = current
      current
        .load(animationId, settings.figure, shares)
        .then((loaded) => alive && loaded && setStatus('siap'))
        .catch(fail)
    } catch {
      fail()
    }

    return () => {
      alive = false
      current?.dispose()
      player.current = null
      canvas.remove()
    }
  }, [animationId, shares, name, attempt, settings.figure])

  useEffect(() => {
    if (status === 'siap') player.current?.compare(mistake)
  }, [mistake, status])

  useEffect(() => {
    player.current?.setColors(settings.accent, null)
  }, [settings.theme, settings.accent])

  const toggle = () => {
    if (playing) player.current?.pause()
    else player.current?.play()
    setPlaying(!playing)
  }

  return (
    <div className="relative h-80 overflow-hidden rounded-2xl border border-line bg-surface sm:h-96">
      <div ref={host} className="size-full" />
      {status !== 'siap' && (
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-muted">
          {status === 'memuat' ? tr('Memuat animasi…') : (
            <>
              {tr('Animasi tidak bisa dimuat. Pertama kali dibuka butuh internet.')}
              <Button variant="secondary" onClick={() => setAttempt((n) => n + 1)}>{tr('Coba lagi')}</Button>
            </>
          )}
        </div>
      )}
      {status === 'siap' && (
        <Button variant="secondary" className="absolute right-3 bottom-3" onClick={toggle}>
          {playing ? tr('Jeda') : tr('Putar')}
        </Button>
      )}
    </div>
  )
}
