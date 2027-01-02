import { tr } from '../../lib/i18n'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { FIELD } from '../../components/ui/fields'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { COMPARISONS } from '../../data/comparisons'
import { useProfile } from '../../hooks/useProfile'
import { useWorkouts } from '../../hooks/useWorkouts'
import { unlocks } from '../../lib/comparison'
import { squarePhoto } from '../../lib/photo'
import type { PhotoFit } from '../../lib/photoFit'
import { PhotoAdjust } from '../../components/ui/PhotoAdjust'
import { workoutVolume } from '../../lib/stats'
import { formatNumber, fromKg } from '../../lib/units'
import { profileRepository } from '../../storage/repositories/profileRepository'
import type { Profile } from '../../types'

export function ProfileCard() {
  const profile = useProfile()
  const history = useWorkouts()
  const { unit } = useSettings().settings
  const toast = useToast()
  const [name, setName] = useState<string | null>(null)
  const [removing, setRemoving] = useState(false)

  const save = (next: Profile) => {
    try {
      profileRepository.save(next)
      return true
    } catch (error) {
      toast((error as Error).message)
      return false
    }
  }

  const [picked, setPicked] = useState<File | null>(null)
  const failed = () => toast(tr('Foto tidak bisa dibaca. Coba berkas JPG atau PNG.'))

  const pickPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      ;(await createImageBitmap(file)).close()
      setPicked(file)
    } catch {
      failed()
    }
  }

  const usePhoto = async (fit: PhotoFit, file: Blob) => {
    try {
      save({ ...profile, photo: await squarePhoto(file, fit) })
    } catch {
      failed()
    }
    setPicked(null)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save({ ...profile, name: (name ?? '').trim() })) setName(null)
  }

  const volume = fromKg(history.reduce((sum, w) => sum + workoutVolume(w), 0), unit)
  const stats = [
    [tr('Total Sesi'), String(history.length)],
    [tr('Volume'), volume >= 1000 ? `${formatNumber(volume / 1000)}${unit === 'kg' ? ' t' : tr(' rb lbs')}` : `${formatNumber(volume)} ${unit}`],
    [tr('Koleksi'), `${unlocks(history).length}/${COMPARISONS.length}`],
  ]

  return (
    <Card dark>
      <div className="flex items-center gap-4">
        <label className="relative shrink-0 cursor-pointer rounded-2xl focus-within:ring-2 focus-within:ring-accent">
          <Avatar profile={profile} className="size-16 rounded-2xl text-2xl" />
          <span className="absolute -right-2 -bottom-2 flex size-7 items-center justify-center rounded-full bg-white text-black">
            <Icon name="camera" className="size-4" />
          </span>
          <input type="file" accept="image/*" aria-label={tr('Ubah foto profil')} className="sr-only" onChange={pickPhoto} />
        </label>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <h2 className="min-w-0 truncate text-lg font-extrabold">{profile.name || tr('Tanpa nama')}</h2>
            <button type="button" aria-label={tr('Ubah nama')} onClick={() => setName(profile.name)} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10">
              <Icon name="edit" className="size-4" />
            </button>
          </div>
          <p className="text-xs text-muted">{tr('Ketuk foto atau ikon pensil untuk ubah')}</p>
          {profile.photo && (
            <button type="button" onClick={() => setRemoving(true)} className="min-h-11 text-xs font-bold text-accent">{tr('Hapus foto')}</button>
          )}
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-4 text-center">
        {stats.map(([label, value], i) => (
          <div key={label}>
            <dt className="text-[0.6875rem] text-muted">{label}</dt>
            <dd className={`font-extrabold ${i === 1 ? 'text-accent' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>

      {name !== null && (
        <Modal title={tr('Ubah nama')} onClose={() => setName(null)}>
          <form onSubmit={submit} className="mt-3">
            <input autoFocus aria-label={tr('Nama')} className={FIELD} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
            <Button type="submit" className="mt-3 w-full">{tr('Simpan')}</Button>
          </form>
        </Modal>
      )}
      {picked && <PhotoAdjust file={picked} aspect={1} round onClose={() => setPicked(null)} onDone={usePhoto} />}
      {removing && (
        <ConfirmDialog
          title={tr('Hapus foto?')}
          message={tr('Foto profil akan dihapus dari perangkat.')}
          confirmLabel={tr('Hapus')}
          onCancel={() => setRemoving(false)}
          onConfirm={() => {
            save({ name: profile.name })
            setRemoving(false)
          }}
        />
      )}
    </Card>
  )
}
