import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import type { User } from '../types'
import { Avatar } from './Avatar'

// Profil dans la navbar : photo et pseudo (pseudo masque sur mobile). Un clic ouvre un petit
// menu avec la deconnexion ; il se ferme au clic a cote ou avec Echap.
export function UserMenu({ user }: { user: User }) {
  const { logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    function close(event: MouseEvent | KeyboardEvent) {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !ref.current?.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [isOpen])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`Profil de ${user.username}`}
        className="flex h-11 cursor-pointer items-center gap-2 rounded-full pr-2 pl-1 text-sm font-medium transition hover:bg-black/5"
      >
        <Avatar user={user} />
        <span className="hidden max-w-32 truncate sm:inline">{user.username}</span>
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className="size-4 opacity-60"
          aria-hidden="true"
        >
          <path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </button>
      {isOpen && (
        <div
          role="menu"
          className="absolute top-full right-0 mt-2 w-60 rounded-2xl bg-white p-1.5 text-(--brand-navy-dark) shadow-[0_8px_30px_rgb(0_0_0/0.12)]"
        >
          <div className="flex items-center gap-3 px-2.5 py-2">
            <Avatar user={user} className="size-9" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.username}</p>
              <p className="truncate text-xs text-zinc-500">{user.email}</p>
            </div>
          </div>
          <div className="my-1 border-t border-black/5" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false)
              void logout()
            }}
            className="flex h-11 w-full cursor-pointer items-center rounded-xl px-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            Se déconnecter
          </button>
        </div>
      )}
    </div>
  )
}
