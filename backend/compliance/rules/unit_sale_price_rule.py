from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import ComplianceFinding, FindingSeverity
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext, PackageType


class UnitSalePriceRule(ComplianceRule):
    """LMPC-008: Unit Sale Price"""

    @property
    def rule_id(self) -> str:
        return "LMPC-008"

    @property
    def description(self) -> str:
        return "Unit Sale Price"

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        prod_context = context if context is not None else ProductContext()
        package_type = prod_context.package_type

        if extraction.unit_sale_price:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.INFO,
                    message=f"Unit sale price is declared: {extraction.unit_sale_price}",
                    evidence_ids=[],
                )
            ]

        # Unit sale price is missing
        if package_type == PackageType.RETAIL:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.ERROR,
                    message="Unit sale price is missing on a retail package.",
                    evidence_ids=[],
                )
            ]
        elif package_type in (PackageType.WHOLESALE, PackageType.INDUSTRIAL):
            # Exempt/Not applicable
            return []
        else:
            # PackageType.UNKNOWN
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.WARNING,
                    message="Unit sale price is missing. Applicability uncertain (requires review of package size and exemptions).",
                    evidence_ids=[],
                )
            ]
