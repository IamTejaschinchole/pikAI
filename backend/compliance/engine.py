from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import (
    ComplianceFinding,
    ComplianceResult,
    ComplianceStatus,
    FindingSeverity,
)
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext


class ComplianceEngine:
    """Deterministic compliance engine evaluating product label extractions against rules."""

    def __init__(self, rules: list[ComplianceRule] | None = None) -> None:
        self.rules: list[ComplianceRule] = list(rules) if rules is not None else []

    def register_rule(self, rule: ComplianceRule) -> None:
        """Registers a new deterministic compliance rule."""
        self.rules.append(rule)

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> ComplianceResult:
        """Evaluates a ProductLabelExtraction against registered rules and produces a ComplianceResult."""
        provided_evidence = list(evidence) if evidence is not None else []
        prod_context = context if context is not None else ProductContext()

        if not self.rules:
            return ComplianceResult(
                status=ComplianceStatus.NOT_EVALUATED,
                findings=[],
                evidence=provided_evidence,
            )

        all_findings: list[ComplianceFinding] = []
        for rule in self.rules:
            findings = rule.evaluate(extraction, provided_evidence, prod_context)
            all_findings.extend(findings)

        status = self._determine_overall_status(all_findings)

        return ComplianceResult(
            status=status,
            findings=all_findings,
            evidence=provided_evidence,
        )

    @staticmethod
    def _determine_overall_status(findings: list[ComplianceFinding]) -> ComplianceStatus:
        if not findings:
            return ComplianceStatus.PASS

        has_error = any(f.severity == FindingSeverity.ERROR for f in findings)
        has_warning = any(f.severity == FindingSeverity.WARNING for f in findings)

        if has_error:
            return ComplianceStatus.FAIL
        elif has_warning:
            return ComplianceStatus.NEEDS_REVIEW
        else:
            return ComplianceStatus.PASS


def evaluate_compliance(
    extraction: ProductLabelExtraction,
    evidence: list[Evidence] | None = None,
    rules: list[ComplianceRule] | None = None,
    context: ProductContext | None = None,
) -> ComplianceResult:
    """Convenience function to evaluate extraction against rules using the ComplianceEngine."""
    if rules is None:
        from backend.compliance.rules import get_v1_rules
        rules = get_v1_rules()
        
    engine = ComplianceEngine(rules=rules)
    return engine.evaluate(extraction, evidence=evidence, context=context)
