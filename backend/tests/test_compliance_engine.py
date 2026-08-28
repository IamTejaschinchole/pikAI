import unittest

from backend.compliance.engine import ComplianceEngine, evaluate_compliance
from backend.compliance.rule import ComplianceRule
from backend.schemas.compliance import (
    ComplianceFinding,
    ComplianceStatus,
    FindingSeverity,
)
from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext


class MockFieldPresenceRule(ComplianceRule):
    """A deterministic test rule checking for a specified field presence for engine validation."""

    def __init__(self, rule_id: str, field_name: str) -> None:
        self._rule_id = rule_id
        self.field_name = field_name

    @property
    def rule_id(self) -> str:
        return self._rule_id

    @property
    def description(self) -> str:
        return f"Checks if {self.field_name} is present in extraction."

    def evaluate(
        self,
        extraction: ProductLabelExtraction,
        evidence: list[Evidence] | None = None,
        context: ProductContext | None = None,
    ) -> list[ComplianceFinding]:
        val = getattr(extraction, self.field_name, None)
        evidence_ids = []
        if evidence:
            for ev in evidence:
                if ev.fact == self.field_name:
                    evidence_ids.append(ev.id)

        if not val:
            return [
                ComplianceFinding(
                    rule_id=self.rule_id,
                    message=f"Field '{self.field_name}' is missing.",
                    severity=FindingSeverity.ERROR,
                    evidence_ids=evidence_ids,
                )
            ]
        return []


class ComplianceEngineTests(unittest.TestCase):
    def test_engine_with_no_rules_returns_not_evaluated(self) -> None:
        extraction = ProductLabelExtraction(product_name="Test Product")
        result = evaluate_compliance(extraction, rules=[])

        self.assertEqual(result.status, ComplianceStatus.NOT_EVALUATED)
        self.assertEqual(len(result.findings), 0)
        self.assertEqual(len(result.evidence), 0)

    def test_engine_executes_rules_and_determines_pass_status(self) -> None:
        rule = MockFieldPresenceRule(rule_id="RULE-001", field_name="product_name")
        engine = ComplianceEngine(rules=[rule])
        extraction = ProductLabelExtraction(product_name="Test Product")

        result = engine.evaluate(extraction)

        self.assertEqual(result.status, ComplianceStatus.PASS)
        self.assertEqual(len(result.findings), 0)

    def test_engine_executes_rules_and_determines_fail_status(self) -> None:
        rule = MockFieldPresenceRule(rule_id="RULE-001", field_name="product_name")
        engine = ComplianceEngine(rules=[rule])
        extraction = ProductLabelExtraction(product_name=None)

        result = engine.evaluate(extraction)

        self.assertEqual(result.status, ComplianceStatus.FAIL)
        self.assertEqual(len(result.findings), 1)
        self.assertEqual(result.findings[0].rule_id, "RULE-001")
        self.assertEqual(result.findings[0].severity, FindingSeverity.ERROR)

    def test_engine_links_evidence_references(self) -> None:
        rule = MockFieldPresenceRule(rule_id="RULE-001", field_name="net_quantity")
        engine = ComplianceEngine(rules=[rule])
        extraction = ProductLabelExtraction(net_quantity=None)
        evidence = [Evidence(id="ev-101", fact="net_quantity", observed_value=None)]

        result = engine.evaluate(extraction, evidence=evidence)

        self.assertEqual(result.status, ComplianceStatus.FAIL)
        self.assertEqual(len(result.findings), 1)
        self.assertEqual(result.findings[0].evidence_ids, ["ev-101"])
        self.assertEqual(result.evidence, evidence)


if __name__ == "__main__":
    unittest.main()
