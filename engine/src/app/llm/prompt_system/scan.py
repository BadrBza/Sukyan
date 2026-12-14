from app.schemas import CardLanguage, CardReading

# Scan, etape 1 : consigne envoyee avec la photo d'une carte, pour remplir CardReading.
SCAN_PROMPT = """\
Lis cette carte Pokemon (en francais, anglais, japonais ou chinois simplifie) en deux temps :
1. le HAUT de la carte : son nom et son type ;
2. tout le BAS de la carte : son numero et le code de son extension.
Indique aussi la langue de la carte. Recopie exactement ce qui est imprime, dans la langue de la
carte, sans rien traduire ni corriger : si une information est illisible, laisse-la vide.
"""


def describe_reading(reading: CardReading) -> str:
    """Scan, etape 2 : la lecture de la carte, mise en phrase pour l'agent (qui cherche)."""
    return (
        f'Carte lue sur une photo : nom "{reading.name}", type {reading.card_type or "inconnu"}, '
        f"numero {reading.number or 'illisible'}, extension {reading.set_code or 'inconnue'}, "
        f"langue {reading.language or CardLanguage.FR}, etat estime {reading.condition}. "
        # Le prompt system impose de passer ces valeurs telles quelles a get_card : sans cette
        # consigne, le modele "corrige" parfois le nom (ex : "Mewtwo-ex-ex") ou le traduit, et
        # la recherche echoue (TCGdex cherche dans la langue de la carte).
        "Donne son prix."
    )
