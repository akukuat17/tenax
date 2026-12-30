import { tr } from '../../lib/i18n'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useSettings } from '../../context/SettingsContext'
import { needsBackup } from '../../lib/reminder'
import type { Workout } from '../../types'

export function BackupReminder({ workouts }: { workouts: Workout[] }) {
  const { settings, update } = useSettings()
  if (!needsBackup(workouts, settings)) return null

  return (
    <Card className="mt-3 !p-4">
      <h2 className="font-extrabold">{tr('Cadangkan datamu')}</h2>
      <p className="mt-1 text-sm text-muted">{tr('Riwayat latihan hanya ada di perangkat ini. Simpan file cadangannya.')}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link to="/profil" className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 font-bold text-on-accent">{tr('Buka cadangan')}</Link>
        <Button variant="secondary" onClick={() => update({ backupSnoozedAt: new Date().toISOString() })}>{tr('Nanti')}</Button>
      </div>
    </Card>
  )
}
