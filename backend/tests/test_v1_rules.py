import unittest
from backend.compliance.rules.mrp_rule import MRPRule
from backend.compliance.rules.net_quantity_rule import NetQuantityRule
from backend.compliance.rules.product_name_rule import ProductNameRule
from backend.compliance.rules.manufacturer_packer_rule import ManufacturerPackerRule
from backend.compliance.rules.consumer_care_rule import ConsumerCareRule
from backend.compliance.rules.country_of_origin_rule import CountryOfOriginRule
from backend.compliance.rules.date_declaration_rule import DateDeclarationRule
from backend.compliance.rules.unit_sale_price_rule import UnitSalePriceRule
from backend.compliance.rules import get_v1_rules
from backend.schemas.extraction import ProductLabelExtraction, ContactObservation, DateObservation
from backend.schemas.compliance import FindingSeverity
from backend.schemas.context import ProductContext, PackageType
from backend.compliance.engine import evaluate_compliance


class TestV1Rules(unittest.TestCase):
    def test_mrp_rule(self):
        rule = MRPRule()
        ext_present = ProductLabelExtraction(mrp="Rs. 100")
        ext_missing = ProductLabelExtraction(mrp=None)
        
        # retail + present -> PASS
        ctx_retail = ProductContext(package_type=PackageType.RETAIL)
        self.assertEqual(rule.evaluate(ext_present, context=ctx_retail)[0].severity, FindingSeverity.INFO)
        
        # retail + missing -> FAIL (ERROR)
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_retail)[0].severity, FindingSeverity.ERROR)
        
        # unknown + missing -> NEEDS_REVIEW (WARNING)
        ctx_unknown = ProductContext(package_type=PackageType.UNKNOWN)
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_unknown)[0].severity, FindingSeverity.WARNING)

        # wholesale + missing -> Compliant (No findings)
        ctx_wholesale = ProductContext(package_type=PackageType.WHOLESALE)
        self.assertEqual(len(rule.evaluate(ext_missing, context=ctx_wholesale)), 0)

    def test_net_quantity_rule(self):
        rule = NetQuantityRule()
        ext_present = ProductLabelExtraction(net_quantity="500g")
        ext_missing = ProductLabelExtraction(net_quantity=None)
        
        # retail + present -> PASS
        ctx_retail = ProductContext(package_type=PackageType.RETAIL)
        self.assertEqual(rule.evaluate(ext_present, context=ctx_retail)[0].severity, FindingSeverity.INFO)
        
        # retail + missing -> FAIL (ERROR)
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_retail)[0].severity, FindingSeverity.ERROR)
        
        # unknown + missing -> NEEDS_REVIEW (WARNING)
        ctx_unknown = ProductContext(package_type=PackageType.UNKNOWN)
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_unknown)[0].severity, FindingSeverity.WARNING)

    def test_product_name_rule(self):
        rule = ProductNameRule()
        ext_present = ProductLabelExtraction(product_name="Biscuits")
        ext_missing = ProductLabelExtraction(product_name=None, product_identity=None)
        
        # applicable + present -> PASS
        ctx_retail = ProductContext(package_type=PackageType.RETAIL)
        self.assertEqual(rule.evaluate(ext_present, context=ctx_retail)[0].severity, FindingSeverity.INFO)
        
        # applicable + missing -> FAIL
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_retail)[0].severity, FindingSeverity.ERROR)
        
        # unknown + missing -> NEEDS_REVIEW
        ctx_unknown = ProductContext(package_type=PackageType.UNKNOWN)
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_unknown)[0].severity, FindingSeverity.WARNING)

    def test_manufacturer_rule(self):
        rule = ManufacturerPackerRule()
        ext_present = ProductLabelExtraction(manufacturer=ContactObservation(name="Company A"))
        ext_missing = ProductLabelExtraction(manufacturer=None, packer=None, importer=None)
        
        # applicable + present -> PASS
        ctx_retail = ProductContext(package_type=PackageType.RETAIL)
        self.assertEqual(rule.evaluate(ext_present, context=ctx_retail)[0].severity, FindingSeverity.INFO)
        
        # applicable + missing -> FAIL
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_retail)[0].severity, FindingSeverity.ERROR)
        
        # unknown + missing -> NEEDS_REVIEW
        ctx_unknown = ProductContext(package_type=PackageType.UNKNOWN)
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_unknown)[0].severity, FindingSeverity.WARNING)

    def test_consumer_care_rule(self):
        rule = ConsumerCareRule()
        ext_present = ProductLabelExtraction(
            consumer_care=ContactObservation(name="Care", address="123", phone="555")
        )
        ext_missing = ProductLabelExtraction(consumer_care=None)
        
        # applicable + present -> PASS
        ctx_retail = ProductContext(package_type=PackageType.RETAIL)
        self.assertEqual(rule.evaluate(ext_present, context=ctx_retail)[0].severity, FindingSeverity.INFO)
        
        # applicable + missing -> FAIL
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_retail)[0].severity, FindingSeverity.ERROR)
        
        # unknown + missing -> NEEDS_REVIEW
        ctx_unknown = ProductContext(package_type=PackageType.UNKNOWN)
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_unknown)[0].severity, FindingSeverity.WARNING)

    def test_country_of_origin_rule(self):
        rule = CountryOfOriginRule()
        ext_present = ProductLabelExtraction(country_of_origin="Country X")
        ext_missing = ProductLabelExtraction(country_of_origin=None)
        
        # is_imported=True + origin present -> PASS
        ctx_imported = ProductContext(is_imported=True)
        self.assertEqual(rule.evaluate(ext_present, context=ctx_imported)[0].severity, FindingSeverity.INFO)
        
        # is_imported=True + origin missing -> FAIL
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_imported)[0].severity, FindingSeverity.ERROR)
        
        # is_imported=False -> NOT_APPLICABLE (No findings)
        ctx_domestic = ProductContext(is_imported=False)
        self.assertEqual(len(rule.evaluate(ext_missing, context=ctx_domestic)), 0)
        
        # is_imported=None + origin missing -> NEEDS_REVIEW
        ctx_unknown = ProductContext(is_imported=None)
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_unknown)[0].severity, FindingSeverity.WARNING)

        # Test that importer presence in extraction does NOT automatically set is_imported=True
        ext_with_importer_missing_origin = ProductLabelExtraction(
            importer=ContactObservation(name="Importer Corp"), country_of_origin=None
        )
        # Using unknown context should return NEEDS_REVIEW (WARNING) despite importer present in extraction
        self.assertEqual(rule.evaluate(ext_with_importer_missing_origin, context=ctx_unknown)[0].severity, FindingSeverity.WARNING)

    def test_date_declaration_rule(self):
        rule = DateDeclarationRule()
        ext_present = ProductLabelExtraction(dates=[DateObservation(label="MFG", value="Jan 2023")])
        ext_missing = ProductLabelExtraction(dates=[])
        
        # applicable + date present -> PASS
        ctx_retail = ProductContext(package_type=PackageType.RETAIL)
        self.assertEqual(rule.evaluate(ext_present, context=ctx_retail)[0].severity, FindingSeverity.INFO)
        
        # applicable + missing -> FAIL
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_retail)[0].severity, FindingSeverity.ERROR)
        
        # unknown + missing -> NEEDS_REVIEW
        ctx_unknown = ProductContext(package_type=PackageType.UNKNOWN)
        self.assertEqual(rule.evaluate(ext_missing, context=ctx_unknown)[0].severity, FindingSeverity.WARNING)

    def test_unit_sale_price_rule(self):
        rule = UnitSalePriceRule()
        ext_present = ProductLabelExtraction(unit_sale_price="Rs. 10/g")
        ext_missing_multi = ProductLabelExtraction(unit_sale_price=None, net_quantity="500g")
        ext_single_unit = ProductLabelExtraction(unit_sale_price=None, net_quantity="1 N")
        ext_single_unit_kg = ProductLabelExtraction(unit_sale_price=None, net_quantity="1 kg")
        ext_missing_no_qty = ProductLabelExtraction(unit_sale_price=None, net_quantity=None)
        
        ctx_retail = ProductContext(package_type=PackageType.RETAIL)
        
        # applicable + present -> PASS
        self.assertEqual(rule.evaluate(ext_present, context=ctx_retail)[0].severity, FindingSeverity.INFO)
        
        # single unit net quantity (retail price equals unit sale price) -> PASS (INFO)
        self.assertEqual(rule.evaluate(ext_single_unit, context=ctx_retail)[0].severity, FindingSeverity.INFO)
        self.assertEqual(rule.evaluate(ext_single_unit_kg, context=ctx_retail)[0].severity, FindingSeverity.INFO)

        # applicable + multi-unit + missing -> FAIL (ERROR)
        self.assertEqual(rule.evaluate(ext_missing_multi, context=ctx_retail)[0].severity, FindingSeverity.ERROR)
        
        # applicable + net quantity unobserved -> NEEDS_REVIEW (WARNING)
        self.assertEqual(rule.evaluate(ext_missing_no_qty, context=ctx_retail)[0].severity, FindingSeverity.WARNING)

        # unknown package type + missing -> NEEDS_REVIEW
        ctx_unknown = ProductContext(package_type=PackageType.UNKNOWN)
        self.assertEqual(rule.evaluate(ext_missing_multi, context=ctx_unknown)[0].severity, FindingSeverity.WARNING)

    def test_engine_integration(self):
        ext = ProductLabelExtraction(mrp="100", net_quantity="100g", product_name="Tea")
        ctx = ProductContext(package_type=PackageType.RETAIL, is_imported=False)
        result = evaluate_compliance(extraction=ext, context=ctx)
        
        # Domestic product, so country of origin is not applicable (no finding generated)
        # Unit sale price is missing on retail package, so it generates FAIL finding
        # Consumer care is missing on retail, so FAIL finding
        # Manufacturer details are missing on retail, so FAIL finding
        # Date is missing on retail, so FAIL finding
        self.assertEqual(len(result.findings), 7) # Country of Origin rule omitted due to domestic is_imported=False


if __name__ == "__main__":
    unittest.main()
