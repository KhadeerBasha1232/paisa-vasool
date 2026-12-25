"""Level data. Adding a negotiation level means adding data here, not changing the engine."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Move:
    """A good move: what it is worth and how the labelling model recognises it."""

    effect: int
    counts_when: str
    examples: tuple[str, ...]


@dataclass(frozen=True)
class Level:
    id: str
    opening: int
    best: int
    moves: dict[str, Move]
    persona: str
    situation: str
    asked_amount_means: str
    patience: int = 5
    max_turns: int = 10

    @property
    def possible_gain(self) -> int:
        return abs(self.best - self.opening)


LANDLORD = Level(
    id="landlord",
    opening=20_000,
    best=48_000,
    moves={
        "ask_proof": Move(
            6_000,
            "asks for bills, receipts or an item-by-item breakdown",
            ("Where is the receipt?", "Painting का कितना और सफ़ाई का कितना?"),
        ),
        "use_photos": Move(
            6_000,
            "says photos or a video show the wall marks were already there at move-in",
            ("Look at my old photos, the wall was like this", "मेरे पास पहले दिन का video है, निशान तब भी थे"),
        ),
        "use_agreement": Move(
            8_000,
            "uses the agreement or contract to say normal wear and tear is not the tenant's cost",
            ("As per the contract, regular wear is the owner's cost", "Agreement के हिसाब से यह ख़र्चा आपका है"),
        ),
        "own_damage": Move(
            4_000,
            "admits breaking the tap, or offers to pay for it or have it deducted",
            ("Cut the tap repair from my deposit", "नल का पैसा मुझसे ले लीजिए"),
        ),
        "pin_down": Move(
            4_000,
            "asks when they will be paid, or asks for the promise in writing or on message",
            ("Send me that on WhatsApp", "किस दिन transfer करेंगे?"),
        ),
    },
    persona=(
        "You are Mr. Khanna, 58, a landlord. You are warm and fatherly at first, and act hurt "
        "when questioned. You change the subject, make funny excuses about how expensive paint "
        "is, and call every offer final."
    ),
    situation=(
        "The tenant is moving out after two years and wants their Rs 50,000 deposit back. "
        "You claim you spent money on painting, maintenance and cleaning."
    ),
    asked_amount_means="the total deposit refund the player wants to receive",
)

LEVELS: dict[str, Level] = {level.id: level for level in (LANDLORD,)}
