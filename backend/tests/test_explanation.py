import unittest
from unittest.mock import MagicMock, patch
from google.genai.errors import APIError

from backend.schemas.compliance import (
    ComplianceFinding,
    ComplianceResult,
    ComplianceStatus,
    FindingSeverity,
)
from backend.schemas.context import ProductContext, PackageType
from backend.schemas.extraction import ProductLabelExtraction
from backend.services.explanation import (
    generate_explanation,
    generate_fallback_explanation,
)


class TestExplanationService(unittest.TestCase):
    def setUp(self):
        self.extraction = ProductLabelExtraction(
            product_name="Digestive Biscuits",
            net_quantity="200 g",
            mrp="Rs. 50.00",
        )
        self.context = ProductContext(package_type=PackageType.RETAIL, is_imported=False)

    @patch("backend.services.explanation.genai.Client")
    @patch("backend.services.explanation.settings")
    def test_successful_explanation_generation(self, mock_settings, mock_client_cls):
        mock_settings.gemini_api_key = "mock-key"
        mock_settings.gemini_model = "gemini-3.6-flash"

        mock_response = MagicMock()
        mock_response.text = "This product complies with all Legal Metrology standards."
        mock_client = MagicMock()
        mock_client.models.generate_content.return_value = mock_response
        mock_client_cls.return_value = mock_client

        result = ComplianceResult(
            status=ComplianceStatus.PASS,
            findings=[
                ComplianceFinding(
                    rule_id="LMPC-001",
                    severity=FindingSeverity.INFO,
                    message="MRP declared",
                )
            ],
            evidence=[],
        )

        explanation = generate_explanation(self.extraction, result, self.context)
        self.assertEqual(explanation, "This product complies with all Legal Metrology standards.")
        mock_client.models.generate_content.assert_called_once()

    @patch("backend.services.explanation.genai.Client")
    @patch("backend.services.explanation.settings")
    def test_explanation_fallback_on_api_error(self, mock_settings, mock_client_cls):
        mock_settings.gemini_api_key = "mock-key"
        mock_settings.gemini_model = "gemini-3.6-flash"

        mock_client = MagicMock()
        mock_client.models.generate_content.side_effect = APIError(500, "Upstream quota/network error")
        mock_client_cls.return_value = mock_client

        result = ComplianceResult(
            status=ComplianceStatus.FAIL,
            findings=[
                ComplianceFinding(
                    rule_id="LMPC-001",
                    severity=FindingSeverity.ERROR,
                    message="MRP missing",
                ),
                ComplianceFinding(
                    rule_id="LMPC-008",
                    severity=FindingSeverity.ERROR,
                    message="USP missing",
                ),
            ],
            evidence=[],
        )

        explanation = generate_explanation(self.extraction, result, self.context)
        # Should gracefully return deterministic fallback mentioning missing rules
        self.assertIn("LMPC-001, LMPC-008", explanation)
        self.assertIn("non-compliant", explanation)

    @patch("backend.services.explanation.settings")
    def test_explanation_fallback_when_api_key_empty(self, mock_settings):
        mock_settings.gemini_api_key = ""

        result = ComplianceResult(
            status=ComplianceStatus.PASS,
            findings=[],
            evidence=[],
        )

        explanation = generate_explanation(self.extraction, result, self.context)
        self.assertEqual(
            explanation,
            "All mandatory Legal Metrology (Packaged Commodities) declarations under Rule 6 were successfully observed and verified on the package label.",
        )

    def test_ai_cannot_alter_deterministic_status(self):
        result = ComplianceResult(
            status=ComplianceStatus.FAIL,
            findings=[
                ComplianceFinding(
                    rule_id="LMPC-002",
                    severity=FindingSeverity.ERROR,
                    message="Net quantity missing",
                )
            ],
            evidence=[],
        )

        original_status = result.status
        original_findings = list(result.findings)

        # Generate fallback explanation
        explanation = generate_fallback_explanation(result)

        # Confirm result object properties are strictly immutable/unchanged
        self.assertEqual(result.status, original_status)
        self.assertEqual(result.findings, original_findings)
        self.assertIsInstance(explanation, str)

    def test_fallback_messages_for_all_verdict_types(self):
        pass_res = ComplianceResult(status=ComplianceStatus.PASS, findings=[], evidence=[])
        fail_res = ComplianceResult(
            status=ComplianceStatus.FAIL,
            findings=[ComplianceFinding(rule_id="LMPC-005", severity=FindingSeverity.ERROR, message="Incomplete consumer care")],
            evidence=[],
        )
        review_res = ComplianceResult(
            status=ComplianceStatus.NEEDS_REVIEW,
            findings=[ComplianceFinding(rule_id="LMPC-006", severity=FindingSeverity.WARNING, message="Origin review needed")],
            evidence=[],
        )

        self.assertIn("verified", generate_fallback_explanation(pass_res))
        self.assertIn("LMPC-005", generate_fallback_explanation(fail_res))
        self.assertIn("LMPC-006", generate_fallback_explanation(review_res))


if __name__ == "__main__":
    unittest.main()
