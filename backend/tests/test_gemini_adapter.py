"""
Offline tests for GeminiExtractionAdapter and extract_product_label.

All tests use unittest.mock — zero live API calls, zero GEMINI_API_KEY required.
The mock fixture at backend/tests/fixtures/sample_extraction.json represents a
realistic Gemini JSON response for a domestic biscuit product label.
"""

import json
import pathlib
import unittest
from unittest.mock import MagicMock, patch

import google.genai.types as types
from google.genai.errors import APIError

from backend.extraction.gemini import (
    GeminiExtractionAdapter,
    SYSTEM_INSTRUCTION,
    extract_product_label,
    ExtractionError,
    MissingAPIKeyError,
    InvalidImageError,
    GeminiRequestError,
    MalformedResponseError,
    SchemaValidationError,
)
from backend.schemas.extraction import ProductLabelExtraction
from backend.schemas.context import ProductContext

# ---------------------------------------------------------------------------
# Fixture helpers
# ---------------------------------------------------------------------------

_FIXTURES_DIR = pathlib.Path(__file__).parent / "fixtures"


def _load_fixture(name: str) -> str:
    """Return the raw JSON string of a named fixture file."""
    return (_FIXTURES_DIR / name).read_text(encoding="utf-8")


def _make_response(text: str) -> MagicMock:
    """Return a mock that looks like a GenerateContentResponse."""
    resp = MagicMock()
    resp.text = text
    return resp


# ---------------------------------------------------------------------------
# Test suite
# ---------------------------------------------------------------------------


