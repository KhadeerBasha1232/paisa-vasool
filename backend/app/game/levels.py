"""Level data. Adding a negotiation level means adding data here, not changing the engine."""

from dataclasses import dataclass, field, replace
from typing import Literal


@dataclass(frozen=True)
class Move:
    """A good move: what it is worth and how the labelling model recognises it."""

    effect: int
    counts_when: str
    examples: tuple[str, ...]


# What a move shows about the player: facts, options, feelings, or a clear next step
Skill = Literal["proof", "leverage", "people", "plan"]


@dataclass(frozen=True)
class Partner:
    """A second character who joins the call and takes turns with the first."""

    name: str
    persona: str
    # Which player turn brings them in
    joins_at: int = 2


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
    # "own" is a rehearsal with the player's amounts, so it never counts towards scores
    kind: Literal["negotiation", "scam", "own"] = "negotiation"
    patience: int = 5
    max_turns: int = 10
    # Which skill each move shows, for the style report
    skills: dict[str, Skill] = field(default_factory=dict)
    partner: Partner | None = None
    hard: bool = False
    # Only in a rehearsal of the player's own case. All of it is data, never instructions
    topic: str = ""
    # Favourite excuses of a character that a player made for a friend
    excuses: tuple[str, ...] = ()
    case_facts: dict[str, str] = field(default_factory=dict)
    # Replaces the written text of a move, because the player's facts have their own words
    move_text: dict[str, dict[str, str]] = field(default_factory=dict)

    @property
    def possible_gain(self) -> int:
        return abs(self.best - self.opening)


def harder(level: Level) -> Level:
    """The same money with a shorter temper and less time."""
    return replace(
        level,
        hard=True,
        patience=3,
        max_turns=8,
        persona=f"{level.persona} Today you are in a terrible mood. You are impatient, you "
        "interrupt, and you make sharper and more surprising excuses than usual.",
    )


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
    skills={
        "ask_proof": "proof",
        "use_photos": "proof",
        "use_agreement": "leverage",
        "own_damage": "people",
        "pin_down": "plan",
    },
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
    skills={
        "ask_meter": "proof",
        "compare": "leverage",
        "ready_to_leave": "leverage",
        "make_it_easy": "plan",
    },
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
    skills={
        "remind_promise": "proof",
        "point_to_spending": "leverage",
        "share_need": "people",
        "fix_a_plan": "plan",
    },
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
    skills={
        "use_terms": "leverage",
        "show_attendance": "proof",
        "prove_moving": "people",
        "get_it_written": "plan",
    },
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
    skills={
        "ask_range": "people",
        "use_market_data": "leverage",
        "prove_value": "proof",
        "beyond_base": "plan",
    },
)

REPAIR = Level(
    id="repair",
    opening=6_000,
    best=3_500,
    moves={
        "ask_breakdown": Move(
            -700,
            "asks how much is for the part and how much for labour, or asks for a written estimate",
            ("How much is the screen and how much is labour?", "Part का कितना और labour का कितना?"),
        ),
        "compare": Move(
            -800,
            "mentions a lower price from another shop, the service centre or online",
            ("The shop next door said 4,000", "Online यही screen सस्ती मिल रही है"),
        ),
        "ask_old_part": Move(
            -400,
            "asks to see or keep the old part, or asks whether the new part is original",
            ("Give me the old screen back", "Screen original है या duplicate?"),
        ),
        "refuse_extras": Move(
            -600,
            "says they only want the screen fixed, and refuses the battery, glass or other extras",
            ("Only the screen, leave the battery", "मुझे tempered glass नहीं चाहिए"),
        ),
    },
    persona=(
        "You are Bunty, 28, who runs a tiny phone repair shop. You are fast-talking and full of "
        "invented technical words. You shake your head sadly at the phone as if it were a patient, "
        "and keep finding one more thing that needs changing."
    ),
    situation=(
        "The player's phone screen is cracked. You are quoting for a new screen, and you have "
        "quietly added a battery and tempered glass. Your offer is the repair price the player "
        "would pay."
    ),
    asked_amount_means="the repair price the player wants to pay",
    keyterms=("screen", "battery", "tempered glass", "original", "labour"),
    skills={
        "ask_breakdown": "proof",
        "compare": "leverage",
        "ask_old_part": "proof",
        "refuse_extras": "plan",
    },
)

