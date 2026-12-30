import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { useSettings } from '../../context/SettingsContext'
import { tr } from '../../lib/i18n'
import { BACKGROUNDS, DEFAULT_ACCENT, SWATCHES, textOn } from '../../lib/theme'

/** Pilihan warna aksen, ikon, dan latar. Berlaku langsung. */
export function ThemeCard() {
  const { settings, update } = useSettings()
  const changed = settings.accent !== DEFAULT_ACCENT || settings.iconColor !== '' || settings.background !== 'netral'

  return (
    <Card className="!p-4">
      <h2 className="text-xs font-extrabold tracking-wider text-muted uppercase">{tr('Tema')}</h2>

      <h3 className="mt-3 text-sm font-extrabold">{tr('Warna aksen')}</h3>
      <p className="text-xs text-muted">{tr('Tombol, sorotan, grafik, dan gambar benda')}</p>
      <Picker label={tr('Warna aksen')} value={settings.accent} onChange={(accent) => update({ accent })} />

      <h3 className="mt-4 text-sm font-extrabold">{tr('Warna ikon')}</h3>
      <p className="text-xs text-muted">{tr('Ikon di menu dan daftar')}</p>
      <Picker label={tr('Warna ikon')} value={settings.iconColor} follow onChange={(iconColor) => update({ iconColor })} />

      <h3 className="mt-4 text-sm font-extrabold">{tr('Warna latar')}</h3>
      <div role="group" aria-label={tr('Warna latar')} className="mt-2 flex flex-wrap gap-2">
        {BACKGROUNDS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={settings.background === item.value}
            onClick={() => update({ background: item.value })}
            className={`flex min-h-11 items-center gap-2 rounded-full border px-3 text-xs font-bold ${settings.background === item.value ? 'border-accent-ink text-ink' : 'border-line text-muted'}`}
          >
            <span aria-hidden="true" className="size-5 rounded-full border border-muted" style={{ background: item[settings.theme]?.raised ?? 'var(--color-muted)' }} />
            {item.label}
          </button>
        ))}
      </div>

      {changed && (
        <button
          type="button"
          onClick={() => update({ accent: DEFAULT_ACCENT, iconColor: '', background: 'netral' })}
          className="mt-4 min-h-11 w-full rounded-full bg-raised text-sm font-bold"
        >
          {tr('Kembalikan warna bawaan')}
        </button>
      )}
    </Card>
  )
}

function Picker({ label, value, follow = false, onChange }: { label: string; value: string; follow?: boolean; onChange: (value: string) => void }) {
  const custom = value !== '' && !SWATCHES.some((s) => s.value === value)
  const ring = 'ring-2 ring-ink ring-offset-2 ring-offset-surface'
  return (
    <div role="group" aria-label={label} className="mt-2 flex flex-wrap items-center gap-1">
      {follow && (
        <button
          type="button"
          aria-pressed={value === ''}
          onClick={() => onChange('')}
          className={`mr-1 min-h-11 rounded-full border px-3 text-xs font-bold ${value === '' ? 'border-accent-ink text-ink' : 'border-line text-muted'}`}
        >
          {tr('Bawaan')}
        </button>
      )}
      {SWATCHES.map((swatch) => (
        <button
          key={swatch.value}
          type="button"
          aria-label={swatch.label}
          aria-pressed={value === swatch.value}
          onClick={() => onChange(swatch.value)}
          className="flex size-11 items-center justify-center"
        >
          <span className={`flex size-8 items-center justify-center rounded-full ${value === swatch.value ? ring : ''}`} style={{ background: swatch.value, color: textOn(swatch.value) }}>
            {value === swatch.value && <Icon name="check" className="!fill-current size-4" />}
          </span>
        </button>
      ))}
      <label className="relative flex size-11 cursor-pointer items-center justify-center">
        <span
          aria-hidden="true"
          className={`flex size-8 items-center justify-center rounded-full ${custom ? ring : ''}`}
          style={{ background: custom ? value : 'conic-gradient(#ef4444, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ef4444)', color: custom ? textOn(value) : '#000000' }}
        >
          <Icon name={custom ? 'check' : 'plus'} className="!fill-current size-4" />
        </span>
        <input
          type="color"
          aria-label={`${label}: ${tr('pilih sendiri')}`}
          value={value || DEFAULT_ACCENT}
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0 has-[:focus-visible]:opacity-100 focus-visible:opacity-100"
        />
      </label>
    </div>
  )
}
