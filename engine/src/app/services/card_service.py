from dataclasses import replace

from app.repositories import card_repo
from app.schemas import CardCondition, CardInfo, CardLanguage

# Coefficient applique au prix tendance pour estimer le prix selon l'etat.
# Ordres de grandeur fixes par nous : le guide des prix Cardmarket ne distingue pas les etats.
CONDITION_FACTORS: dict[CardCondition, float] = {
    CardCondition.MT: 1.0,
    CardCondition.NM: 1.0,
    CardCondition.EX: 0.85,
    CardCondition.GD: 0.7,
    CardCondition.LP: 0.6,
    CardCondition.PL: 0.45,
    CardCondition.PO: 0.25,
}


def search_card(
    name: str, number: str | None, condition: CardCondition, language: CardLanguage
) -> CardInfo | None:
    """Cherche une carte Pokemon dans sa langue et renvoie ses infos avec un prix estime pour
    son etat ; None si introuvable. Si rien ne correspond au numero (souvent mal lu sur la
    photo), cherche par le nom seul.

    Leve CardSourceUnavailable si la source des cartes est injoignable.
    """
    card = card_repo.find_card(name, number, language)
    if card is None and number:
        card = card_repo.find_card(name, None, language)
    return _with_estimate(card, condition) if card else None


def _with_estimate(card: CardInfo, condition: CardCondition) -> CardInfo:
    """Ajoute au prix l'etat de la carte et l'estimation qui en decoule."""
    if card.price is None:
        return card
    trend = card.price.trend
    estimate = round(trend * CONDITION_FACTORS[condition], 2) if trend is not None else None
    price = replace(card.price, condition=condition, estimated_for_condition=estimate)
    return replace(card, price=price)
