from dataclasses import replace

from app.repositories import card_repo
from app.schemas import CardCondition, CardInfo, CardLanguage, CardStamp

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
    name: str,
    number: str | None,
    condition: CardCondition,
    language: CardLanguage,
    stamp: CardStamp | None = None,
    english_name: str | None = None,
) -> CardInfo | None:
    """Cherche une carte Pokemon dans sa langue et renvoie ses infos avec un prix estime pour
    son etat ; None si introuvable.

    Le tampon anniversaire (reedition, et l'autre tampon : le modele confond 25 et 30) est gere
    par le choix du candidat dans card_repo, sans appel en plus. Une seule relance, sans le
    numero (souvent mal lu) : elle ne coute un appel que si rien ne correspond.
    english_name sert aux cartes japonaises (catalogue nomme en anglais).

    Leve CardSourceUnavailable si la source des cartes est injoignable ou si la limite du
    forfait est atteinte.
    """
    for attempt_number in dict.fromkeys([number, None]):  # sans doublon si number est None
        card = card_repo.find_card(name, attempt_number, language, stamp, english_name)
        if card:
            return _with_estimate(card, condition)
    return None


def get_card(card_id: str, language: CardLanguage, condition: CardCondition) -> CardInfo | None:
    """Relit une carte par son id Valo.Data, avec le prix du jour estime pour son etat ; None
    si elle n'existe pas.

    Leve CardSourceUnavailable si la source des cartes est injoignable.
    """
    card = card_repo.get_card(card_id, language)
    return _with_estimate(card, condition) if card else None


def _with_estimate(card: CardInfo, condition: CardCondition) -> CardInfo:
    """Ajoute au prix l'etat de la carte et l'estimation qui en decoule."""
    if card.price is None:
        return card
    trend = card.price.trend
    estimate = round(trend * CONDITION_FACTORS[condition], 2) if trend is not None else None
    price = replace(card.price, condition=condition, estimated_for_condition=estimate)
    return replace(card, price=price)
