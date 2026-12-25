"""Logs how long each step of a turn takes. Never logs what anyone said."""

import logging
import time
from collections.abc import Iterator
from contextlib import contextmanager

# Uvicorn already shows this logger, so the numbers appear in the server's normal output
_logger = logging.getLogger("uvicorn.error")


@contextmanager
def timed(step: str) -> Iterator[None]:
    started = time.perf_counter()
    try:
        yield
    finally:
        _logger.info("turn step %s took %d ms", step, (time.perf_counter() - started) * 1000)
