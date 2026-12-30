import { LOCALE } from '../../lib/i18n'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatNumber } from '../../lib/units'

export interface Datum {
  time: number
  value: number
}

const day = (time: number) => new Date(time).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })
const full = (time: number) => new Date(time).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })
const tick = { fill: 'var(--muted)', fontSize: 11 }

export default function TrendChart({ data, unit, title }: { data: Datum[]; unit: string; title: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="isi-tren" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--chart)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--line)" vertical={false} />
        <XAxis dataKey="time" tickFormatter={day} tick={tick} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis width={40} tick={tick} tickLine={false} axisLine={false} domain={['auto', 'auto']} tickFormatter={(v: number) => formatNumber(v, 0)} />
        <Tooltip
          cursor={{ stroke: 'var(--muted)' }}
          contentStyle={{ background: 'var(--raised)', border: '1px solid var(--line)', borderRadius: 12 }}
          labelStyle={{ color: 'var(--muted)' }}
          itemStyle={{ color: 'var(--ink)' }}
          labelFormatter={(time) => full(Number(time))}
          formatter={(value) => [`${formatNumber(Number(value))} ${unit}`, title]}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="var(--chart)"
          strokeWidth={2.5}
          fill="url(#isi-tren)"
          dot={{ r: 4, fill: 'var(--surface)', stroke: 'var(--chart)', strokeWidth: 2 }}
          activeDot={{ r: 6 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
