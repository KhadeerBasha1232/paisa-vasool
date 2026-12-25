"""Decides what the warning signs in a message add up to. The model only spots the signs."""

from typing import Literal

Danger = Literal["high", "some", "none"]

SURE = 0.6
# Any of these next to a request for money is how most scams work
_PRESSURE = {"urgency", "threat", "secrecy", "prize"}
MANY_SIGNS = 3
# Friends hurry us and strangers introduce themselves, so these mean little on their own
_WEAK = {"urgency", "pretend"}


def found(chances: dict[str, float]) -> list[str]:
    """The signs that are likely there, clearest first."""
    signs = [name for name, chance in chances.items() if chance >= SURE]
    return sorted(signs, key=lambda name: -chances[name])


def danger(signs: list[str]) -> Danger:
    """There is no "safe": a message without these signs can still be a scam."""
    has_pressure = bool(_PRESSURE.intersection(signs))
    if "secret" in signs or len(signs) >= MANY_SIGNS or ("money" in signs and has_pressure):
        return "high"
    return "some" if set(signs) - _WEAK else "none"
