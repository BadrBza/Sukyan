"""Seul endroit qui appelle l'API Valo.Data (cartes Pokemon, images et prix Cardmarket).

C'est aussi le seul fichier qui connait le format JSON de Valo.Data : il le traduit en CardInfo.
Une recherche coute 2 appels (2 credits) : identification en texte libre (5 candidats, choisis
ici), puis resume de la carte retenue (fiche, image, prix). Sur le forfait Sandbox, chaque
candidat compte dans le plafond de cartes distinctes du mois.
"""

import logging
import re
import unicodedata
from collections.abc import Generator
from contextlib import contextmanager
from typing import Any

import httpx

from app.core.config import get_settings
from app.core.exceptions import CardSourceUnavailable
from app.schemas import CardInfo, CardLanguage, CardPrice, CardStamp

logger = logging.getLogger(__name__)

_SEPARATORS = re.compile(r"[\s\-&'’]+")  # espaces, tirets, "&" et apostrophes
# Etoile des cartes Gold Star, ecrite de mille facons par le modele ou par la source : le mot
# "star" ou "etoile", et tout symbole (categories Unicode So et Sm : ☆ ★ ⭐ 🌟 ≛ ⟡...), sauf
# les signes ♀ et ♂ qui distinguent les Nidoran.
_STAR_WORDS = re.compile(r"\bstar\b|\betoile\b")
_KEPT_SYMBOLS = {"♀", "♂"}
# Caracteres du numero lu a garder : "149/147★" (etoile de rarete) -> "149/147".
_NUMBER_NOISE = re.compile(r"[^\w/]")
_ANNOTATION = re.compile(r"\(.*?\)")  # "Charizard (Black Dot Error)" : variante du catalogue

# Extensions Valo.Data (codes, en minuscules) des cartes qui portent chaque tampon anniversaire :
# Celebrations et sa Collection Classique, 30e Anniversaire (et sa Collection Classique, meme
# code), et leurs equivalents japonais.
_STAMP_EDITIONS: dict[CardStamp, set[str]] = {
    CardStamp.YEARS_25: {"clb", "ccc", "s8a", "s8a-g", "s8a-p"},
    CardStamp.YEARS_30: {"30c", "x30c", "m6a", "mf"},
}
# Code ajoute a la recherche quand un tampon est lu : sans lui, la reedition (ex. Lugia 149/147
# des 30 ans) n'apparait pas parmi les 5 candidats, derriere la carte d'origine.
_STAMP_HINT: dict[CardStamp, dict[CardLanguage, str]] = {
    CardStamp.YEARS_25: {CardLanguage.EN: "CCC", CardLanguage.JA: "S8a"},
    CardStamp.YEARS_30: {CardLanguage.JA: "M6a"},
}
_DEFAULT_HINT = {CardStamp.YEARS_25: "CLB", CardStamp.YEARS_30: "30C"}


def find_card(
    name: str,
    number: str | None,
    language: CardLanguage,
    stamp: CardStamp | None = None,
    english_name: str | None = None,
) -> CardInfo | None:
    """Cherche une carte par nom et, si donne, par numero imprime ("4/102" ou "4").

    Le nom est celui imprime dans la langue de la carte, sauf pour une carte japonaise : le
    catalogue japonais de Valo.Data est nomme en anglais, on cherche alors avec english_name.
    Avec un tampon anniversaire, les reeditions de ce tampon passent en premier, puis celles de
    l'autre tampon (le modele confond 25 et 30).

    Renvoie la carte retenue, avec ses prix du marche (sans estimation selon l'etat) ; None si
    aucun candidat ne correspond. Leve CardSourceUnavailable si Valo.Data est injoignable,
    repond en erreur ou si la limite du forfait est atteinte.
    """
    search_name = english_name if language == CardLanguage.JA and english_name else name
    number = _NUMBER_NOISE.sub("", number) or None if number else None
    hint = _STAMP_HINT[stamp].get(language, _DEFAULT_HINT[stamp]) if stamp else ""
    # Etoiles en toutes lettres : Valo.Data comprend "Rayquaza star", pas forcement "Rayquaza 🌟".
    query_name = "".join(" star " if _is_star(char) else char for char in search_name)
    query = " ".join(" ".join((query_name, number or "", hint)).split())[:120]
    with _valotcg() as http:
        found = _get(
            http,
            "/data/v1/analysis/identify",
            q=query,
            game="pokemon",
            language=_language(language),
        )
        card = _pick((found or {}).get("candidates", []), search_name, number, stamp)
        return _summary(http, card["card_id"], language) if card else None


