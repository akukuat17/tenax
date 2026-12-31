import { useSettings } from '../../context/SettingsContext'
import { iconFile } from '../../lib/appIcon'

export function Logo() {
  const { settings } = useSettings()
  return (
    <span className="flex items-center gap-2">
      <img src={`./${iconFile(settings.appIcon)}`} alt="" className="size-9" />
      <span className="text-xl font-extrabold tracking-tight">tenax</span>
    </span>
  )
}
