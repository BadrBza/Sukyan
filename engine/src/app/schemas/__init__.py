# Schemas Pydantic (contrats d'entree/sortie de l'API, du LLM et des tools) : un type par fichier.
# Nouveau schema = un fichier dans ce dossier, puis une ligne ici.
from app.schemas.card_attack import CardAttack
from app.schemas.card_condition import CardCondition
from app.schemas.card_info import CardInfo
from app.schemas.card_price import CardPrice
from app.schemas.card_reading import CardReading
from app.schemas.chat_input import ChatInput
from app.schemas.chat_output import ChatOutput
from app.schemas.scan_input import ScanInput
from app.schemas.scan_output import ScanOutput

__all__ = [
    "CardAttack",
    "CardCondition",
    "CardInfo",
    "CardPrice",
    "CardReading",
    "ChatInput",
    "ChatOutput",
    "ScanInput",
    "ScanOutput",
]
