class ModelUnavailable(Exception):
    """Le LLM ne peut pas repondre pour l'instant (quota atteint, surcharge, panne reseau)."""


class InvalidImage(Exception):
    """L'image envoyee n'est pas acceptee (format non gere ou fichier trop lourd)."""


class CardUnreadable(Exception):
    """Aucun nom de carte n'a pu etre lu sur la photo (pas une carte, floue, mal cadree)."""


class ModelNoAnswer(Exception):
    """Le LLM a repondu, mais sans reponse exploitable (boucle d'appels de tools, JSON invalide)."""


class CardSourceUnavailable(Exception):
    """La source des cartes et des prix (TCGdex) est injoignable ou repond en erreur."""
