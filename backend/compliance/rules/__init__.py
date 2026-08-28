from backend.compliance.rules.consumer_care_rule import ConsumerCareRule
from backend.compliance.rules.country_of_origin_rule import CountryOfOriginRule
from backend.compliance.rules.date_declaration_rule import DateDeclarationRule
from backend.compliance.rules.manufacturer_packer_rule import ManufacturerPackerRule
from backend.compliance.rules.mrp_rule import MRPRule
from backend.compliance.rules.net_quantity_rule import NetQuantityRule
from backend.compliance.rules.product_name_rule import ProductNameRule
from backend.compliance.rules.unit_sale_price_rule import UnitSalePriceRule

__all__ = [
    "ConsumerCareRule",
    "CountryOfOriginRule",
    "DateDeclarationRule",
    "ManufacturerPackerRule",
    "MRPRule",
    "NetQuantityRule",
    "ProductNameRule",
    "UnitSalePriceRule",
]

def get_v1_rules() -> list:
    return [
        MRPRule(),
        NetQuantityRule(),
        ProductNameRule(),
        ManufacturerPackerRule(),
        ConsumerCareRule(),
        CountryOfOriginRule(),
        DateDeclarationRule(),
        UnitSalePriceRule(),
    ]
