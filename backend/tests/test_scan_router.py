"""
Offline integration tests for the /api/scan router.
All tests use TestClient and mock the Gemini extraction adapter to prevent live I/O.
"""

import io
import json
import pathlib
import unittest
from unittest.mock import patch, MagicMock

from fastapi.testclient import TestClient

from backend.main import app
from backend.extraction.gemini import (
    GeminiRequestError,
    MalformedResponseError,
    SchemaValidationError,
    MissingAPIKeyError,
)
from backend.schemas.extraction import ProductLabelExtraction, ContactObservation
from backend.schemas.compliance import ComplianceStatus, FindingSeverity
from backend.schemas.context import PackageType

# ---------------------------------------------------------------------------
# Fixture loader
# ---------------------------------------------------------------------------

_FIXTURES_DIR = pathlib.Path(__file__).parent / "fixtures"


def _load_fixture(name: str) -> str:
    return (_FIXTURES_DIR / name).read_text(encoding="utf-8")


# ---------------------------------------------------------------------------
# Tests
# ---------------------------------------------------------------------------


class TestScanRouterOffline(unittest.TestCase):
    """Tests the /api/scan API endpoint with mocked Gemini extraction."""

    def setUp(self) -> None:
        self.client = TestClient(app)
        self.sample_json = _load_fixture("sample_extraction.json")
        self.extraction_mock = ProductLabelExtraction.model_validate_json(
            self.sample_json
        )

    def _mock_extract_side_effect(self, images, image_ids=None):
        return self.extraction_mock.model_copy(
            update={"scanned_images": image_ids or []}
        )

    # ------------------------------------------------------------------
    # 1. Successful scan
    # ------------------------------------------------------------------

    @patch("backend.routers.scan.extract_product_label")
    def test_successful_scan_single_image(self, mock_extract: MagicMock) -> None:
        """Uploading a single image returns a unified ScanResponse with correct schema."""
        # Ensure extraction has complete consumer care details to get a PASS status
        self.extraction_mock.consumer_care.name = "Customer Care Executive"
        self.extraction_mock.consumer_care.address = "Plot 12, Industrial Area, Pune"
        
        mock_extract.side_effect = self._mock_extract_side_effect

        # Create mock file in memory
        file_payload = {"files": ("digestive.jpg", b"\xff\xd8mockjpegdata", "image/jpeg")}
        form_data = {
            "package_type": "retail",
            "is_imported": "false",
        }

        response = self.client.post("/api/scan", files=file_payload, data=form_data)

        self.assertEqual(response.status_code, 200)
        data = response.json()

        # Check response structure
        self.assertIn("extraction", data)
        self.assertIn("result", data)
        self.assertEqual(data["extraction"]["product_name"], "Digestive Biscuits")
        self.assertEqual(data["extraction"]["scanned_images"], ["digestive.jpg"])

        # Check that rules were executed and return structured result status
        self.assertEqual(data["result"]["status"], "pass")

        # Verify extract helper was called with raw bytes and filename
        mock_extract.assert_called_once_with(
            [(b"\xff\xd8mockjpegdata", "image/jpeg")],
            ["digestive.jpg"],
        )


    # ------------------------------------------------------------------
    # 2. Multiple images
    # ------------------------------------------------------------------

    @patch("backend.routers.scan.extract_product_label")
    def test_multiple_images_preserves_all_ids(self, mock_extract: MagicMock) -> None:
        """Uploading multiple images passes all files and preserves all scanned_images IDs."""
        mock_extract.side_effect = self._mock_extract_side_effect

        files = [
            ("files", ("front.png", b"\x89PNGmockdata", "image/png")),
            ("files", ("back.jpg", b"\xff\xd8mockdata", "image/jpeg")),
        ]
        response = self.client.post("/api/scan", files=files)

        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["extraction"]["scanned_images"], ["front.png", "back.jpg"])

        mock_extract.assert_called_once_with(
            [
                (b"\x89PNGmockdata", "image/png"),
                (b"\xff\xd8mockdata", "image/jpeg"),
            ],
            ["front.png", "back.jpg"],
        )

    # ------------------------------------------------------------------
    # 3. Extraction failures (controlled exceptions)
    # ------------------------------------------------------------------

    @patch("backend.routers.scan.extract_product_label")
    def test_missing_api_key_returns_500(self, mock_extract: MagicMock) -> None:
        mock_extract.side_effect = MissingAPIKeyError("API Key missing")
        files = {"files": ("test.jpg", b"\xff\xd8data", "image/jpeg")}
        response = self.client.post("/api/scan", files=files)

        self.assertEqual(response.status_code, 500)
        self.assertEqual(response.json()["code"], "MISSING_GEMINI_API_KEY")

    @patch("backend.routers.scan.extract_product_label")
    def test_api_failure_returns_502(self, mock_extract: MagicMock) -> None:
        mock_extract.side_effect = GeminiRequestError("Request failed")
        files = {"files": ("test.jpg", b"\xff\xd8data", "image/jpeg")}
        response = self.client.post("/api/scan", files=files)

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()["code"], "GEMINI_REQUEST_FAILURE")

    @patch("backend.routers.scan.extract_product_label")
    def test_malformed_response_returns_502(self, mock_extract: MagicMock) -> None:
        mock_extract.side_effect = MalformedResponseError("Malformed JSON")
        files = {"files": ("test.jpg", b"\xff\xd8data", "image/jpeg")}
        response = self.client.post("/api/scan", files=files)

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()["code"], "MALFORMED_GEMINI_RESPONSE")

    @patch("backend.routers.scan.extract_product_label")
    def test_schema_validation_failure_returns_502(self, mock_extract: MagicMock) -> None:
        mock_extract.side_effect = SchemaValidationError("Schema mismatch")
        files = {"files": ("test.jpg", b"\xff\xd8data", "image/jpeg")}
        response = self.client.post("/api/scan", files=files)

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()["code"], "EXTRACTION_SCHEMA_VALIDATION_FAILURE")

    # ------------------------------------------------------------------
    # 4. Invalid file validation
    # ------------------------------------------------------------------

    def test_invalid_mime_type_rejected_400(self) -> None:
        """Uploading unsupported MIME types (like text/plain) is rejected with HTTP 400."""
        files = {"files": ("notes.txt", b"plain text content", "text/plain")}
        response = self.client.post("/api/scan", files=files)

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "UNSUPPORTED_IMAGE_TYPE")

    def test_empty_image_payload_rejected_400(self) -> None:
        """Uploading an empty file payload is rejected with HTTP 400."""
        files = {"files": ("empty.jpg", b"", "image/jpeg")}
        response = self.client.post("/api/scan", files=files)

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "INVALID_IMAGE")

    # ------------------------------------------------------------------
    # 5. Context separation
    # ------------------------------------------------------------------

    @patch("backend.routers.scan.extract_product_label")
    def test_importer_presence_does_not_mutate_context(self, mock_extract: MagicMock) -> None:
        """Verifies that an extracted importer field does not override is_imported=None context."""
        # Setup extraction with importer present
        importer_extraction = ProductLabelExtraction(
            product_name="Biscuits",
            importer=ContactObservation(name="Importer Inc", address="Importer Rd"),
        )
        mock_extract.side_effect = lambda images, image_ids=None: importer_extraction.model_copy(
            update={"scanned_images": image_ids or []}
        )

        # Call with no context parameters (defaults to unknown/None)
        files = {"files": ("front.jpg", b"\xff\xd8data", "image/jpeg")}
        response = self.client.post("/api/scan", files=files)

        self.assertEqual(response.status_code, 200)
        data = response.json()

        # Rule findings should contain warning (NEEDS_REVIEW) for Country of Origin
        # instead of PASS (since is_imported remains unknown, requiring review
        # despite importer details being extracted).
        findings = data["result"]["findings"]
        origin_findings = [f for f in findings if f["rule_id"] == "LMPC-006"]
        self.assertEqual(len(origin_findings), 1)
        self.assertEqual(origin_findings[0]["severity"], FindingSeverity.WARNING)

    # ------------------------------------------------------------------
    # 6. Compliance Integration & Unknown Context
    # ------------------------------------------------------------------

    @patch("backend.routers.scan.extract_product_label")
    def test_unknown_context_produces_needs_review(self, mock_extract: MagicMock) -> None:
        """With unknown context, missing required fields return WARNING (Needs Review) instead of ERROR (Fail)."""
        # Return an extraction missing Net Quantity and MRP
        incomplete_extraction = ProductLabelExtraction(
            product_name="Biscuits",
            net_quantity=None,
            mrp=None,
        )
        mock_extract.side_effect = lambda images, image_ids=None: incomplete_extraction.model_copy(
            update={"scanned_images": image_ids or []}
        )

        files = {"files": ("front.jpg", b"\xff\xd8data", "image/jpeg")}
        # package_type defaults to UNKNOWN
        response = self.client.post("/api/scan", files=files)

        self.assertEqual(response.status_code, 200)
        data = response.json()

        self.assertEqual(data["result"]["status"], ComplianceStatus.NEEDS_REVIEW)
        findings = data["result"]["findings"]
        
        # Verify warnings are raised instead of errors
        mrp_findings = [f for f in findings if f["rule_id"] == "LMPC-001"]
        net_qty_findings = [f for f in findings if f["rule_id"] == "LMPC-002"]

        self.assertEqual(len(mrp_findings), 1)
        self.assertEqual(mrp_findings[0]["severity"], FindingSeverity.WARNING)

        self.assertEqual(len(net_qty_findings), 1)
        self.assertEqual(net_qty_findings[0]["severity"], FindingSeverity.WARNING)


if __name__ == "__main__":
    unittest.main()
