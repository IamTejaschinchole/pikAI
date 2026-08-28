from abc import ABC, abstractmethod
from backend.schemas.compliance import ComplianceFinding
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext


class ComplianceRule(ABC):
    """Abstract base class for deterministic compliance rules."""

    @property
    @abstractmethod
    def rule_id(self) -> str:
        """Stable unique identifier for the compliance rule."""
        pass

    @property
    @abstractmethod
    def description(self) -> str:
        """Human-readable description of the compliance rule."""
        pass

    @abstractmethod
    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        """Evaluates extracted label data deterministically and returns findings if applicable.

        Returns an empty list if compliant or no findings were produced.
        """
        pass
from backend.schemas.evidence import Evidence

def collect_evidence_ids(evidence: list[Evidence] | None, *facts: str) -> list[str]:
    """Return evidence IDs that match the requested facts."""
    if not evidence:
        return []
    return [item.id for item in evidence if item.fact in facts]