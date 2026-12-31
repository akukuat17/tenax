import { LOCALE, tr } from '../../lib/i18n'
import { useState, type ChangeEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Icon } from '../../components/ui/Icon'
import { Modal } from '../../components/ui/Modal'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useExercises } from '../../hooks/useExercises'
import { backupFileName, download, historyToCsv, parseHistoryCsv, parseJson, toJson, type Backup } from '../../lib/backup'
import { newestFirst } from '../../lib/dates'
import { exerciseRepository } from '../../storage/repositories/exerciseRepository'
import { measurementRepository } from '../../storage/repositories/measurementRepository'
import { profileRepository } from '../../storage/repositories/profileRepository'
import { routineRepository } from '../../storage/repositories/routineRepository'
import { workoutRepository } from '../../storage/repositories/workoutRepository'

export function BackupCard() {
  const { settings, update } = useSettings()
  const exercises = useExercises()
  const toast = useToast()
  const [incoming, setIncoming] = useState<Backup | null>(null)

  const save = (name: string, content: string, type: string) =>
    download(name, content, type).catch(() => {
      toast(tr('Berkas tidak bisa dibagikan. Coba lagi.'))
      return false
    })

  const exportJson = async () => {
    const data = {
      settings,
      profile: profileRepository.get(),
      customExercises: exerciseRepository.getAll(),
      routines: routineRepository.getAll(),
      workouts: workoutRepository.getAll(),
      measurements: measurementRepository.getAll(),
    }
    if (!(await save(backupFileName('json'), toJson(data), 'application/json'))) return
    update({ lastBackupAt: new Date().toISOString() })
  }

  const exportCsv = () => {
    const workouts = newestFirst(workoutRepository.getAll())
    if (workouts.length === 0) return toast(tr('Belum ada riwayat untuk diekspor.'))
    void save(backupFileName('csv'), historyToCsv(workouts, settings.unit), 'text/csv;charset=utf-8')
  }

  const read = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      if (file.size > 10_000_000) throw new Error(tr('Berkas terlalu besar (maksimal 10 MB).'))
      const content = await file.text()
      if (!file.name.toLowerCase().endsWith('.csv')) return setIncoming(parseJson(content))
      // CSV tidak menyimpan semua detail, jadi sesi yang sudah ada tidak ditimpa.
      const parsed = parseHistoryCsv(content, exercises)
      const existing = new Set(workoutRepository.getAll().map((w) => w.id))
      const workouts = parsed.workouts.filter((w) => !existing.has(w.id))
      if (workouts.length === 0) return toast(tr('Semua latihan di berkas ini sudah ada.'))
      setIncoming({ ...parsed, workouts })
    } catch (error) {
      toast((error as Error).message)
    }
  }

  const apply = () => {
    if (!incoming) return
    try {
      const builtIn = new Set(exercises.filter((e) => !e.isCustom).map((e) => e.id))
      exerciseRepository.saveMany(incoming.customExercises.filter((e) => !builtIn.has(e.id)))
      routineRepository.saveMany(incoming.routines)
      workoutRepository.saveMany(incoming.workouts)
      if (incoming.measurements?.length) measurementRepository.saveMany(incoming.measurements)
      if (incoming.profile) profileRepository.save(incoming.profile)
      if (Object.keys(incoming.settings).length) update(incoming.settings)
      toast(tr('Data berhasil diimpor'))
    } catch (error) {
      toast(tr('{0} Sebagian data mungkin sudah masuk.', (error as Error).message))
    }
    setIncoming(null)
  }

  const exportButton = 'border border-line !rounded-2xl !px-2 text-sm whitespace-nowrap'

  return (
    <Card>
      <h2 className="text-xs font-extrabold tracking-wider text-muted uppercase">{tr('Cadangan Data')}</h2>
      <p className="mt-2 text-xs text-muted">
        {settings.lastBackupAt
          ? tr('Cadangan JSON terakhir: {0}', new Date(settings.lastBackupAt).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }))
          : tr('Belum pernah diekspor ke JSON.')}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="secondary" className={exportButton} onClick={exportJson}><Icon name="download" className="size-5" />{' '}{tr('Ekspor JSON')}</Button>
        <Button variant="secondary" className={exportButton} onClick={exportCsv}><Icon name="table" className="size-5" />{' '}{tr('Ekspor CSV')}</Button>
      </div>
      <label className="mt-2 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-line text-sm font-bold focus-within:ring-2 focus-within:ring-accent">
        <Icon name="upload" className="size-5" />{' '}{tr('Impor Data')}
        <input type="file" accept=".json,.csv,application/json,text/csv" className="sr-only" onChange={read} />
      </label>
      <p className="mt-2 text-xs text-muted">{tr('JSON menyimpan semua data. CSV hanya riwayat latihan, dan impornya tidak menimpa sesi yang sudah ada.')}</p>

      {incoming && (
        <Modal title={tr('Impor data?')} onClose={() => setIncoming(null)}>
          <p className="mt-2 text-muted">
            {tr('Berkas berisi')}{' '}{incoming.workouts.length}{' '}{tr('latihan,')}{' '}{incoming.routines.length}{' '}{tr('rutinitas, dan')}{' '}{incoming.customExercises.length}{' '}{tr('latihan buatan sendiri. Data yang sama akan ditimpa')}{incoming.profile ? tr(', termasuk profil dan setelan') : ''}{tr('. Data lain tetap ada.')}
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIncoming(null)}>{tr('Batal')}</Button>
            <Button onClick={apply}>{tr('Impor')}</Button>
          </div>
        </Modal>
      )}
    </Card>
  )
}
