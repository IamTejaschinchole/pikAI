from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import ComplianceFinding, FindingSeverity
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext, PackageType


class ManufacturerPackerRule(ComplianceRule):
    """LMPC-004: Manufacturer / Packer / Importer Details"""

    @property
    def rule_id(self) -> str:
        return "LMPC-004"

    @property
    def description(self) -> str:
        return "Declaration of Manufacturer / Packer / Importer Details"

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        prod_context = context if context is not None else ProductContext()
        package_type = prod_context.package_type

        has_manufacturer = extraction.manufacturer and extraction.manufacturer.name
        has_packer = extraction.packer and extraction.packer.name
        has_importer = extraction.importer and extraction.importer.name

        if has_manufacturer or has_packer or has_importer:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.INFO,
                    message="Manufacturer/Packer/Importer details are declared.",
                    evidence_ids=[],
                )
            ]

        # Missing details
        if package_type in (PackageType.RETAIL, PackageType.WHOLESALE):
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.ERROR,
                    message="Manufacturer, packer, or importer details are missing.",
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
                    message="Manufacturer, packer, or importer details are missing. Applicability unknown (requires review).",
                    evidence_ids=[],
                )
            ]
