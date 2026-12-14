# Schemas Pydantic (contrats d'entree/sortie de l'API, du LLM et des tools) : un type par fichier,
# ranges par domaine (auth/, card/, scan/, user/). Nouveau schema = un fichier dans le bon
# sous-dossier, puis une ligne ici : le reste du code importe toujours `from app.schemas import X`.
from app.schemas.auth.login_input import LoginInput
from app.schemas.card.card_condition import CardCondition
from app.schemas.card.card_info import CardInfo
from app.schemas.card.card_language import CardLanguage
from app.schemas.card.card_price import CardPrice
from app.schemas.card.card_reading import CardReading
from app.schemas.scan.agent_answer import AgentAnswer
from app.schemas.scan.scan_input import ScanInput
from app.schemas.scan.scan_output import ScanOutput
from app.schemas.user.user_create import UserCreate
from app.schemas.user.user_read import UserRead

__all__ = [
    "AgentAnswer",
    "CardCondition",
    "CardInfo",
    "CardLanguage",
    "CardPrice",
    "CardReading",
    "LoginInput",
    "ScanInput",
    "ScanOutput",
    "UserCreate",
    "UserRead",
]
