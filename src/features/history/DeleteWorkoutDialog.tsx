import { tr } from '../../lib/i18n'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { useToast } from '../../context/ToastContext'
import { workoutRepository } from '../../storage/repositories/workoutRepository'

export function DeleteWorkoutDialog({ id, onClose, onDeleted }: { id: string; onClose: () => void; onDeleted?: () => void }) {
  const toast = useToast()
  return (
    <ConfirmDialog
      title={tr('Hapus Sesi Ini?')}
      message={tr('Catatan latihan ini akan dihapus permanen dari perangkat.')}
      confirmLabel={tr('Hapus')}
      onCancel={onClose}
      onConfirm={() => {
        try {
          workoutRepository.remove(id)
          toast(tr('Latihan dihapus'))
          onDeleted?.()
        } catch (error) {
          toast((error as Error).message)
        }
        onClose()
      }}
    />
  )
}
