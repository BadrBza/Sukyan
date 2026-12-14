from enum import StrEnum


class CardLanguage(StrEnum):
    """Langue imprimee sur la carte ; la valeur est le code de langue de TCGdex."""

    FR = "fr"  # Francais
    EN = "en"  # Anglais
    JA = "ja"  # Japonais
    ZH_CN = "zh-cn"  # Chinois simplifie
