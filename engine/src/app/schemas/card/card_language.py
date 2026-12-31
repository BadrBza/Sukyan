from enum import StrEnum


class CardLanguage(StrEnum):
    """Langue imprimee sur la carte (codes fr, en, ja, zh-cn ; "zh" pour Valo.Data, voir
    card_repo._language)."""

    FR = "fr"  # Francais
    EN = "en"  # Anglais
    JA = "ja"  # Japonais
    ZH_CN = "zh-cn"  # Chinois simplifie
