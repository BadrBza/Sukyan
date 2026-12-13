// Silhouette de profil (tete ronde, epaules), au trait : lien "Me connecter" dans la navbar et
// emplacement vide de la photo a l'inscription. Prend la couleur du texte.
export function UserIcon({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="9" r="3.5" />
      <path strokeLinecap="round" d="M5.5 19a6.5 6.5 0 0 1 13 0" />
    </svg>
  )
}
