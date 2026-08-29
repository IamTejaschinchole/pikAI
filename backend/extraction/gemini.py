"""
Gemini Extraction Adapter.

Converts one or more product label images into a validated
ProductLabelExtraction by calling the Gemini multimodal API.

Design constraints (strictly enforced):
- Reports ONLY observable facts from the image. No inference, no compliance
  judgements, no hallucinations.
- Does NOT set or imply `is_imported` or `package_type` — those live in
  ProductContext and are the exclusive responsibility of the caller.
- Returns ProductLabelExtraction only. Evidence generation is Stage 4B.
- All errors are wrapped in controlled extraction exceptions.
"""

import json
import logging
import random
import time
from typing import Any
import google.genai as genai
import google.genai.types as types
from google.genai.errors import APIError
from pydantic import ValidationError as PydanticValidationError

from backend.schemas.extraction import ProductLabelExtraction
from backend.core.config import settings

logger = logging.getLogger("backend.extraction.gemini")

# ---------------------------------------------------------------------------
# Controlled Errors
# ---------------------------------------------------------------------------


class ExtractionError(Exception):
    """Base exception for all extraction adapter errors."""

    pass


class MissingAPIKeyError(ExtractionError):
    """Raised when the Gemini API key is missing or empty."""

    pass


class InvalidImageError(ExtractionError):
    """Raised when image inputs are invalid or empty."""

    pass


class GeminiRequestError(ExtractionError):
    """Raised when the Gemini API request fails."""

    pass


class MalformedResponseError(ExtractionError):
    """Raised when the Gemini response is empty or not valid JSON."""

    pass


class SchemaValidationError(ExtractionError):
    """Raised when the Gemini JSON response violates the Pydantic schema."""

    pass


class UnsupportedStructureError(ExtractionError):
    """Raised when the response has an unsupported structure."""

    pass


def _is_transient_error(e: Exception) -> bool:
    """Identify transient errors (HTTP 429, 503, connection/timeout) eligible for retry."""
    if isinstance(e, APIError):
        code = getattr(e, "code", None)
        if code in (429, 503, 502, 504):
            return True
        err_str = str(e).lower()
        if any(keyword in err_str for keyword in ("429", "503", "resource_exhausted", "unavailable", "quota", "rate limit")):
            return True
        return False

    if isinstance(e, (ConnectionError, TimeoutError, OSError)):
        return True

    err_str = str(e).lower()
    if any(keyword in err_str for keyword in ("timeout", "connection", "reset", "temporarily unavailable")):
        return True

    return False


# ---------------------------------------------------------------------------
# Prompt constants
# ---------------------------------------------------------------------------

SYSTEM_INSTRUCTION: str = """
You are a label-reading assistant for packaged consumer goods sold in India.
Your sole task is to OBSERVE and TRANSCRIBE exactly what is printed or clearly
visible on the product label images provided.

STRICT RULES:
1. Report ONLY what you can read directly from the image. Do NOT infer, guess,
   or extrapolate any value not explicitly visible on the label.
2. Do NOT make any compliance judgements (pass/fail/violation/compliant/etc.).
3. Do NOT infer whether the product is imported or domestic — leave those
   fields entirely to the caller.
4. Do NOT decide the package type (retail/wholesale/industrial).
5. Transcribe text VERBATIM. Preserve currency symbols, units, and formatting
   exactly as printed (e.g., "Rs. 120.00 (Incl. of all taxes)", "500 g").
6. If a field is not visible or not present on the label, set it to null (or
   an empty list for list fields). Never fabricate a plausible value.
7. For `dates`, record every date label and value pair you observe
   (e.g., {"label": "MFG", "value": "08/2024"}). Common labels include:
   MFG, Mfg Date, Best Before, BBE, Expiry, Use By, Packed On.
8. For `other_observations`, note any symbols or marks visible but not covered
   by other fields (e.g., "Green dot symbol visible", "FSSAI logo present",
   "Barcode present", "Recycling symbol visible").
9. Do NOT hallucinate. Uncertainty means null, not a guess.
""".strip()

_USER_PROMPT: str = (
    "Please extract all observable information from the following product label "
    "image(s) and return a JSON object matching the required schema exactly."
)


def _gemini_response_json_schema() -> dict[str, Any]:
    """Return a Gemini-compatible JSON schema for ProductLabelExtraction.

    Pydantic's model_json_schema() includes additionalProperties=false for
    extra='forbid' models, but Gemini 3.7 Flash rejects those keys.
    """
    schema = ProductLabelExtraction.model_json_schema()

    def _strip_additional_properties(obj: Any) -> Any:
        if isinstance(obj, dict):
            return {
                key: _strip_additional_properties(value)
                for key, value in obj.items()
                if key not in ("additionalProperties", "additional_properties")
            }
        if isinstance(obj, list):
            return [_strip_additional_properties(item) for item in obj]
        return obj

    return _strip_additional_properties(schema)


# ---------------------------------------------------------------------------
# Adapter
# ---------------------------------------------------------------------------