def get_card(card_id: str, language: CardLanguage) -> CardInfo | None:
    """Relit une carte par son id Valo.Data ("15680"), avec ses prix du marche du jour (sans
    estimation selon l'etat) ; None si l'id est inconnu (ou un ancien id TCGdex).

    Leve CardSourceUnavailable si Valo.Data est injoignable ou repond en erreur.
    """
    if not card_id.isdigit():
        return None
    with _valotcg() as http:
        return _summary(http, int(card_id), language)


@contextmanager
def _valotcg() -> Generator[httpx.Client, None, None]:
    """Client HTTP de Valo.Data (cle en en-tete) : une erreur reseau ou une reponse en erreur
    devient CardSourceUnavailable. La cle n'apparait jamais dans les journaux."""
    settings = get_settings()
    headers = {"Authorization": f"Bearer {settings.valotcg_api_key.get_secret_value()}"}
    try:
        with httpx.Client(
            base_url=settings.valotcg_api_url.rstrip("/"), headers=headers, timeout=15
        ) as http:
            yield http
    except httpx.HTTPError as e:
        logger.warning("Valo.Data indisponible : %s", e)
        raise CardSourceUnavailable(
            "Le service des cartes est indisponible, réessaie plus tard."
        ) from e


def _get(http: httpx.Client, path: str, **params: str) -> dict[str, Any] | None:
    """GET sur Valo.Data qui renvoie le JSON ; None si 404. Une limite du forfait (429) devient
    CardSourceUnavailable avec un message clair ; les autres erreurs remontent (httpx)."""
    response = http.get(path, params=params)
    if response.status_code == httpx.codes.NOT_FOUND:
        return None
    if response.status_code == httpx.codes.TOO_MANY_REQUESTS:
        code = response.json().get("error", {}).get("code")
        logger.warning("Valo.Data : limite atteinte (%s)", code)
        raise CardSourceUnavailable(
            "Trop de scans d'affilée, réessaie dans une minute."
            if code == "rate_limited"
            else "Limite de l'API des cartes atteinte pour aujourd'hui ou ce mois-ci."
        )
    return response.raise_for_status().json()


def _pick(
    candidates: list[dict[str, Any]],
    name: str,
    number: str | None,
    stamp: CardStamp | None,
) -> dict[str, Any] | None:
    """Fiche (CardSummary) du candidat retenu parmi ceux de l'identification ; None si aucun
    n'a le meme numero imprime (s'il est donne) et un nom compatible.

    Classement : extensions anniversaire du tampon lu, puis de l'autre tampon, puis les autres
    (sans tampon : les extensions anniversaire en dernier) ; puis un nom sans annotation, avant
    le score : une variante annotee est plus rare ("Charizard (Black Dot Error)" a 0.82 passait
    devant "Charizard" a 0.81) ; puis un nom identique au nom lu ("Lugia" avant "Lugia ex",
    utile surtout sans numero) ; puis le score de Valo.Data ; a egalite, si le nom lu a une
    etoile, une carte Gold Star.
    """
    card_number = _strip_zeros(number.partition("/")[0]) if number else None
    wanted = _name_tokens(name)
    wants_star = "star" in wanted
    wanted.discard("star")  # l'etoile n'est pas toujours dans le nom du catalogue

    def matches(card: dict[str, Any]) -> bool:
        # Numero du catalogue sans total ("149") ou avec ("149/147", selon l'extension).
        printed = (card.get("printed_number") or card.get("number") or "").partition("/")[0]
        if card_number and _strip_zeros(printed) != card_number:
            return False
        names = (card.get("name") or "", card.get("name_en") or "")
        return any(wanted <= _name_tokens(each) for each in names if each)

    def rank(candidate: dict[str, Any]) -> tuple[int, bool, bool, float, bool]:
        card = candidate["card"]
        edition = ((card.get("edition") or {}).get("code") or "").lower()
        if stamp:
            other = next(each for each in CardStamp if each != stamp)
            order = (_STAMP_EDITIONS[stamp], _STAMP_EDITIONS[other])
            stamp_rank = next((i for i, codes in enumerate(order) if edition in codes), 2)
        else:
            stamp_rank = int(any(edition in codes for codes in _STAMP_EDITIONS.values()))
        tokens = _name_tokens(card.get("name") or "")
        has_star = "star" in tokens
        annotated = bool(_ANNOTATION.search(card.get("name") or ""))
        exact = tokens - {"star"} == wanted
        score = -candidate.get("score", 0)
        return stamp_rank, annotated, not exact, score, wants_star != has_star

    kept = [candidate for candidate in candidates if matches(candidate["card"])]
    return min(kept, key=rank)["card"] if kept else None


