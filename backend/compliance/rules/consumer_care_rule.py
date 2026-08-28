from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import ComplianceFinding, FindingSeverity
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext, PackageType


class ConsumerCareRule(ComplianceRule):
    """LMPC-005: Consumer-Care Information"""

    @property
    def rule_id(self) -> str:
        return "LMPC-005"

    @property
    def description(self) -> str:
        return "Consumer-Care Information"

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        prod_context = context if context is not None else ProductContext()
        package_type = prod_context.package_type

        cc = extraction.consumer_care
        has_sufficient_cc = cc and cc.name and cc.address and (cc.phone or cc.email)

        if has_sufficient_cc:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.INFO,
                    message="Consumer-care information is sufficiently declared.",
                    evidence_ids=[],
                )
            ]

        # CC is missing or incomplete
        if package_type == PackageType.RETAIL:
            message = (
                "Consumer-care information is missing."
                if not cc
                else "Consumer-care information is incomplete. Must include name, address, and phone/email."
            )
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.ERROR,
                    message=message,
                    evidence_ids=[],
                )
            ]
        elif package_type in (PackageType.WHOLESALE, PackageType.INDUSTRIAL):
            # Not required
            return []
        else:
            # PackageType.UNKNOWN
            message = (
                "Consumer-care information is missing. Applicability unknown (requires review if retail package)."
                if not cc
                else "Consumer-care information is incomplete. Applicability unknown (requires review)."
            )
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    severity=FindingSeverity.WARNING,
                    message=message,
                    evidence_ids=[],
                )
            ]
