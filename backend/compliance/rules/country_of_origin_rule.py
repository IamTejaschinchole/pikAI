from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import ComplianceFinding, FindingSeverity
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext


class CountryOfOriginRule(ComplianceRule):
    """LMPC-006: Country of Origin"""

    @property
    def rule_id(self) -> str:
        return "LMPC-006"

    @property
    def description(self) -> str:
        return "Country of Origin"

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        prod_context = context if context is not None else ProductContext()
        is_imported = prod_context.is_imported

        # If Country of origin is declared, it is always a PASS observation
        if extraction.country_of_origin:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.INFO,
                    message=f"Country of origin is declared: {extraction.country_of_origin}",
                    evidence_ids=[],
                )
            ]

        # Country of origin is missing
        if is_imported is True:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.ERROR,
                    message="Country of origin is required for imported packages but is missing.",
                    evidence_ids=[],
                )
            ]
        elif is_imported is False:
            # Not applicable (domestic package)
            return []
        else:
            # is_imported is None
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.WARNING,
                    message="Country of origin is missing. Import status is unknown (requires review if imported).",
                    evidence_ids=[],
                )
            ]
