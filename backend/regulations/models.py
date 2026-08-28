import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field


class RegulatoryDomain(str, Enum):
    FSSAI = "fssai"
    LEGAL_METROLOGY = "legal_metrology"


class ProvisionStatus(str, Enum):
    CURRENT = "current"
    FUTURE = "future"
    EXPIRED = "expired"
    REPEALED = "repealed"
    DRAFT = "draft"
    UNCERTAIN = "uncertain"


class ImageVerifiability(str, Enum):
    IMAGE_VERIFIABLE = "image_verifiable"
    IMAGE_ASSISTED_NEEDS_REVIEW = "image_assisted_needs_review"
    NOT_VERIFIABLE_FROM_IMAGE = "not_verifiable_from_image"
    NOT_CURRENTLY_EFFECTIVE = "not_currently_effective"
    CATEGORY_CONTEXT_DEPENDENT = "category_context_dependent"


class RegulatoryProvision(BaseModel):
    """A source-backed specification model for a regulatory provision.
    
    This is NOT an executable compliance rule. It is a declarative 
    specification of an authoritative legal requirement used to track 
    verified sources.
    """

    model_config = ConfigDict(extra="forbid")

    identifier: str
    domain: RegulatoryDomain
    regulation_title: str
    section_reference: str
    authoritative_source_id: str
    source_url: str | None = None
    citation: str
    summary: str
    
    # Applicability details
    applicability_context: str | None = None
    exemptions: list[str] = Field(default_factory=list)
    
    # Lifecycle
    effective_from: datetime.date | None = None
    effective_to: datetime.date | None = None
    status: ProvisionStatus
    
    # Implementation / verification metadata
    image_verifiability: ImageVerifiability
    requires_multi_panel_evidence: bool = False
    requires_external_verification: bool = False
    evidence_requirements: list[str] = Field(default_factory=list)
    
    notes: str | None = None
