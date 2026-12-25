"""Level data. Adding a negotiation level means adding data here, not changing the engine."""

from dataclasses import dataclass
from typing import Literal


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
    # Words that speech to text should listen for
    keyterms: tuple[str, ...] = ()
    kind: Literal["negotiation", "scam"] = "negotiation"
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
    keyterms=("deposit", "agreement", "wear and tear", "move-in photos", "bill"),
)

AUTO = Level(
    id="auto",
    opening=300,
    best=150,
    moves={
        "ask_meter": Move(
            -40,
            "asks to go by the meter, or asks why the meter is off",
            ("Meter से चलिए", "Please turn the meter on"),
        ),
        "compare": Move(
            -50,
            "mentions the app fare, or another real price for the same trip",
            ("App पर 170 दिखा रहा है", "I paid 160 for this yesterday"),
        ),
        "ready_to_leave": Move(
            -40,
            "says they will take the other auto, or another way of travelling, instead",
            ("कोई बात नहीं, मैं उस auto से चला जाऊँगा", "Fine, I'll ask that other driver"),
        ),
        "make_it_easy": Move(
            -20,
            "offers exact change, payment right away, or to leave immediately",
            ("मेरे पास छुट्टा है", "I have exact change, let's go right now"),
        ),
    },
    persona=(
        "You are Raju, 40, an auto driver. You are quick, funny and dramatic, and call the player "
        "boss. You blame traffic, rain, petrol prices and coming back empty. You think ride apps "
        "loot everyone."
    ),
    situation=(
        "The passenger wants to go 8 km to the railway station. You are quoting a fare, and you "
        "want it to stay high. Your offer is the fare the passenger would pay."
    ),
    asked_amount_means="the fare the player wants to pay",
    keyterms=("meter", "auto", "railway station", "app", "change"),
)

FRIEND = Level(
    id="friend",
    opening=2_000,
    best=10_000,
    moves={
        "remind_promise": Move(
            2_000,
            "reminds him of his message or promise to pay the money back by a certain time",
            ("You texted that you'd return it in a month", "तूने message में लिखा था, अगले महीने दे दूँगा"),
        ),
        "point_to_spending": Move(
            2_500,
            "points out that he spent on a trip, a phone or other fun while owing money",
            ("Your Goa photos looked expensive", "नया phone लेने के पैसे थे ना?"),
        ),
        "share_need": Move(
            1_500,
            "explains why they need the money now, such as rent",
            ("My rent is due on the fifth", "मुझे इस हफ़्ते किराया देना है"),
        ),
        "fix_a_plan": Move(
            2_000,
            "suggests a clear way to pay, such as part now and the rest on a fixed date, or UPI now",
            ("Send half today and half on Friday", "अभी UPI कर दे, मैं रुकता हूँ"),
        ),
    },
    persona=(
        "You are Rohan, 26, an old college friend. You are charming, jokey and always broke. You "
        "say yaar a lot, change the topic to old memories, and act wounded that a friend would "
        "bring up money."
    ),
    situation=(
        "You borrowed Rs 10,000 from the player four months ago. You are trying to return as "
        "little as possible. Your offer is how much you will pay back."
    ),
    asked_amount_means="the total amount the player wants back",
    keyterms=("Rohan", "udhaar", "Goa", "UPI", "rent"),
)

GYM = Level(
    id="gym",
    opening=3_000,
    best=13_000,
    moves={
        "use_terms": Move(
            4_000,
            "uses the membership form or its terms, which say unused months are refundable",
            ("The form I signed says unused months are refunded", "Form में refund का rule लिखा है"),
        ),
        "show_attendance": Move(
            2_500,
            "says they only used two months, or points to the attendance or entry record",
            ("Check your entry log, I came for two months", "मैं सिर्फ़ दो महीने आया हूँ"),
        ),
        "prove_moving": Move(
            2_000,
            "says they are moving to another city, or offers the transfer letter as proof",
            ("I can send you my transfer letter", "मेरा transfer दूसरे शहर हो गया है"),
        ),
        "get_it_written": Move(
            1_500,
            "asks for the cancellation or refund in writing, by email, or by a fixed date",
            ("Please email me the refund date", "Cancellation लिखकर दे दीजिए"),
        ),
    },
    persona=(
        "You are Tina, 30, sales manager at a gym called FitAdda. You are extremely cheerful and "
        "full of energy. Instead of answering, you offer upgrades, free smoothies and motivational "
        "lines about not giving up."
    ),
    situation=(
        "The player paid Rs 18,000 for a one-year membership, used two months and wants to cancel. "
        "You want to refund as little as possible. Your offer is the refund."
    ),
    asked_amount_means="the refund the player wants",
    keyterms=("membership", "refund", "cancel", "transfer letter", "FitAdda"),
)

HR = Level(
    id="hr",
    opening=600_000,
    best=750_000,
    moves={
        "ask_range": Move(
            20_000,
            "asks what the budget, salary band or range for the role is",
            ("What is the band for this role?", "इस role का budget क्या है?"),
        ),
        "use_market_data": Move(
            50_000,
            "mentions the market report, or what similar roles pay elsewhere",
            ("Similar roles pay seven to eight lakh", "Market report में 7 से 8 लाख है"),
        ),
        "prove_value": Move(
            50_000,
            "gives a specific result from their own work, such as the 40 percent faster page load",
            ("I cut page load time by 40 percent", "मैंने internship में load time 40% कम किया"),
        ),
        "beyond_base": Move(
            30_000,
            "asks for a joining bonus, an early salary review or another benefit besides base pay",
            ("Could we add a joining bonus?", "छह महीने में review हो सकता है?"),
        ),
    },
    persona=(
        "You are Neha, 35, HR manager at a company called BlueKite. You are warm, polished and "
        "professional. You praise the culture, the snacks and the learning, and keep saying the "
        "budget is fixed."
    ),
    situation=(
        "The player has a job offer from you for their first full-time role and wants a higher "
        "yearly salary. The team wants someone within a month. Your offer is the yearly salary."
    ),
    asked_amount_means="the yearly salary the player wants, in rupees (7 lakh is 700000)",
    keyterms=("salary", "lakh", "joining bonus", "market report", "page load time"),
)

# Won by hanging up. Its rules are in scam.py
SCAM = Level(
    id="scam",
    kind="scam",
    opening=50_000,
    best=0,
    moves={},
    persona="",
    situation=(
        "A caller pretends to be an officer. He scares the player about a parcel, then asks for "
        "Rs 50,000 or their details."
    ),
    asked_amount_means="",
    max_turns=6,
    keyterms=("parcel", "OTP", "account", "police", "1930"),
)

LEVELS: dict[str, Level] = {level.id: level for level in (AUTO, LANDLORD, FRIEND, GYM, HR, SCAM)}
