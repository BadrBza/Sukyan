// Titre d'une page (scan, portfolio, connexion, inscription) : grand titre aligne a gauche,
// comme dans les apps iOS, avec une phrase d'accroche grise dessous si besoin.
export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header>
      <h1 className="font-(family-name:--font-display) text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h1>
      {subtitle && <p className="mt-1.5 text-base text-pretty text-zinc-500">{subtitle}</p>}
    </header>
  )
}
