// Message d'erreur affiche sous un formulaire (scan, connexion, inscription) : fond rouge tres
// pale, sans contour.
export function FormAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="mt-px size-5 shrink-0"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" d="M12 7.5v5m0 3.5v.01" />
      </svg>
      <p>{message}</p>
    </div>
  )
}
