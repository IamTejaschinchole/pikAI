from enum import Enum
from pydantic import BaseModel, ConfigDict


class PackageType(str, Enum):
    RETAIL = "retail"
    WHOLESALE = "wholesale"
    INDUSTRIAL = "industrial"
    UNKNOWN = "unknown"


class ProductContext(BaseModel):
    """Contextual product information provided externally to establish rule applicability."""

    model_config = ConfigDict(extra="forbid")

    package_type: PackageType = PackageType.UNKNOWN
    is_imported: bool | None = None
