"""What each rights card is about, for finding the right one by meaning.

The words people read are in frontend/src/content/rights. These English ones are only for search,
because the embedding model compares across languages.
"""

CARDS: dict[str, str] = {
    "service": "Restaurant or hotel bill has a service charge or service fee. Is it compulsory?",
    "upi_pin": "Someone says scan a QR code or enter your UPI PIN to receive money or a refund.",
    "arrest": "Police, CBI or customs officer on a phone or video call threatens arrest, a parcel "
    "case or a digital arrest and asks for money.",
    "fraud": "I lost money to an online scam or cyber fraud. Where do I report it?",
    "consumer": "A shop, company or service cheated me, sold a defective product or refuses a "
    "refund. Consumer complaint helpline.",
    "online": "An online shopping app or e-commerce site does not answer my complaint about an "
    "order, return or delivery.",
    "recovery": "Loan recovery agents call late at night, threaten, abuse or contact my family.",
    "bank_debit": "Money was taken from my bank account or card without my permission. Unknown "
    "transaction.",
    "loan_fee": "A loan offer or loan app asks for a processing fee, tax or advance payment first.",
    "bank_reply": "My bank, card company or wallet does not solve or answer my complaint.",
    "salary": "My employer has not paid my salary or wages on time, or my final settlement after "
    "I resigned or was removed. No salary slip.",
    "deposit": "Landlord wants a large security deposit or does not return the rent deposit of a "
    "rented house or flat.",
    "spam": "I keep getting suspicious calls, SMS or WhatsApp messages from fraudsters or spam.",
}
MAX_FOUND = 3
# Measured on 26 Dec 2026: questions about money score 0.64 or more, and unrelated ones up to 0.61
CLOSE_ENOUGH = 0.63
# How much worse than the best card another one may be
NEAR_THE_BEST = 0.05


def closest(scores: dict[str, float]) -> list[str]:
    """The best cards first, or none if nothing fits."""
    ranked = sorted(scores, key=lambda card: -scores[card])[:MAX_FOUND]
    needed = max(CLOSE_ENOUGH, scores[ranked[0]] - NEAR_THE_BEST)
    return [card for card in ranked if scores[card] >= needed]
