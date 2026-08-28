from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import ComplianceFinding, FindingSeverity
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext, PackageType


class MRPRule(ComplianceRule):
    """LMPC-001: MRP / Retail Sale Price"""

    @property
    def rule_id(self) -> str:
        return "LMPC-001"

    @property
    def description(self) -> str:
        return "Declaration of Retail Sale Price (MRP)"

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        prod_context = context if context is not None else ProductContext()
        package_type = prod_context.package_type

        if extraction.mrp:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.INFO,
                    message=f"MRP is declared: {extraction.mrp}",
                    evidence_ids=[],
                )
            ]

        # MRP is missing
        if package_type == PackageType.RETAIL:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.ERROR,
                    message="MRP declaration is missing on a retail package.",
                    evidence_ids=[],
                )
            ]
        elif package_type in (PackageType.WHOLESALE, PackageType.INDUSTRIAL):
            # Not required
            return []
        else:
            # PackageType.UNKNOWN
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.WARNING,
                    message="MRP declaration is missing. Applicability unknown (requires review if retail package).",
                    evidence_ids=[],
                )
            ]
