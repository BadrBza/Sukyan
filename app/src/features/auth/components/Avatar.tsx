import type { User } from '../types'

// Photo de profil ronde ; sans photo, l'initiale du pseudo sur une pastille bleue.
export function Avatar({ user, className = 'size-8' }: { user: User; className?: string }) {
  if (user.avatar_url) {
    return (
      <img
        src={user.avatar_url}
        alt=""
        className={`${className} shrink-0 rounded-full object-cover ring-1 ring-black/10`}
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className={`${className} grid shrink-0 place-items-center rounded-full bg-(--brand-blue) text-sm font-semibold text-white uppercase`}
    >
      {user.username.charAt(0)}
    </span>
  )
}
