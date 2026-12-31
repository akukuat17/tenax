import { useState } from 'react'
import { useSettings } from '../../context/SettingsContext'
import { tr } from '../../lib/i18n'
import { Button } from '../ui/Button'
import { Icon, type IconName } from '../ui/Icon'
import { Modal } from '../ui/Modal'

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'barbell', title: tr('Selamat datang di Tenax'), text: tr('Tekan tombol + untuk mulai latihan. Isi beban dan repetisi, lalu centang tiap set. Timer istirahat jalan sendiri.') },
  { icon: 'calendar', title: tr('Rutinitas siap pakai'), text: tr('Pilih split di Beranda, lihat dulu isinya, lalu mulai, ubah, atau salin. Kamu juga bisa membuat rutinitas sendiri.') },
  { icon: 'chart', title: tr('Pantau progres'), text: tr('Riwayat, grafik, rekor, distribusi otot, dan ukuran badan tersimpan otomatis di perangkatmu.') },
  { icon: 'bolt', title: tr('Sebelum mulai'), text: tr('Animasi gerakan butuh internet saat pertama dibuka. Model tubuh, tema, dan pengingat streak bisa diatur di Profil.') },
]

/** Muncul sekali saat aplikasi pertama dibuka; bisa dilihat lagi dari Profil. */
export function Tutorial() {
  const { update } = useSettings()
  const [index, setIndex] = useState(0)
  const step = STEPS[index]
  const last = index === STEPS.length - 1
  const done = () => update({ tutorialSeen: true })

  return (
    <Modal title={step.title} onClose={done}>
      <div className="mt-4 flex flex-col items-center gap-4 text-center" aria-live="polite">
        <span className="flex size-20 items-center justify-center rounded-full bg-raised text-accent-ink">
          <Icon name={step.icon} className="size-10" />
        </span>
        <p className="min-h-16 text-sm text-muted">{step.text}</p>
        <div className="flex gap-1.5" role="img" aria-label={tr('Langkah {0} dari {1}', index + 1, STEPS.length)}>
          {STEPS.map((item, i) => (
            <span key={item.icon} className={`h-1.5 rounded-full ${i === index ? 'w-6 bg-accent' : 'w-1.5 bg-raised'}`} />
          ))}
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={index ? () => setIndex(index - 1) : done}>
          {index ? tr('Kembali') : tr('Lewati')}
        </Button>
        <Button className="flex-1" onClick={last ? done : () => setIndex(index + 1)}>
          {last ? tr('Mulai') : tr('Lanjut')}
        </Button>
      </div>
    </Modal>
  )
}
