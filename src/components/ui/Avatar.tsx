import type { Profile } from '../../types'
import { Icon } from './Icon'

/** Foto profil; tanpa foto memakai huruf awal nama. */
export function Avatar({ profile, className = 'size-11 rounded-2xl' }: { profile: Profile; className?: string }) {
  const initial = profile.name.trim().charAt(0).toUpperCase()
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden bg-accent font-extrabold text-on-accent ${className}`}>
      {profile.photo ? <img src={profile.photo} alt="" className="size-full object-cover" /> : initial || <Icon name="person" />}
    </span>
  )
}
