"""toben: pick the cheapest Claude model that can do the job, on your own computer."""

__version__ = "0.2.2"
__all__ = ["RouteResult", "Router", "__version__"]


def __getattr__(name: str):
    # Loaded on first use: the router imports torch, which can take many seconds, and
    # `toben serve-stdio` has to report progress before that.
    if name in ("RouteResult", "Router"):
        from toben import router

        return getattr(router, name)
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
