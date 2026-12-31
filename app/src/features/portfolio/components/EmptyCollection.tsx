import { Link } from 'react-router'
import { Pokeball } from '../../../shared/components/Pokeball'
import { BUTTON, CARD, PRIMARY } from '../../../shared/ui/styles'

// Collection vide (tableau de bord, portfolio) : un message et le lien vers le scan, avec la
// Pokeball qui penche au survol comme avant un lancer.
export function EmptyCollection({ message }: { message: string }) {
  return (
    <div className={`${CARD} flex flex-col items-center gap-4 py-10 text-center sm:py-12`}>
      <p className="max-w-sm text-zinc-500">{message}</p>
      <Link to="/scan" className={`group ${BUTTON} ${PRIMARY}`}>
        <Pokeball className="size-6 transition-transform group-hover:-rotate-20 motion-reduce:transition-none" />
        Scanner une carte
      </Link>
    </div>
  )
}
