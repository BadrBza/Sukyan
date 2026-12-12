import pytest
from tcgdex_cases import CardCase, load_cases

# Cartes trouvees mais sans prix Cardmarket chez TCGdex : un trou dans leurs donnees, pas un
# bug chez nous. Elles ne font pas echouer les tests, elles sont listees a la fin.
MISSING_PRICES = pytest.StashKey[list[CardCase]]()


def pytest_configure(config: pytest.Config) -> None:
    config.stash[MISSING_PRICES] = []


def pytest_generate_tests(metafunc: pytest.Metafunc) -> None:
    if "card_case" in metafunc.fixturenames:
        cases = load_cases()
        metafunc.parametrize("card_case", cases, ids=[case.test_id for case in cases])


@pytest.fixture
def missing_prices(request: pytest.FixtureRequest) -> list[CardCase]:
    return request.config.stash[MISSING_PRICES]


def pytest_terminal_summary(terminalreporter, exitstatus: int, config: pytest.Config) -> None:
    missing = config.stash[MISSING_PRICES]
    if not missing:
        return
    terminalreporter.section(f"Prix absents (TCGdex) : {len(missing)} carte(s)")
    for case in sorted(missing, key=lambda c: c.test_id):
        terminalreporter.write_line(f"{case.card_id:<16} {case.number:<10} {case.name}")
