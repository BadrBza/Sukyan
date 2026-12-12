from app.schemas import CardReading

# Scan, etape 1 : consigne envoyee avec la photo d'une carte, pour remplir CardReading.
SCAN_PROMPT = """\
Lis cette carte Pokemon francaise en deux temps :
1. le HAUT de la carte : son nom et son type ;
2. tout le BAS de la carte : son numero et le code de son extension.
Recopie exactement ce qui est imprime, en francais, sans rien traduire ni corriger : si une
information est illisible, laisse-la vide.
"""


def describe_reading(reading: CardReading) -> str:
    """Scan, etape 2 : la lecture de la carte, mise en phrase pour l'agent (qui cherche)."""
    return (
        f'Carte lue sur une photo : nom "{reading.name}", type {reading.card_type or "inconnu"}, '
        f"numero {reading.number or 'illisible'}, extension {reading.set_code or 'inconnue'}, "
        f"etat estime {reading.condition}. Donne ses informations et son prix. "
        # Sans cette consigne, le modele "corrige" parfois le nom (ex : "Mewtwo-ex-ex") et la
        # recherche echoue.
        "Passe a get_card ce nom et ce numero exactement, sans les modifier ni les traduire."
    )