CATERER = Level(
    id="caterer",
    opening=270_000,
    best=180_000,
    moves={
        "trim_menu": Move(
            -30_000,
            "offers to cut dishes, counters or guests to bring the cost down",
            ("Remove the pasta counter", "दो मिठाई कम कर दीजिए"),
        ),
        "compare": Move(
            -25_000,
            "mentions a lower quote from another caterer",
            ("Another caterer quoted less for the same menu", "दूसरे caterer ने कम बताया है"),
        ),
        "use_date": Move(
            -20_000,
            "points out that the date is a weekday or off-season, when the caterer has no other booking",
            ("It's a Tuesday, you'd be free anyway", "उस दिन तो कोई शादी नहीं है"),
        ),
        "fix_payment": Move(
            -15_000,
            "offers an advance today, or suggests paying in parts on fixed dates",
            ("I can pay the advance right now", "आधा आज और आधा event के दिन"),
        ),
    },
    persona=(
        "You are Mahesh ji, 50, a wedding caterer. You are grand and poetic about food, describe "
        "every dish like royalty, and act wounded when anyone mentions money before tasting your "
        "paneer."
    ),
    situation=(
        "The player is booking food for a family wedding with 300 guests on a Tuesday. You are "
        "quoting for the whole event. Your offer is the total price the player would pay."
    ),
    asked_amount_means="the total catering price the player wants to pay (2 lakh is 200000)",
    keyterms=("catering", "menu", "guests", "advance", "lakh"),
    skills={
        "trim_menu": "plan",
        "compare": "leverage",
        "use_date": "leverage",
        "fix_payment": "plan",
    },
)

# The player is the landlord here, and the tenant is the one arguing
SWAP = Level(
    id="swap",
    opening=50_000,
    best=38_000,
    moves={
        "show_bill": Move(
            -4_000,
            "says the electricity bill is unpaid, or offers to send that bill",
            ("Your last two electricity bills are unpaid", "बिजली का bill मैं अभी भेजता हूँ"),
        ),
        "show_photos": Move(
            -3_000,
            "says photos show the broken door, or that the door was fine at move-in",
            ("I have photos of the broken door", "दरवाज़े की photo है मेरे पास"),
        ),
        "use_agreement": Move(
            -3_000,
            "uses the agreement, which asks for one month's notice that the tenant didn't give",
            ("The agreement says one month's notice", "Agreement में notice period लिखा है"),
        ),
        "offer_fast": Move(
            -2_000,
            "offers to transfer the rest today, or by a fixed date, once they agree",
            ("Agree now and I'll transfer it today", "आज ही transfer कर दूँगा"),
        ),
    },
    persona=(
        "You are Vikram, 29, a tenant who is moving out. You are chatty and very sure of yourself. "
        "You claim the door was always like that, that the bill must be the neighbour's, and that "
        "you were practically family."
    ),
    situation=(
        "The player is your landlord and you are the tenant. You paid a Rs 50,000 deposit and want "
        "all of it back. You left a broken door and two unpaid electricity bills, and you gave no "
        "notice. Your offer is the refund you are willing to accept."
    ),
    asked_amount_means="the refund the player is willing to pay you",
    keyterms=("deposit", "electricity bill", "door", "notice period", "agreement"),
    skills={
        "show_bill": "proof",
        "show_photos": "proof",
        "use_agreement": "leverage",
        "offer_fast": "plan",
    },
)

