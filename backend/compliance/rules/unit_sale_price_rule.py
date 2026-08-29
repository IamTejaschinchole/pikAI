import re

from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import ComplianceFinding, FindingSeverity
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext, PackageType

_SINGLE_UNIT_PATTERN = re.compile(
    r"^1(\.0+)?\s*(n|u|pc|pcs|piece|pieces|number|numbers|unit|units|kg|kilogram|l|litre|liter|m|metre|meter|g|gram|item|items)?$",
    re.IGNORECASE,
)


def _is_single_unit_quantity(net_qty: str | None) -> bool:
    if not net_qty:
        return False
    cleaned = net_qty.strip()
    return bool(_SINGLE_UNIT_PATTERN.match(cleaned))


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

        # Declaration of unit sale price is not mandatory when retail sale price equals unit sale price (single unit package)
        if _is_single_unit_quantity(extraction.net_quantity):
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.INFO,
                    message="Unit sale price declaration is not mandatory when retail sale price equals unit sale price (single unit package).",
                    evidence_ids=[],
                )
            ]

        # Unit sale price is missing
        if package_type == PackageType.RETAIL:
            # If net quantity is missing or unobserved, we cannot confirm whether retail sale price equals unit sale price
            if not extraction.net_quantity:
                return [
                    ComplianceFinding(
                        rule_id=self.rule_id,
                        severity=FindingSeverity.WARNING,
                        message="Unit sale price is missing. Net quantity unobserved; review if retail sale price equals unit sale price.",
                        evidence_ids=[],
                    )
                ]

            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.ERROR,
                    message="Unit sale price is required for multi-unit retail packages but is missing.",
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

