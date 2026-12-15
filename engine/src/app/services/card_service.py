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
) -> CardInfo | None:
    """Cherche une carte Pokemon dans sa langue et renvoie ses infos avec un prix estime pour
    son etat ; None si introuvable.

    Essais successifs, du plus precis au plus large : avec le tampon anniversaire lu (la
    reedition), puis avec l'autre tampon (le modele voit bien le tampon mais confond 25 et 30,
    petits chiffres sur les joues de Pikachu : le Lugia 149/147 des 30 ans est lu "25"), puis
    sans tampon (reedition absente de la source), puis sans le numero (souvent mal lu).

    Leve CardSourceUnavailable si la source des cartes est injoignable.
    """
    stamps = [stamp, *(other for other in CardStamp if other != stamp)] if stamp else []
    # dict.fromkeys : retire les essais en double (sans tampon ou sans numero) en gardant l'ordre.
    attempts = dict.fromkeys([*((number, each) for each in stamps), (number, None), (None, None)])
    for attempt_number, attempt_stamp in attempts:
        card = card_repo.find_card(name, attempt_number, language, attempt_stamp)
        if card:
            return _with_estimate(card, condition)
    return None


def get_card(card_id: str, language: CardLanguage, condition: CardCondition) -> CardInfo | None:
    """Relit une carte par son id TCGdex, avec le prix du jour estime pour son etat ; None si
    elle n'existe pas dans cette langue.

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