class TestGeminiAdapterOffline(unittest.TestCase):
    """Offline unit tests for GeminiExtractionAdapter. No API calls are made."""

    def setUp(self) -> None:
        self.mock_client = MagicMock()
        self.adapter = GeminiExtractionAdapter(
            client=self.mock_client,
            model="gemini-2.5-flash",
        )
        self.sample_json = _load_fixture("sample_extraction.json")
        self.mock_client.models.generate_content.return_value = _make_response(
            self.sample_json
        )

    # ------------------------------------------------------------------
    # 1. Prompt Contract Tests
    # ------------------------------------------------------------------

    def test_prompt_contains_mandatory_constraints(self) -> None:
        """Verify the system instructions contain all mandatory safety constraints."""
        required_clauses = [
            "OBSERVE and TRANSCRIBE exactly",
            "Report ONLY what you can read directly",
            "Do NOT make any compliance judgements",
            "Do NOT infer whether the product is imported or domestic",
            "Do NOT decide the package type",
            "Transcribe text VERBATIM",
            "set it to null",
            "empty list",
            "Do NOT hallucinate",
        ]
        for clause in required_clauses:
            self.assertIn(
                clause,
                SYSTEM_INSTRUCTION,
                f"Instruction missing key safety clause: '{clause}'",
            )

    # ------------------------------------------------------------------
    # 2. Valid Response Tests
    # ------------------------------------------------------------------

    def test_valid_response_parses_to_extraction(self) -> None:
        """A well-formed Gemini response produces a valid ProductLabelExtraction."""
        result = self.adapter.extract(
            images=[(b"\xff\xd8\xff", "image/jpeg")],
            image_ids=["front.jpg"],
        )
        self.assertIsInstance(result, ProductLabelExtraction)
        self.assertEqual(result.product_name, "Digestive Biscuits")
        self.assertEqual(result.net_quantity, "200 g")
        self.assertEqual(result.mrp, "Rs. 45.00 (Incl. of all taxes)")
        self.assertEqual(len(result.dates), 2)
        self.assertEqual(result.dates[0].label, "MFG")
        self.assertEqual(result.dates[0].value, "06/2025")

    def test_image_ids_are_injected_into_scanned_images(self) -> None:
        """After parsing, scanned_images must equal the caller-supplied image_ids."""
        image_ids = ["label_front.jpg", "label_back.jpg"]
        result = self.adapter.extract(
            images=[
                (b"\xff\xd8\xff", "image/jpeg"),
                (b"\xff\xd8\xff", "image/jpeg"),
            ],
            image_ids=image_ids,
        )
        self.assertEqual(result.scanned_images, image_ids)

    # ------------------------------------------------------------------
    # 3. Missing Fields Tests
    # ------------------------------------------------------------------

    def test_missing_fields_default_to_none_or_empty(self) -> None:
        """Verify missing observations become None or empty lists in Pydantic."""
        minimal_json = json.dumps({
            "product_name": "Test Bread",
            "dates": [],
            "ingredients": [],
        })
        self.mock_client.models.generate_content.return_value = _make_response(
            minimal_json
        )
        result = self.adapter.extract(
            images=[(b"\xff\xd8\xff", "image/jpeg")],
            image_ids=["img.jpg"],
        )
        self.assertEqual(result.product_name, "Test Bread")
        self.assertIsNone(result.mrp)
        self.assertIsNone(result.manufacturer)
        self.assertEqual(result.dates, [])
        self.assertEqual(result.ingredients, [])

    # ------------------------------------------------------------------
    # 4. Malformed Response Tests
    # ------------------------------------------------------------------

    def test_empty_response_raises_malformed_response_error(self) -> None:
        """An empty text response from Gemini raises MalformedResponseError."""
        self.mock_client.models.generate_content.return_value = _make_response("")
        with self.assertRaises(MalformedResponseError):
            self.adapter.extract(
                images=[(b"\xff\xd8\xff", "image/jpeg")],
                image_ids=["img.jpg"],
            )

    def test_invalid_json_raises_malformed_response_error(self) -> None:
        """Non-JSON response text from Gemini raises MalformedResponseError."""
        self.mock_client.models.generate_content.return_value = _make_response(
            "Plain text explanation instead of json"
        )
        with self.assertRaises(MalformedResponseError):
            self.adapter.extract(
                images=[(b"\xff\xd8\xff", "image/jpeg")],
                image_ids=["img.jpg"],
            )

    # ------------------------------------------------------------------
    # 5. Schema validation / ValidationError Tests
    # ------------------------------------------------------------------

    def test_schema_violation_raises_validation_error(self) -> None:
        """If Gemini returns a JSON key not on the schema, SchemaValidationError is raised."""
        polluted_json = json.dumps({
            "product_name": "Biscuits",
            "compliant": True,  # extra key forbidden by extra="forbid"
        })
        self.mock_client.models.generate_content.return_value = _make_response(
            polluted_json
        )
        with self.assertRaises(SchemaValidationError):
            self.adapter.extract(
                images=[(b"\xff\xd8\xff", "image/jpeg")],
                image_ids=["img.jpg"],
            )

    # ------------------------------------------------------------------
    # 6. Compliance Separation Tests
    # ------------------------------------------------------------------

    def test_compliance_fields_absent_from_extraction_schema(self) -> None:
        """ProductLabelExtraction must contain no compliance-outcome terminology."""
        compliance_keywords = {"compliant", "passed", "failed", "violation", "verdict", "result"}
        schema_fields = set(ProductLabelExtraction.model_fields.keys())
        overlap = schema_fields & compliance_keywords
        self.assertEqual(overlap, set(), f"Compliance keywords found in schema: {overlap}")

    # ------------------------------------------------------------------
    # 7. Context Separation Tests
    # ------------------------------------------------------------------

    def test_context_fields_absent_from_extraction_schema(self) -> None:
        """is_imported and package_type must NOT appear on ProductLabelExtraction."""
        schema_fields = set(ProductLabelExtraction.model_fields.keys())
        self.assertNotIn("is_imported", schema_fields)
        self.assertNotIn("package_type", schema_fields)

    def test_extraction_does_not_mutate_context(self) -> None:
        """Verifies context is not instantiated or mutated by the adapter."""
        context = ProductContext()
        self.assertEqual(context.is_imported, None)
        # Verify extraction call does not alter context state
        self.adapter.extract(
            images=[(b"\xff\xd8\xff", "image/jpeg")],
            image_ids=["img.jpg"],
        )
        self.assertEqual(context.is_imported, None)

    # ------------------------------------------------------------------
    # 8. API Failure & Retry Tests
    # ------------------------------------------------------------------

    @patch("backend.extraction.gemini.time.sleep")
    def test_gemini_api_error_raises_controlled_error(self, mock_sleep: MagicMock) -> None:
        """Wraps google.genai.errors.APIError in GeminiRequestError after exhausting 2 attempts."""
        self.mock_client.models.generate_content.side_effect = APIError(
            code=429, response_json={"error": "Quota exceeded"}
        )
        with self.assertRaises(GeminiRequestError):
            self.adapter.extract(
                images=[(b"\xff\xd8\xff", "image/jpeg")],
                image_ids=["img.jpg"],
            )
        self.assertEqual(self.mock_client.models.generate_content.call_count, 2)
        mock_sleep.assert_called_once()

    @patch("backend.extraction.gemini.time.sleep")
    def test_transient_error_succeeds_on_second_attempt(self, mock_sleep: MagicMock) -> None:
        """Transient 429 retries once and successfully returns extraction on second attempt."""
        self.mock_client.models.generate_content.side_effect = [
            APIError(code=429, response_json={"error": "Rate limit"}),
            _make_response(self.sample_json),
        ]
        result = self.adapter.extract(
            images=[(b"\xff\xd8\xff", "image/jpeg")],
            image_ids=["img.jpg"],
        )
        self.assertIsInstance(result, ProductLabelExtraction)
        self.assertEqual(self.mock_client.models.generate_content.call_count, 2)
        mock_sleep.assert_called_once()

    @patch("backend.extraction.gemini.time.sleep")
    def test_non_transient_error_does_not_retry(self, mock_sleep: MagicMock) -> None:
        """Permanent error (e.g. 400 Bad Request) fails immediately on attempt 1 without retry."""
        self.mock_client.models.generate_content.side_effect = APIError(
            code=400, response_json={"error": "Invalid request parameter"}
        )
        with self.assertRaises(GeminiRequestError):
            self.adapter.extract(
                images=[(b"\xff\xd8\xff", "image/jpeg")],
                image_ids=["img.jpg"],
            )
        self.assertEqual(self.mock_client.models.generate_content.call_count, 1)
        mock_sleep.assert_not_called()

    # ------------------------------------------------------------------
    # 9. Input Validation Tests
    # ------------------------------------------------------------------

    def test_empty_images_list_raises_invalid_image_error(self) -> None:
        """An empty images list raises InvalidImageError."""
        with self.assertRaises(InvalidImageError):
            self.adapter.extract(images=[], image_ids=[])

    def test_mismatched_image_ids_raises_invalid_image_error(self) -> None:
        """Mismatched images and image_ids list size raises InvalidImageError."""
        with self.assertRaises(InvalidImageError):
            self.adapter.extract(
                images=[(b"bytes", "image/jpeg")], image_ids=[]
            )

    # ------------------------------------------------------------------
    # 10. Helper Function / Environment Tests
    # ------------------------------------------------------------------

    @patch("backend.extraction.gemini.settings")
    @patch("backend.extraction.gemini.genai.Client")
    def test_helper_uses_settings_and_client_correctly(
        self, mock_genai_client_class: MagicMock, mock_settings: MagicMock
    ) -> None:
        """extract_product_label instantiates Client and retrieves variables from settings."""
        mock_settings.gemini_api_key = "test_key_xyz"
        mock_settings.gemini_model = "test_model_flash"

        mock_client_instance = MagicMock()
        mock_genai_client_class.return_value = mock_client_instance
        mock_client_instance.models.generate_content.return_value = _make_response(
            self.sample_json
        )

        result = extract_product_label(
            images=[(b"\xff\xd8\xff", "image/jpeg")],
            image_ids=["helper_test.jpg"],
        )

        # Asserts
        self.assertIsInstance(result, ProductLabelExtraction)
        mock_genai_client_class.assert_called_once_with(api_key="test_key_xyz")
        mock_client_instance.models.generate_content.assert_called_once()
        self.assertEqual(result.product_name, "Digestive Biscuits")

    @patch("backend.extraction.gemini.settings")
    def test_helper_raises_missing_api_key_when_empty(
        self, mock_settings: MagicMock
    ) -> None:
        """extract_product_label raises MissingAPIKeyError if key is empty in settings."""
        mock_settings.gemini_api_key = ""
        with self.assertRaises(MissingAPIKeyError):
            extract_product_label(images=[(b"bytes", "image/jpeg")])


if __name__ == "__main__":
    unittest.main()
