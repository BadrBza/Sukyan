from typing import Annotated

from pydantic import AfterValidator, EmailStr, Field

# Email d'un compte, toujours en minuscules : "Badr@Mail.com" et "badr@mail.com" sont le meme
# compte. Utilise a l'inscription (UserCreate) et a la connexion (LoginInput).
Email = Annotated[EmailStr, AfterValidator(str.lower), Field(max_length=255)]
