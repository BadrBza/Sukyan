import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { Pokeball } from '../../../shared/components/Pokeball'
import { useSubmit } from '../../../shared/hooks/useSubmit'
import { FormAlert } from '../../../shared/ui/FormAlert'
import { SubmitButton } from '../../../shared/ui/SubmitButton'
import { addCard } from '../api/portfolio'
import type { AddToPortfolioProps } from '../types'

// Sous le resultat d'un scan (page reservee aux comptes connectes) : ajoute la carte trouvee au
// portfolio. Une fois ajoutee, un message facon Pokemon et un lien vers le portfolio.
export function AddToPortfolio({ card }: AddToPortfolioProps) {
  const { run, isSending, error } = useSubmit()
  const [isAdded, setIsAdded] = useState(false)

  if (isAdded) {
    // DA Pokemon : boite de dialogue des jeux (bord noir epais, ombre pleine) et Pokeball qui
    // tremble avant de se figer, comme une capture.
    return (
      <div
        role="status"
        className="flex animate-[rise_0.3s_ease-out] items-center gap-3 rounded-2xl border-[3px] border-(--pokeball-ink) bg-white p-3 pr-4 shadow-[0_4px_0_0_var(--pokeball-ink)] motion-reduce:animate-none"
      >
        <Pokeball className="size-11 shrink-0 origin-bottom animate-[pokeball-catch_1.4s_ease-in-out_both] motion-reduce:animate-none" />
        <div className="min-w-0">
          <p className="font-(family-name:--font-display) font-extrabold text-(--pokeball-ink)">
            Carte capturée !
          </p>
          {/* Ecart entre la phrase et le lien ; s'il passe a la ligne (mobile), il reste aligne a
              gauche (gap-x ne s'applique qu'entre elements d'une meme ligne). */}
          <p className="flex flex-wrap items-baseline gap-x-3 text-sm text-zinc-600">
            <span>Ajoutée à ton portfolio.</span>
            <Link
              to="/portfolio"
              className="font-semibold whitespace-nowrap text-(--pokeball-red) underline underline-offset-2"
            >
              Voir mon portfolio
            </Link>
          </p>
        </div>
      </div>
    )
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    void run(async () => {
      // Sans prix, l'etat lu par le scan n'est pas renvoye : on prend Near Mint.
      const condition = card.price?.condition ?? 'NM'
      await addCard({ card_id: card.id, language: card.language, condition })
      setIsAdded(true)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <SubmitButton
        isSending={isSending}
        label="Ajouter à mon portfolio"
        sendingLabel="Ajout…"
        className="w-full"
      />
      {error && <FormAlert message={error} />}
    </form>
  )
}
