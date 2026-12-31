from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base

# Prix en euros, 2 decimales. asdecimal=False : lus en float, comme les prix de CardPrice.
_EUROS = Numeric(10, 2, asdecimal=False)


class PortfolioCard(Base):
    """Une carte ajoutee au portfolio d'un compte, apres un scan.

    Une ligne par carte ajoutee : la meme carte ajoutee deux fois donne deux lignes, chacune
    avec son etat. Les infos et les prix sont ceux du jour de l'ajout (copies de Valo.Data) ;
    card_id et language permettent de relire la carte sur Valo.Data pour mettre les prix a jour
    (les cartes ajoutees avant le passage a Valo.Data gardent un id TCGdex).
    """

    __tablename__ = "portfolio_cards"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    card_id: Mapped[str] = mapped_column(String(64))  # id Valo.Data, ex "15680"
    language: Mapped[str] = mapped_column(String(8))  # CardLanguage, ex "fr"
    name: Mapped[str] = mapped_column(String(100))
    set_name: Mapped[str] = mapped_column(String(100))
    number: Mapped[str] = mapped_column(String(20))
    image_url: Mapped[str | None] = mapped_column(String(255))
    condition: Mapped[str] = mapped_column(String(2))  # CardCondition, ex "NM"
    price_trend: Mapped[float | None] = mapped_column(_EUROS)  # prix tendance Cardmarket
    estimated_price: Mapped[float | None] = mapped_column(_EUROS)  # tendance x coef. de l'etat
    added_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