class GeminiExtractionAdapter:
    """Calls Gemini to extract observable facts from product label images.

    Args:
        client: An authenticated ``google.genai.Client`` instance.
        model: Gemini model ID to use (e.g. ``"gemini-2.5-flash"``).
    """

    def __init__(self, client: genai.Client, model: str) -> None:
        self._client = client
        self._model = model
        self._config = types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            response_mime_type="application/json",
            response_json_schema=_gemini_response_json_schema(),
        )

    def extract(
        self,
        images: list[tuple[bytes, str]],
        image_ids: list[str],
    ) -> ProductLabelExtraction:
        """Extract observable label data from one or more product images.

        Args:
            images: A list of ``(raw_bytes, mime_type)`` pairs, one per image.
            image_ids: Caller-assigned identifiers for each image.

        Returns:
            A validated ``ProductLabelExtraction``.

        Raises:
            MissingAPIKeyError: If client is not initialized or key is missing.
            InvalidImageError: If images list is empty or malformed.
            GeminiRequestError: If Gemini API call fails after retries.
            MalformedResponseError: If response text is empty or invalid JSON.
            SchemaValidationError: If response violates the Pydantic schema.
            UnsupportedStructureError: If validation fails due to type mismatch.
        """
        # Validate inputs
        if not images:
            raise InvalidImageError("Input image list cannot be empty.")
        if len(images) != len(image_ids):
            raise InvalidImageError("Length of images and image_ids must match.")

        for i, (raw_bytes, mime_type) in enumerate(images):
            if not raw_bytes:
                raise InvalidImageError(f"Image bytes at index {i} are empty.")
            if not mime_type or not isinstance(mime_type, str):
                raise InvalidImageError(f"Invalid MIME type for image at index {i}.")

        image_parts: list[types.Part] = []
        for raw_bytes, mime_type in images:
            try:
                image_parts.append(
                    types.Part(
                        inline_data=types.Blob(mime_type=mime_type, data=raw_bytes)
                    )
                )
            except Exception as e:
                raise InvalidImageError(f"Failed to create image Part: {str(e)}")

        contents: list[types.Part] = image_parts + [
            types.Part(text=_USER_PROMPT)
        ]

        # Upstream request with a 2-attempt transient retry loop
        max_attempts = 2
        response = None
        for attempt in range(max_attempts):
            try:
                response = self._client.models.generate_content(
                    model=self._model,
                    contents=contents,
                    config=self._config,
                )
                break
            except Exception as e:
                is_last_attempt = (attempt == max_attempts - 1)
                if not is_last_attempt and _is_transient_error(e):
                    backoff = 1.0 + random.uniform(0.1, 0.4)
                    logger.warning(
                        "Transient Gemini failure (attempt %d/%d): %s. Retrying in %.2fs...",
                        attempt + 1,
                        max_attempts,
                        type(e).__name__,
                        backoff,
                    )
                    time.sleep(backoff)
                    continue

                if isinstance(e, APIError):
                    err_msg = f"[Gemini API Error] Code: {getattr(e, 'code', 'N/A')}, Message: {getattr(e, 'message', str(e))}"
                    logger.error(err_msg, exc_info=True)
                    print(err_msg, flush=True)
                    raise GeminiRequestError(f"Gemini API request failed: {str(e)}") from e
                else:
                    err_msg = f"[Gemini Unexpected Request Failure] {type(e).__name__}: {str(e)}"
                    logger.error(err_msg, exc_info=True)
                    print(err_msg, flush=True)
                    raise GeminiRequestError(f"Unexpected request failure: {str(e)}") from e

        if not response or not response.text:
            err_msg = "[Gemini Response Error] Gemini returned an empty response or null text."
            logger.error(err_msg)
            print(err_msg, flush=True)
            raise MalformedResponseError("Gemini returned an empty response.")

        # Ensure valid JSON
        try:
            json.loads(response.text)
        except json.JSONDecodeError as e:
            err_msg = f"[Gemini JSON Decode Error] {str(e)}\nRaw Response: {response.text}"
            logger.error(err_msg)
            print(err_msg, flush=True)
            raise MalformedResponseError(f"Response is not valid JSON: {str(e)}") from e

        # Validate with Pydantic schema
        try:
            extraction = ProductLabelExtraction.model_validate_json(response.text)
        except PydanticValidationError as e:
            err_msg = f"[Gemini Schema Validation Error] {str(e)}\nRaw Response: {response.text}"
            logger.error(err_msg)
            print(err_msg, flush=True)
            raise SchemaValidationError(f"Schema validation failed: {str(e)}") from e
        except Exception as e:
            err_msg = f"[Gemini Unsupported Structure Error] {str(e)}\nRaw Response: {response.text}"
            logger.error(err_msg)
            print(err_msg, flush=True)
            raise UnsupportedStructureError(f"Failed to parse extraction structure: {str(e)}") from e

        extraction.scanned_images = list(image_ids)
        return extraction


# ---------------------------------------------------------------------------
# Helper function
# ---------------------------------------------------------------------------


def extract_product_label(
    images: list[tuple[bytes, str]],
    image_ids: list[str] | None = None,
) -> ProductLabelExtraction:
    """Helper function to perform extraction using global settings.

    Args:
        images: A list of ``(raw_bytes, mime_type)`` pairs, one per image.
        image_ids: Optional caller-assigned identifiers. Auto-generated if not provided.

    Returns:
        A validated ``ProductLabelExtraction``.
    """
    api_key = settings.gemini_api_key
    if not api_key:
        raise MissingAPIKeyError("GEMINI_API_KEY environment variable is not configured.")

    if not settings.gemini_model:
        raise ExtractionError("GEMINI_MODEL environment variable is not configured.")

    if image_ids is None:
        image_ids = [f"image_{i}.jpg" for i in range(len(images))]

    client = genai.Client(api_key=api_key)
    adapter = GeminiExtractionAdapter(client=client, model=settings.gemini_model)
    return adapter.extract(images=images, image_ids=image_ids)
