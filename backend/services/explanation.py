"""
Service for generating AI-assisted executive summaries of deterministic compliance findings.
The deterministic compliance engine remains the sole authority for PASS/FAIL verdicts.
"""
import logging
from google import genai
from google.genai import types
from google.genai.errors import APIError

from backend.core.config import settings
from backend.schemas.compliance import ComplianceResult, ComplianceStatus, FindingSeverity
from backend.schemas.context import ProductContext
from backend.schemas.extraction import ProductLabelExtraction

logger = logging.getLogger(__name__)

EXPLANATION_SYSTEM_INSTRUCTION = """
You are an expert compliance reporting assistant for the Legal Metrology (Packaged Commodities) Rules, 2011 in India.
Your task is to generate a concise, professional executive summary (2-3 sentences) explaining the deterministic compliance findings for a scanned packaged commodity label.

STRICT CONSTRAINTS:
1. Base your explanation SOLELY on the provided compliance status, findings, and extracted observations.
2. The deterministic compliance engine is the absolute authority. You must NOT alter, contradict, or question the status or findings.
3. Do NOT invent rules, numbers, dates, or non-existent violations.
4. If the overall status is PASS, highlight that all mandatory declarations under Rule 6 are verified.
5. If the overall status is FAIL, clearly note which mandatory declarations are missing or non-compliant.
6. If the status is NEEDS_REVIEW, explain what conditional information requires manual verification.
""".strip()


def generate_fallback_explanation(result: ComplianceResult) -> str:
    """Generate a deterministic fallback summary if LLM explanation fails or is unavailable."""
    if result.status == ComplianceStatus.PASS:
        return "All mandatory Legal Metrology (Packaged Commodities) declarations under Rule 6 were successfully observed and verified on the package label."
    elif result.status == ComplianceStatus.FAIL:
        error_rules = [f.rule_id for f in result.findings if f.severity == FindingSeverity.ERROR]
        if error_rules:
            return f"The package label is non-compliant due to missing or invalid mandatory declarations for: {', '.join(error_rules)}."
        return "The package label does not meet mandatory Legal Metrology packaging compliance standards."
    elif result.status == ComplianceStatus.NEEDS_REVIEW:
        review_rules = [f.rule_id for f in result.findings if f.severity == FindingSeverity.WARNING]
        if review_rules:
            return f"Certain declarations ({', '.join(review_rules)}) require manual inspection or context verification (such as package applicability or import status)."
        return "The package label requires manual verification for conditional declarations."
    return "Compliance evaluation complete."


def generate_explanation(
    extraction: ProductLabelExtraction,
    result: ComplianceResult,
    context: ProductContext | None = None,
) -> str:
    """Generates an AI explanation for compliance findings with graceful fallback."""
    api_key = settings.gemini_api_key
    if not api_key:
        return generate_fallback_explanation(result)

    findings_summary = [
        f"- [{f.rule_id}] {f.severity.value.upper()}: {f.message}"
        for f in result.findings
    ]

    prompt = f"""
Product: {extraction.product_name or extraction.product_identity or 'Unspecified commodity'}
Package Type: {context.package_type.value if context else 'unknown'}
Imported Status: {context.is_imported if context else 'unknown'}
Overall Deterministic Verdict: {result.status.value.upper()}

Deterministic Findings:
{chr(10).join(findings_summary) if findings_summary else "No findings generated."}

Please provide a concise executive summary explaining these findings to the user.
""".strip()

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=[types.Part(text=prompt)],
            config=types.GenerateContentConfig(
                system_instruction=EXPLANATION_SYSTEM_INSTRUCTION,
                temperature=0.2,
                max_output_tokens=300,
            ),
        )
        if response and response.text and response.text.strip():
            return response.text.strip()
    except APIError as e:
        logger.warning("Gemini explanation generation failed with APIError: %s", str(e))
    except Exception as e:
        logger.warning("Gemini explanation generation encountered an error: %s", str(e))

    return generate_fallback_explanation(result)
