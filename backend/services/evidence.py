import hashlib
import json
from backend.schemas.evidence import Evidence, SourceRegionReference
from backend.schemas.extraction import ProductLabelExtraction, ContactObservation, DateObservation

def _generate_id(fact: str, value: str) -> str:
    """Generate a deterministic SHA-256 ID based on the fact and observed value."""
    content = f"{fact}:{value}"
    hash_suffix = hashlib.sha256(content.encode("utf-8")).hexdigest()[:16]
    return f"ev-{hash_suffix}"

def _format_contact(contact: ContactObservation | None) -> str | None:
    if not contact:
        return None
    return json.dumps(contact.model_dump(exclude_none=True), sort_keys=True)

def _format_dates(dates: list[DateObservation] | None) -> str | None:
    if not dates:
        return None
    return "; ".join(f"{d.label}: {d.value}" for d in dates)

def generate_evidence(extraction: ProductLabelExtraction) -> list[Evidence]:
    """Convert a ProductLabelExtraction into a list of Evidence objects."""
    evidence_list = []
    
    fact_mappings = {
        "mrp": extraction.mrp,
        "net_quantity": extraction.net_quantity,
        "product_name": extraction.product_name,
        "product_identity": extraction.product_identity,
        "manufacturer": _format_contact(extraction.manufacturer),
        "packer": _format_contact(extraction.packer),
        "importer": _format_contact(extraction.importer),
        "consumer_care": _format_contact(extraction.consumer_care),
        "country_of_origin": extraction.country_of_origin,
        "unit_sale_price": extraction.unit_sale_price,
        "dates": _format_dates(extraction.dates),
    }

    # Only safely attribute a source image if exactly one image was processed
    source_image = extraction.scanned_images[0] if extraction.scanned_images and len(extraction.scanned_images) == 1 else None

    for fact, observed_value in fact_mappings.items():
        if observed_value is not None:
            ev = Evidence(
                id=_generate_id(fact, observed_value),
                fact=fact,
                observed_value=observed_value,
                source=SourceRegionReference(image_id=source_image) if source_image else None,
                confidence=None 
            )
            evidence_list.append(ev)

    return evidence_list