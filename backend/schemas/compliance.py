from enum import Enum

from pydantic import BaseModel, ConfigDict, Field

from backend.schemas.evidence import Evidence
from backend.schemas.extraction import ProductLabelExtraction


class ComplianceStatus(str, Enum):
    PASS = "pass"
    FAIL = "fail"
    NEEDS_REVIEW = "needs_review"
    NOT_EVALUATED = "not_evaluated"


class FindingSeverity(str, Enum):
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"


class ComplianceFinding(BaseModel):
    model_config = ConfigDict(extra="forbid")

    rule_id: str
    message: str
    severity: FindingSeverity
    evidence_ids: list[str] = Field(default_factory=list)


class ComplianceResult(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: ComplianceStatus
    findings: list[ComplianceFinding] = Field(default_factory=list)
    evidence: list[Evidence] = Field(default_factory=list)
    explanation: str | None = None


class ScanResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    extraction: ProductLabelExtraction
    result: ComplianceResult


