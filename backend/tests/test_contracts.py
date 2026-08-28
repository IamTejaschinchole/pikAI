import unittest

from pydantic import ValidationError

from backend.schemas.compliance import (
    ComplianceFinding,
    ComplianceResult,
    ComplianceStatus,
    FindingSeverity,
)
from backend.schemas.evidence import Evidence, SourceRegionReference
from backend.schemas.extraction import (
    ContactObservation,
    DateObservation,
    ProductLabelExtraction,
)


class ExtractionSchemaTests(unittest.TestCase):
    def test_extraction_accepts_observable_label_information(self) -> None:
        extraction = ProductLabelExtraction(
            product_name="Example Product",
            product_identity="Packaged snack",
            manufacturer=ContactObservation(name="Example Foods"),
            net_quantity="100 g",
            mrp="Rs. 50",
            dates=[DateObservation(label="packed_on", value="2026-01")],
            country_of_origin="India",
            ingredients=["ingredient one", "ingredient two"],
            other_observations=["green dot symbol visible"],
        )

        self.assertEqual(extraction.product_name, "Example Product")
        self.assertEqual(extraction.ingredients, ["ingredient one", "ingredient two"])

    def test_extraction_rejects_unowned_fields(self) -> None:
        with self.assertRaises(ValidationError):
            ProductLabelExtraction.model_validate(
                {"product_name": "Example", "unowned_model_field": "do_not_expose"}
            )


class EvidenceSchemaTests(unittest.TestCase):
    def test_evidence_accepts_optional_source_and_confidence(self) -> None:
        evidence = Evidence(
            id="ev-1",
            fact="net_quantity",
            observed_value="100 g",
            source=SourceRegionReference(image_id="image-1", region_id="region-1"),
            confidence=0.91,
        )

        self.assertEqual(evidence.fact, "net_quantity")
        self.assertEqual(evidence.confidence, 0.91)

    def test_evidence_rejects_confidence_outside_range(self) -> None:
        with self.assertRaises(ValidationError):
            Evidence(id="ev-1", fact="mrp", confidence=1.5)


class ComplianceSchemaTests(unittest.TestCase):
    def test_compliance_result_accepts_findings_and_evidence_references(self) -> None:
        result = ComplianceResult(
            status=ComplianceStatus.NOT_EVALUATED,
            findings=[
                ComplianceFinding(
                    rule_id="rule-placeholder",
                    message="Evaluation has not been run.",
                    severity=FindingSeverity.INFO,
                    evidence_ids=["ev-1"],
                )
            ],
            evidence=[Evidence(id="ev-1", fact="product_name", observed_value="Example")],
        )

        self.assertEqual(result.status, ComplianceStatus.NOT_EVALUATED)
        self.assertEqual(result.findings[0].evidence_ids, ["ev-1"])

    def test_compliance_result_rejects_unknown_status(self) -> None:
        with self.assertRaises(ValidationError):
            ComplianceResult.model_validate({"status": "unknown"})


if __name__ == "__main__":
    unittest.main()
