from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import ComplianceFinding, FindingSeverity
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext, PackageType


class DateDeclarationRule(ComplianceRule):
    """LMPC-007: Date Declaration"""

    @property
    def rule_id(self) -> str:
        return "LMPC-007"

    @property
    def description(self) -> str:
        return "Date Declaration (Manufacture/Packaged/Import)"

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        prod_context = context if context is not None else ProductContext()
        package_type = prod_context.package_type

        if extraction.dates:
            date_labels = ", ".join([d.label for d in extraction.dates])
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.INFO,
                    message=f"Date declaration(s) found: {date_labels}",
                    evidence_ids=[],
                )
            ]

        # Date declaration is missing
        if package_type in (PackageType.RETAIL, PackageType.WHOLESALE):
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.ERROR,
                    message="Date declaration (Manufacture/Packaged/Import) is missing.",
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
                    message="Date declaration (Manufacture/Packaged/Import) is missing. Applicability unknown (requires review).",
                    evidence_ids=[],
                )
            ]
