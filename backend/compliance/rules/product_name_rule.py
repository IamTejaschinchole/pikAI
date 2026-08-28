from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import ComplianceFinding, FindingSeverity
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext, PackageType


class ProductNameRule(ComplianceRule):
    """LMPC-003: Generic/Common Product Name"""

    @property
    def rule_id(self) -> str:
        return "LMPC-003"

    @property
    def description(self) -> str:
        return "Declaration of Generic/Common Product Name"

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        prod_context = context if context is not None else ProductContext()
        package_type = prod_context.package_type

        name_used = extraction.product_name or extraction.product_identity
        if name_used:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.INFO,
                    message=f"Product name/identity is declared: {name_used}",
                    evidence_ids=[],
                )
            ]

        # Generic/common name is missing
        if package_type in (PackageType.RETAIL, PackageType.WHOLESALE):
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.ERROR,
                    message="Generic/common product name declaration is missing.",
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
                    message="Generic/common product name declaration is missing. Applicability unknown (requires review).",
                    evidence_ids=[],
                )
            ]
