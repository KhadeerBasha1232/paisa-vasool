"""Everything Ask Paisa can open. The model only picks from this list."""

ACTIONS: dict[str, str] = {
    "case": "They have a real money problem with someone, such as a deposit, refund, salary, bill, "
    "loan to a friend or a price, and want help with it",
    "scam_check": "They got a message, link or screenshot and want to know if it is a scam",
    "pause": "They are about to send money or are being asked to pay right now",
    "bill": "They want a bill, quote or receipt checked",
    "evidence": "A final bill or price is higher than the one they agreed to, and they want to "
    "compare a quote, messages and the bill",
    "offer": "They want a job offer letter or salary breakup explained",
    "emi": "They were offered an EMI or a loan and want to know what it really costs",
    "excuse": "Someone gave them an excuse and they want to know what to say back",
    "message": "They want to write or translate a message",
    "rights": "They ask what the rule, law or their right is, or where to complain",
    "family": "They want to teach a parent or relative about scams",
    "savings": "They want to spend less each month or review subscriptions and monthly costs",
    "promises": "Someone promised to pay them and they want to keep track or remind them",
    "practice": "They want to play, practise or call one of the characters",
    "story": "They want the story mode or the year in the city",
    "quick": "They want a short, one-minute exercise",
    "challenge": "They want the 31-day challenge or a daily money habit",
    "progress": "They want their score, jar, badges or progress",
    "how": "They ask how this app works or what happens to their voice",
    "none": "Nothing here fits, or the words are unclear",
}