def _summary(http: httpx.Client, card_id: int, language: CardLanguage) -> CardInfo | None:
    """Resume Valo.Data d'une carte (fiche, image, prix) traduit en CardInfo ; None si 404."""
    summary = _get(http, f"/data/v1/analysis/cards/{card_id}/summary")
    if not summary or not summary.get("card"):
        return None
    card = summary["card"]
    return CardInfo(
        id=str(card["card_id"]),
        language=language,
        name=card["name"],
        set_name=(card.get("edition") or {}).get("name") or "",
        number=card.get("number") or card.get("printed_number") or "",
        image_url=card.get("image_url"),
        price=_to_price(summary),
    )


def _to_price(summary: dict[str, Any]) -> CardPrice | None:
    """Prix Cardmarket (variante principale, toutes langues) : tendance, plus bas, moyenne 30 j.
    Sans tendance Cardmarket (ex. Gold Star), le prix ValoTCG en euros sert de tendance."""
    cardmarket = {
        quote["metric"]: quote.get("amount")
        for quote in summary.get("prices", [])
        if quote.get("source") == "cardmarket"
        and quote.get("variant") == "default"
        and quote.get("market_language") == "global"
        and quote.get("status") != "missing"
    }
    trend = cardmarket.get("trend")
    if trend is None:
        valotcg = summary.get("valotcg_price") or {}
        trend = valotcg.get("amount") if valotcg.get("status") != "missing" else None
    if trend is None and not cardmarket:
        return None
    return CardPrice(
        trend=trend, low=cardmarket.get("low"), average_30_days=cardmarket.get("avg_30d")
    )


def _language(language: CardLanguage) -> str:
    """Code de langue de Valo.Data : le chinois simplifie y est "zh"."""
    return "zh" if language == CardLanguage.ZH_CN else language.value


def _name_tokens(text: str) -> set[str]:
    """Mots d'un nom, sans accents, tirets, "&" ni annotation, et toute etoile devenue "star" :
    "Dracaufeu ☆ δ" -> {"dracaufeu", "star", "δ"}. Les marques sans chasse (Mn) partent avec
    les accents, dont le selecteur de variante des emoji ("⭐️" = etoile + U+FE0F)."""
    text = unicodedata.normalize("NFKD", _ANNOTATION.sub(" ", text).lower().replace("&", " et "))
    text = "".join(
        " star " if _is_star(char) else char for char in text if unicodedata.category(char) != "Mn"
    )
    return {token for token in _SEPARATORS.split(_STAR_WORDS.sub(" star ", text)) if token}


def _is_star(char: str) -> bool:
    """Symbole pris pour l'etoile d'une Gold Star (tout symbole sauf ♀ et ♂)."""
    return unicodedata.category(char) in ("So", "Sm") and char not in _KEPT_SYMBOLS


def _strip_zeros(card_number: str) -> str:
    """ "004" -> "4" : les numeros s'ecrivent parfois avec des zeros devant."""
    return card_number.strip().lstrip("0") or "0"
