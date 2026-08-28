from backend.regulations.models import RegulatoryProvision


class RegulatoryRegistry:
    """A registry for holding verified authoritative regulatory provisions."""

    def __init__(self) -> None:
        self._provisions: dict[str, RegulatoryProvision] = {}

    def register(self, provision: RegulatoryProvision) -> None:
        """Registers a verified provision into the registry."""
        if provision.identifier in self._provisions:
            raise ValueError(f"Provision {provision.identifier} is already registered.")
        self._provisions[provision.identifier] = provision

    def get(self, identifier: str) -> RegulatoryProvision | None:
        """Retrieves a registered provision by its identifier."""
        return self._provisions.get(identifier)

    def list_all(self) -> list[RegulatoryProvision]:
        """Lists all registered provisions."""
        return list(self._provisions.values())


# Global registry instance
registry = RegulatoryRegistry()
