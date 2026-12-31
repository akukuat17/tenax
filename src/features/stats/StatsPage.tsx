import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { Icon, type IconName } from '../../components/ui/Icon'
import { useExercises } from '../../hooks/useExercises'
import { useWorkouts } from '../../hooks/useWorkouts'
import { addDays, dayKey, startOfDay } from '../../lib/dates'
import { LOCALE, tr } from '../../lib/i18n'
import { setsByMuscle } from '../../lib/muscles'
import { BodyMap } from './BodyMap'
import { SubPage } from './common'

const MENU: { to: string; icon: IconName; title: string; hint: string }[] = [
  { to: '/statistik/set', icon: 'chart', title: tr('Set per otot'), hint: tr('Jumlah set tiap otot per minggu') },
  { to: '/statistik/distribusi', icon: 'bolt', title: tr('Distribusi otot (grafik)'), hint: tr('Bandingkan periode ini dengan sebelumnya') },
  { to: '/statistik/tubuh', icon: 'person', title: tr('Distribusi otot (tubuh)'), hint: tr('Peta otot yang dilatih tiap minggu') },
  { to: '/statistik/utama', icon: 'barbell', title: tr('Gerakan utama'), hint: tr('Gerakan yang paling sering dilakukan') },
  { to: '/statistik/bulanan', icon: 'list', title: tr('Laporan bulanan'), hint: tr('Rangkuman latihan tiap bulan') },
]

export function StatsPage() {
  const workouts = useWorkouts()
  const exercises = useExercises()
  const today = startOfDay(new Date())
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const [chosen, setChosen] = useState<string | null>(null)
  const from = dayKey(days[0])
  const shown = workouts.filter((w) => {
    const key = dayKey(new Date(w.startedAt))
    return chosen ? key === chosen : key >= from
  })

  return (
    <SubPage title={tr('Statistik')}>
      <Card>
        <h2 className="text-sm font-extrabold">{tr('Peta otot 7 hari terakhir')}</h2>
        <div className="mt-3 grid grid-cols-7 gap-1">
          {days.map((date) => {
            const key = dayKey(date)
            const on = chosen === key
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                aria-label={date.toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })}
                onClick={() => setChosen(on ? null : key)}
                className={`flex min-h-14 flex-col items-center justify-center rounded-xl text-xs font-bold ${on ? 'bg-accent text-on-accent' : 'bg-raised'}`}
              >
                <span className="text-[0.625rem] uppercase">{date.toLocaleDateString(LOCALE, { weekday: 'narrow' })}</span>
                <span className="text-sm tabular-nums">{date.getDate()}</span>
              </button>
            )
          })}
        </div>
        <div className="mt-4"><BodyMap sets={setsByMuscle(shown, exercises)} /></div>
      </Card>
      <ul className="border-t border-line">
        {MENU.map((item) => (
          <li key={item.to} className="border-b border-line last:border-0">
            <Link to={item.to} className="flex min-h-16 items-center gap-3 py-3">
              <Icon name={item.icon} className="size-6 text-muted" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold">{item.title}</span>
                <span className="block text-xs text-muted">{item.hint}</span>
              </span>
              <Icon name="chevron" className="size-5 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </SubPage>
  )
}
