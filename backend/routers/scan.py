"""
FastAPI router for the /api/scan endpoint.
Handles file uploads, input validation, calls the Gemini adapter,
and evaluates label compliance.
"""
from backend.services.evidence import generate_evidence
from backend.services.explanation import generate_explanation
from fastapi import APIRouter, File, UploadFile, Form, status
from fastapi.responses import JSONResponse

from backend.schemas.compliance import ScanResponse
from backend.schemas.context import ProductContext, PackageType
from backend.core.config import settings
from backend.extraction.gemini import (
    extract_product_label,
    MissingAPIKeyError,
    InvalidImageError,
    GeminiRequestError,
    MalformedResponseError,
    SchemaValidationError,
)
from backend.compliance.engine import evaluate_compliance

router = APIRouter(tags=["scan"])


@router.post(
    "/scan",
    response_model=ScanResponse,
    responses={
        400: {"description": "Invalid input, empty payload or unsupported type"},
        500: {"description": "Missing API Key or unexpected internal error"},
        502: {"description": "Upstream Gemini extraction failure"},
    },
)
async def scan_product_label(
    files: list[UploadFile] = File(...),
    package_type: PackageType = Form(PackageType.UNKNOWN),
    is_imported: bool | None = Form(None),
):
    """Scans one or more product label images, extracts structured facts,

    and runs deterministic compliance rules to generate findings.
    """
    # 1. Validate image count
    if not files or len(files) == 0:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "code": "NO_IMAGES_SUPPLIED",
                "message": "At least one image file must be uploaded.",
            },
        )

    if len(files) > settings.max_scan_image_count:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={
                "code": "TOO_MANY_IMAGES",
                "message": f"Maximum allowed image count is {settings.max_scan_image_count}.",
            },
        )

    images_data: list[tuple[bytes, str]] = []
    image_ids: list[str] = []

    # 2. Read and validate each file
    for file in files:
        # Validate MIME type
        if file.content_type not in settings.supported_image_mimetypes:
            return JSONResponse(
                status_code=status.HTTP_400_BAD_REQUEST,
                content={
                    "code": "UNSUPPORTED_IMAGE_TYPE",
                    "message": (
                        f"Unsupported file type '{file.content_type}' for {file.filename}. "
                        f"Supported formats: {', '.join(settings.supported_image_mimetypes)}"
                    ),
                },
            )

        # Read content
        content = await file.read()
        if not content or len(content) == 0:
            return JSONResponse(
                status_code=status.HTTP_400_BAD_REQUEST,
                content={
                    "code": "INVALID_IMAGE",
                    "message": f"Uploaded file {file.filename} is empty.",
                },
            )

        # Size check
        if len(content) > settings.max_scan_image_size_bytes:
            limit_mb = settings.max_scan_image_size_bytes / (1024 * 1024)
            return JSONResponse(
                status_code=status.HTTP_400_BAD_REQUEST,
                content={
                    "code": "IMAGE_TOO_LARGE",
                    "message": f"File {file.filename} exceeds size limit of {limit_mb:.1f} MB.",
                },
            )

        # Simple image header validation
        if file.content_type == "image/jpeg" and not content.startswith(b"\xff\xd8"):
            return JSONResponse(
                status_code=status.HTTP_400_BAD_REQUEST,
                content={
                    "code": "INVALID_IMAGE",
                    "message": f"File {file.filename} is not a valid JPEG image.",
                },
            )
        if file.content_type == "image/png" and not content.startswith(b"\x89PNG"):
            return JSONResponse(
                status_code=status.HTTP_400_BAD_REQUEST,
                content={
                    "code": "INVALID_IMAGE",
                    "message": f"File {file.filename} is not a valid PNG image.",
                },
            )

        images_data.append((content, file.content_type))
        image_ids.append(file.filename or "image.jpg")

    # 3. Call the extraction adapter
    try:
        extraction = extract_product_label(images_data, image_ids)
    except MissingAPIKeyError:
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "code": "MISSING_GEMINI_API_KEY",
                "message": "Gemini API key is not configured on the server.",
            },
        )
    except InvalidImageError as e:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content={"code": "INVALID_IMAGE", "message": str(e)},
        )
    except GeminiRequestError:
        # Wrap upstream details to avoid leaking configuration/credentials
        return JSONResponse(
            status_code=status.HTTP_502_BAD_GATEWAY,
            content={
                "code": "GEMINI_REQUEST_FAILURE",
                "message": "Failed to communicate with Gemini API services.",
            },
        )
    except MalformedResponseError:
        return JSONResponse(
            status_code=status.HTTP_502_BAD_GATEWAY,
            content={
                "code": "MALFORMED_GEMINI_RESPONSE",
                "message": "The extraction service returned an unparseable response.",
            },
        )
    except SchemaValidationError:
        return JSONResponse(
            status_code=status.HTTP_502_BAD_GATEWAY,
            content={
                "code": "EXTRACTION_SCHEMA_VALIDATION_FAILURE",
                "message": "Structured observations do not match the expected product schema.",
            },
        )
    except Exception:
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "code": "UNEXPECTED_INTERNAL_FAILURE",
                "message": "An unexpected error occurred during image extraction.",
            },
        )

    # 4. Construct ProductContext
    context = ProductContext(package_type=package_type, is_imported=is_imported)

    # 5. Evaluate compliance rules
    compliance_result = evaluate_compliance(extraction=extraction, context=context)

    # Attach generated evidence to the result
    compliance_result.evidence = generate_evidence(extraction)

    # Attach generated explanation with graceful fallback
    compliance_result.explanation = generate_explanation(extraction, compliance_result, context)

    # 6. Return response contract
    return ScanResponse(extraction=extraction, result=compliance_result)