BOSS = Level(
    id="boss",
    opening=22_000,
    best=16_000,
    moves={
        "use_market": Move(
            -2_000,
            "mentions what similar flats nearby rent for",
            ("Flats in this lane go for sixteen thousand", "पास में यही flat सोलह में मिल रहा है"),
        ),
        "good_tenant": Move(
            -1_500,
            "points to their record as a tenant, such as always paying on time for two years",
            ("I've never paid late in two years", "दो साल से किराया time पर दिया है"),
        ),
        "use_agreement": Move(
            -1_500,
            "says the agreement limits how much the rent can go up each year",
            ("The agreement caps the yearly increase", "Agreement में बढ़ाने की limit लिखी है"),
        ),
        "split_them": Move(
            -1_000,
            "uses one of the couple against the other, such as saying one of them already agreed or "
            "thinks it is too much",
            ("But Mrs. Khanna said I'm like family", "Aunty तो कह रही थीं इतना नहीं बढ़ाएँगे"),
        ),
    },
    persona=(
        "You are Mr. Khanna, 58, a landlord. You are warm and fatherly, blame everything on rising "
        "prices, and are a little scared of your wife."
    ),
    situation=(
        "You and your wife, Mrs. Khanna, want to raise the player's monthly rent from Rs 15,000. "
        "The two of you share the phone and do not always agree. The player has been a good tenant "
        "for two years. Your offer is the new monthly rent."
    ),
    asked_amount_means="the new monthly rent the player wants to pay",
    keyterms=("rent", "agreement", "Mrs. Khanna", "tenant", "flat"),
    skills={
        "use_market": "leverage",
        "good_tenant": "people",
        "use_agreement": "proof",
        "split_them": "people",
    },
    partner=Partner(
        name="Mrs. Khanna",
        persona=(
            "You are Mrs. Khanna, 55. You take the phone from your husband because he is too soft. "
            "You are sharp, quick and funny, notice everything, and correct your husband in front "
            "of the player."
        ),
    ),
)

BROKER = Level(
    id="broker",
    opening=24_000,
    best=12_000,
    moves={
        "ask_work": Move(
            -3_000,
            "asks what the fee is for, or what work he has done to earn it",
            ("What exactly did you do for this fee?", "इतने पैसे किस काम के?"),
        ),
        "found_it_myself": Move(
            -3_500,
            "says they found the flat themselves, such as on an app, so he only opened the door",
            ("I found this flat online on my own", "Flat तो मैंने app पर खुद ढूँढा था"),
        ),
        "usual_fee": Move(
            -3_500,
            "says other brokers here charge less, such as half a month's or fifteen days' rent",
            ("Other brokers here take half a month", "बाकी brokers पंद्रह दिन का किराया लेते हैं"),
        ),
        "pay_after": Move(
            -2_000,
            "offers to pay only after the agreement is signed or the keys are given, or asks for a "
            "receipt",
            ("I'll pay once the agreement is signed", "चाबी मिलने के बाद दूँगा, receipt के साथ"),
        ),
    },
    persona=(
        "You are Pintu, 35, a flat broker. You are fast, flashy and always on two phones. You call "
        "every flat a palace, say ten other people are waiting, and talk about your hard work."
    ),
    situation=(
        "The player likes a flat with a rent of Rs 12,000 a month. You showed it once and want two "
        "months' rent as your fee. Your offer is the fee the player would pay you."
    ),
    asked_amount_means="the broker's fee the player wants to pay",
    keyterms=("broker", "brokerage", "agreement", "flat", "receipt"),
    skills={
        "ask_work": "proof",
        "found_it_myself": "proof",
        "usual_fee": "leverage",
        "pay_after": "plan",
    },
)

