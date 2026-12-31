import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/layout/PageHeader'
import { Dropdown } from '../../components/ui/Dropdown'
import { FIELD } from '../../components/ui/fields'
import { Icon } from '../../components/ui/Icon'
import { addDays, startOfDay } from '../../lib/dates'
import { tr } from '../../lib/i18n'

/** Halaman turunan Profil: judul, tombol kembali, isi. */
export function SubPage({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  const navigate = useNavigate()
  return (
    <>
      <PageHeader title={title}>{action}</PageHeader>
      <div className="mx-auto mt-1 max-w-xl space-y-4 lg:mx-0">
        <button type="button" onClick={() => navigate(-1)} className="-ml-2 flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-bold text-muted">
          <Icon name="back" className="size-5" />{' '}{tr('Kembali')}
        </button>
        {children}
      </div>
    </>
  )
}

export const PERIODS = [
  { value: 7, label: tr('7 hari terakhir') },
  { value: 30, label: tr('30 hari terakhir') },
  { value: 90, label: tr('3 bulan terakhir') },
  { value: 365, label: tr('1 tahun terakhir') },
]

/** Rentang `days` hari sampai akhir hari ini, dan rentang sama panjang sebelumnya. */
export function periodOf(days: number, now = new Date()) {
  const to = addDays(startOfDay(now), 1).getTime()
  const from = addDays(startOfDay(now), 1 - days).getTime()
  return { from, to, previous: addDays(startOfDay(now), 1 - days * 2).getTime() }
}

export function PeriodPicker({ value, onChange }: { value: number; onChange: (days: number) => void }) {
  return <Dropdown label={tr('Rentang waktu')} className={FIELD} value={value} options={PERIODS} onChange={onChange} />
}
