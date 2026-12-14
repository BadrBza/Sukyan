"""Limites de debit, par adresse IP (RateLimiter d'AuthX), des routes couteuses : connexion et
inscription (essais de mots de passe en serie, hachage Argon2 de 64 Mio de memoire par essai)
et scan (chaque scan consomme le quota Gemini). A brancher sur une route avec
dependencies=[Depends(...)] ; au-dela de la limite, AuthX leve RateLimitExceeded, que
api/exception_handlers.py traduit en 429.

L'IP est celle de la connexion (jamais X-Forwarded-For, que n'importe qui peut ecrire). Les
compteurs sont en memoire, dans le processus. En production : derriere un proxy, lancer uvicorn
avec --proxy-headers --forwarded-allow-ips=<IP du proxy> ; avec plusieurs workers, stocker les
compteurs dans Redis.
"""

from authx import RateLimiter

MINUTE = 60

# Connexion : 10 essais de mot de passe par minute.
login_limit = RateLimiter(max_requests=10, window=MINUTE)
# Inscription : 5 comptes par 10 minutes.
register_limit = RateLimiter(max_requests=5, window=10 * MINUTE)
# Renouvellement des jetons : le front ne le demande que sur un 401, une fois pour tous les
# onglets ; 30 par minute laisse une large marge.
refresh_limit = RateLimiter(max_requests=30, window=MINUTE)
# Scan : 10 par minute. Chaque scan est un appel a Gemini, dont le quota est limite (offre
# gratuite : 15 par minute et 500 par jour pour tout le site).
scan_limit = RateLimiter(max_requests=10, window=MINUTE)