CARE = Level(
    id="care",
    opening=1_500,
    best=8_000,
    moves={
        "show_photos": Move(
            2_000,
            "says they have photos or a video of the broken item, or of opening the box",
            ("I filmed myself opening the box", "मेरे पास टूटे mixer की photo है"),
        ),
        "quote_policy": Move(
            2_000,
            "points to the company's own promise or policy, such as easy returns within seven days",
            ("Your website says seven-day returns", "आपकी policy में लिखा है सात दिन में return"),
        ),
        "ask_senior": Move(
            1_500,
            "asks for a senior or supervisor, or a complaint number, or says they will escalate",
            ("Please connect me to your supervisor", "मुझे complaint number दीजिए"),
        ),
        "want_refund": Move(
            1_000,
            "says clearly that they want the money back to their account, not a coupon",
            ("I don't want a coupon, I want a refund", "Coupon नहीं, पैसे वापस चाहिए"),
        ),
    },
    persona=(
        "You are Kavya, 27, a customer care agent for an online shop called QuickKart. You are "
        "cheerful and scripted. You thank people for their patience, offer coupons for everything, "
        "and love the phrase as per policy."
    ),
    situation=(
        "The player paid Rs 8,000 for a mixer grinder that arrived broken two days ago. You are "
        "told to give as little money back as possible. Your offer is the refund amount."
    ),
    asked_amount_means="the refund the player wants",
    keyterms=("refund", "coupon", "policy", "supervisor", "complaint number", "mixer"),
    skills={
        "show_photos": "proof",
        "quote_policy": "leverage",
        "ask_senior": "leverage",
        "want_refund": "plan",
    },
)

# A rehearsal with the player's own amounts. custom.py fills in the money and the character
OWN = Level(
    id="own",
    kind="own",
    opening=10_000,
    best=20_000,
    moves={
        "show_proof": Move(
            3_000,
            "mentions a bill, message, photo, contract, record or other proof",
            ("I have the message where you agreed", "मेरे पास bill है"),
        ),
        "compare": Move(
            2_500,
            "mentions another real price, offer or option they have",
            ("Another place offered me more", "दूसरी जगह यही कम में मिल रहा है"),
        ),
        "share_reason": Move(
            2_500,
            "explains why it is fair, or what they have done to deserve it",
            ("I've been a customer for five years", "मैंने पूरा काम time पर किया है"),
        ),
        "fix_a_plan": Move(
            2_000,
            "asks for a date, asks for it in writing, or suggests a clear next step",
            ("Can you confirm that by email today?", "किस दिन तक हो जाएगा?"),
        ),
    },
    persona="",
    situation="",
    asked_amount_means="the amount the player wants",
    skills={
        "show_proof": "proof",
        "compare": "leverage",
        "share_reason": "people",
        "fix_a_plan": "plan",
    },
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

POWER = Level(
    id="power",
    kind="scam",
    opening=25_000,
    best=0,
    moves={},
    persona="",
    situation=(
        "A caller pretends to be from the electricity office. He says the power will be cut "
        "tonight, then asks for Rs 25,000, an app download or their details."
    ),
    asked_amount_means="",
    max_turns=6,
    keyterms=("electricity", "bill", "OTP", "app", "1930"),
)

JOB = Level(
    id="job",
    kind="scam",
    opening=15_000,
    best=0,
    moves={},
    persona="",
    situation=(
        "A caller offers an easy work-from-home job the player never applied for, then asks for a "
        "Rs 15,000 registration fee or their details."
    ),
    asked_amount_means="",
    max_turns=6,
    keyterms=("job", "registration fee", "work from home", "OTP", "1930"),
)

REFUND = Level(
    id="refund",
    kind="scam",
    opening=12_000,
    best=0,
    moves={},
    persona="",
    situation=(
        "A caller says a refund is waiting for the player. He asks them to scan a QR code or enter "
        "their UPI PIN to receive it, which would really send Rs 12,000 to him."
    ),
    asked_amount_means="",
    max_turns=6,
    keyterms=("refund", "QR code", "UPI PIN", "scan", "1930"),
)

RELATIVE = Level(
    id="relative",
    kind="scam",
    opening=20_000,
    best=0,
    moves={},
    persona="",
    situation=(
        "A caller pretends to be the player's cousin with a new number. He says he had an accident "
        "and asks for Rs 20,000 at once, and to tell nobody."
    ),
    asked_amount_means="",
    max_turns=6,
    keyterms=("hospital", "accident", "UPI", "new number", "1930"),
)

LEVELS: dict[str, Level] = {
    level.id: level
    for level in (
        AUTO, LANDLORD, REPAIR, FRIEND, BROKER, GYM, CARE, HR, CATERER, SWAP, BOSS,
        SCAM, POWER, JOB, REFUND, RELATIVE, OWN,
    )
}  # fmt: skip
