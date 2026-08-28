from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import ComplianceFinding, FindingSeverity
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext, PackageType


class NetQuantityRule(ComplianceRule):
    """LMPC-002: Net Quantity"""

    @property
    def rule_id(self) -> str:
        return "LMPC-002"

    @property
    def description(self) -> str:
        return "Declaration of Net Quantity"

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        prod_context = context if context is not None else ProductContext()
        package_type = prod_context.package_type

        if extraction.net_quantity:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.INFO,
                    message=f"Net quantity is declared: {extraction.net_quantity}",
                    evidence_ids=[],
                )
            ]

        # Net quantity is missing
        if package_type in (PackageType.RETAIL, PackageType.WHOLESALE):
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.ERROR,
                    message="Net quantity declaration is missing on a retail/wholesale package.",
                    evidence_ids=[],
                )
            ]
        elif package_type == PackageType.INDUSTRIAL:
            return []
        else:
            # PackageType.UNKNOWN
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.WARNING,
                    message="Net quantity declaration is missing. Applicability unknown (requires review).",
                    evidence_ids=[],
                )
            ]
