"""Notes which services did the work for one request, for the "Under the hood" panel.

Only the service, how long it took and whether it worked. Never what anyone said.
"""

import functools
import time
from collections.abc import Awaitable, Callable, Iterator
from contextlib import contextmanager
from contextvars import ContextVar
from typing import Any

_current: ContextVar[list[dict[str, Any]] | None] = ContextVar("steps", default=None)


@contextmanager
def collect() -> Iterator[list[dict[str, Any]]]:
    """Everything noted inside, also by the tasks started there."""
    found: list[dict[str, Any]] = []
    token = _current.set(found)
    try:
        yield found
    finally:
        _current.reset(token)


def note(service: str, *, ms: int | None = None, ok: bool = True) -> None:
    found = _current.get()
    if found is not None:
        found.append({"service": service, "ms": ms, "ok": ok})


@contextmanager
def step(service: str) -> Iterator[None]:
    """Notes one call. A call that was cancelled because another was quicker isn't noted."""
    started = time.perf_counter()
    try:
        yield
    except Exception:
        note(service, ms=round((time.perf_counter() - started) * 1000), ok=False)
        raise
    note(service, ms=round((time.perf_counter() - started) * 1000))


def noted[**P, T](service: str) -> Callable[[Callable[P, Awaitable[T]]], Callable[P, Awaitable[T]]]:
    def wrap(function: Callable[P, Awaitable[T]]) -> Callable[P, Awaitable[T]]:
        @functools.wraps(function)
        async def run(*args: P.args, **kwargs: P.kwargs) -> T:
            with step(service):
                return await function(*args, **kwargs)

        return run

    return wrap
