// Icones de la navigation (sidebar, barre du bas, liens), au trait, dans la couleur du texte.
// Decoratives : le libelle du lien les accompagne toujours.
import type { ReactNode } from 'react'

function Icon({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

// Maison.
export function HomeIcon({ className }: { className: string }) {
  return (
    <Icon className={className}>
      <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />
    </Icon>
  )
}

// Appareil photo.
export function ScanIcon({ className }: { className: string }) {
  return (
    <Icon className={className}>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
      <circle cx="12" cy="12.75" r="3.25" />
    </Icon>
  )
}

// Chevron vers la droite, apres un lien simple ("Voir tout ›").
export function ChevronRightIcon({ className }: { className: string }) {
  return (
    <Icon className={className}>
      <path d="m9.5 6 6 6-6 6" />
    </Icon>
  )
}

// Deux cartes empilees.
export function CardsIcon({ className }: { className: string }) {
  return (
    <Icon className={className}>
      <rect x="7" y="3" width="12" height="16" rx="2" />
      <path d="M4.5 7.5V19a2 2 0 0 0 2 2H15" />
    </Icon>
  )
}
