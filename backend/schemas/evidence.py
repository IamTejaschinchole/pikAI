from pydantic import BaseModel, ConfigDict, Field


class SourceRegionReference(BaseModel):
    model_config = ConfigDict(extra="forbid")

    image_id: str | None = None
    region_id: str | None = None
    description: str | None = None


class Evidence(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    fact: str
    observed_value: str | None = None
    source: SourceRegionReference | None = None
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)
