"""Looks for the signs of a scam in a message, or in a screenshot of one."""

from app.config import settings
from app.sarvam import client

QUESTIONS = {
    "urgency": "Does this message rush the reader or set a short deadline?",
    "money": "Does this message ask the reader to pay or send money?",
    "secret": "Does this message ask the reader for an OTP, PIN, password, card or bank detail?",
    "link": "Does this message ask the reader to open a link, install an app or call a number?",
    "threat": "Does this message threaten a loss, a penalty, an arrest or a service being cut?",
    "pretend": "Does the sender claim to be an authority, a company or a relative without proof?",
    "prize": "Does this message promise a prize, easy income or a refund?",
    "secrecy": "Does this message ask the reader to keep it secret from others?",
}


async def read_message(message: str) -> dict[str, float]:
    return await client.decide(
        {"message_to_check": message}, QUESTIONS, model=settings.decision_model
    )


async def read_screenshot(picture: bytes) -> dict[str, float]:
    return await client.decide(
        "The picture is a screenshot of a message that the reader received.",
        QUESTIONS,
        model=settings.picture_model,
        pictures=(picture,),
    )
