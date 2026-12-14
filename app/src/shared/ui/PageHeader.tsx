// Titre d'une page (scan, portfolio, connexion, inscription), centre, avec une phrase
// d'accroche dessous si besoin.
export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="text-center">
      <h1 className="font-(family-name:--font-display) text-2xl font-extrabold tracking-tight sm:text-3xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 sm:text-base">{subtitle}</p>
      )}
    </header>
  )
}
