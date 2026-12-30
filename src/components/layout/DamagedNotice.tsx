import { tr } from '../../lib/i18n'
import { useState } from 'react'
import { downloadRawData } from '../../lib/rescue'
import { storage } from '../../storage/adapter'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'

export function DamagedNotice() {
  const [confirming, setConfirming] = useState(false)
  const [, refresh] = useState(0)
  if (!storage.hasDamaged()) return null

  return (
    <div role="alert" className="mb-3 rounded-2xl border border-danger bg-surface p-4">
      <p className="font-bold">{tr('Sebagian data rusak')}</p>
      <p className="mt-1 text-sm text-muted">{tr('Data yang tidak bisa dibaca disisihkan. Unduh salinannya sebelum dihapus.')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={downloadRawData}>{tr('Unduh salinan')}</Button>
        <Button variant="secondary" onClick={() => setConfirming(true)}>{tr('Hapus salinan')}</Button>
      </div>
      {confirming && (
        <ConfirmDialog
          title={tr('Hapus salinan data rusak?')}
          message={tr('Data yang rusak tidak bisa dikembalikan lagi setelah dihapus.')}
          confirmLabel={tr('Hapus')}
          onConfirm={() => {
            storage.clearDamaged()
            setConfirming(false)
            refresh((n) => n + 1)
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  )
}
