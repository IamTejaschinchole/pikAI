from pydantic import BaseModel, ConfigDict, Field


class ContactObservation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = None
    address: str | None = None
    phone: str | None = None
    email: str | None = None
    website: str | None = None


class DateObservation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    label: str
    value: str


class ProductLabelExtraction(BaseModel):
    """Observable facts extracted from a packaged-product label."""

    model_config = ConfigDict(extra="forbid")

    product_name: str | None = None
    product_identity: str | None = None
    manufacturer: ContactObservation | None = None
    packer: ContactObservation | None = None
    importer: ContactObservation | None = None
    consumer_care: ContactObservation | None = None
    net_quantity: str | None = None
    mrp: str | None = None
    unit_sale_price: str | None = None
    dates: list[DateObservation] = Field(default_factory=list)
    country_of_origin: str | None = None
    ingredients: list[str] = Field(default_factory=list)
    other_observations: list[str] = Field(default_factory=list)
    scanned_images: list[str] = Field(default_factory=list)
