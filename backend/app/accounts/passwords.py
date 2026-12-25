"""Password hashing with scrypt from the standard library."""

import asyncio
import hashlib
import hmac
import secrets

_COST = {"n": 2**15, "r": 8, "p": 1, "maxmem": 64 * 1024 * 1024}


def _hash(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(password.encode(), salt=salt, **_COST)


async def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    # Hashing is slow on purpose, so it runs outside the event loop
    digest = await asyncio.to_thread(_hash, password, salt)
    return f"{salt.hex()}${digest.hex()}"


async def verify_password(password: str, stored: str) -> bool:
    salt, digest = stored.split("$")
    actual = await asyncio.to_thread(_hash, password, bytes.fromhex(salt))
    return hmac.compare_digest(actual, bytes.fromhex(digest))
