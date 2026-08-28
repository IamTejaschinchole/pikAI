import unittest
from pydantic import ValidationError

from backend.schemas.extraction import ProductLabelExtraction, ContactObservation, DateObservation
from backend.schemas.evidence import Evidence, SourceRegionReference
from backend.schemas.context import ProductContext, PackageType


class TestExtractionContract(unittest.TestCase):
    def test_all_v1_observable_fields(self):
        extraction = ProductLabelExtraction(
            product_name="Sample Product",
            product_identity="Biscuits",
            manufacturer=ContactObservation(name="Mfg Corp", address="123 Street"),
            packer=ContactObservation(name="Packer Corp", address="456 Lane"),
            importer=ContactObservation(name="Importer Corp", address="789 Blvd"),
            consumer_care=ContactObservation(name="Care Team", address="123 Street", phone="1800-11-2233"),
            net_quantity="500 g",
            mrp="Rs. 120.00",
            unit_sale_price="Rs. 0.24 per g",
            dates=[DateObservation(label="MFG", value="08/2026")],
            country_of_origin="India",
            scanned_images=["img_front.jpg", "img_back.jpg"]
        )
        self.assertEqual(extraction.product_name, "Sample Product")
        self.assertEqual(extraction.mrp, "Rs. 120.00")
        self.assertEqual(extraction.unit_sale_price, "Rs. 0.24 per g")
        self.assertEqual(len(extraction.dates), 1)
        self.assertEqual(extraction.dates[0].label, "MFG")
        self.assertEqual(extraction.country_of_origin, "India")
        self.assertEqual(len(extraction.scanned_images), 2)

    def test_missing_null_observations(self):
        # All V1 fields are optional and default to None or empty list
        extraction = ProductLabelExtraction()
        self.assertNil = self.assertIsNone
        self.assertIsNone(extraction.product_name)
        self.assertIsNone(extraction.mrp)
        self.assertIsNone(extraction.unit_sale_price)
        self.assertEqual(len(extraction.dates), 0)

    def test_multiple_images_evidence_references(self):
        # Establish multiple images processed
        extraction = ProductLabelExtraction(
            mrp="Rs. 120.00",
            scanned_images=["front.jpg", "back.jpg"]
        )
        
        # Link mrp observation to back.jpg
        evidence_mrp = Evidence(
            id="ev-001",
            fact="mrp",
            observed_value="Rs. 120.00",
            source=SourceRegionReference(image_id="back.jpg", region_id="bbox-123", description="MRP Section")
        )
        self.assertEqual(evidence_mrp.source.image_id, "back.jpg")
        self.assertEqual(evidence_mrp.source.region_id, "bbox-123")
        self.assertIn("back.jpg", extraction.scanned_images)

    def test_valid_evidence(self):
        evidence = Evidence(
            id="ev-qty",
            fact="net_quantity",
            observed_value="500g",
            source=SourceRegionReference(image_id="front.jpg", region_id="bbox-qty"),
            confidence=0.95
        )
        self.assertEqual(evidence.fact, "net_quantity")
        self.assertEqual(evidence.confidence, 0.95)

    def test_absent_evidence(self):
        # If the model cannot provide coordinates, region and source can be None
        evidence = Evidence(
            id="ev-no-coords",
            fact="net_quantity",
            observed_value="500g",
            source=None,
            confidence=None
        )
        self.assertIsNone(evidence.source)
        self.assertIsNone(evidence.confidence)

    def test_malformed_extraction_data_rejected(self):
        with self.assertRaises(ValidationError):
            # extra fields forbidden
            ProductLabelExtraction(invalid_field="not_allowed")

    def test_separation_of_extraction_and_compliance(self):
        # Checks that the schema contains absolutely no compliance terms / outcomes
        schema_fields = ProductLabelExtraction.model_fields.keys()
        compliance_keywords = {"compliant", "passed", "failed", "violation", "verdict", "result"}
        for field in schema_fields:
            self.assertTrue(all(kw not in field.lower() for kw in compliance_keywords))

    def test_importer_observation_does_not_set_context(self):
        extraction = ProductLabelExtraction(
            importer=ContactObservation(name="Importer Corp")
        )
        # Context is kept completely separate and defaults to None (unknown)
        context = ProductContext()
        self.assertIsNone(context.is_imported)
        self.assertEqual(context.package_type, PackageType.UNKNOWN)
        
        # Verify that importer name doesn't bleed into context
        self.assertNotEqual(context.is_imported, True)
