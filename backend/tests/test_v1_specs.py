import unittest

from backend.regulations.models import ImageVerifiability, ProvisionStatus, RegulatoryDomain
from backend.regulations.registry import registry
from backend.regulations.v1_specs import register_v1_rules


class V1RegulatorySpecsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        register_v1_rules()

    def test_all_8_v1_specifications_can_be_registered(self) -> None:
        # Check that we have exactly 8 V1 provisions registered
        v1_rules = [p for p in registry.list_all() if p.identifier.startswith("LMPC-")]
        self.assertEqual(len(v1_rules), 8)

    def test_each_specification_has_valid_stable_id(self) -> None:
        for provision in registry.list_all():
            self.assertTrue(provision.identifier.startswith("LMPC-"))
            self.assertIn(provision.identifier, [f"LMPC-00{i}" for i in range(1, 9)])

    def test_required_metadata_is_present(self) -> None:
        for provision in registry.list_all():
            self.assertIsNotNone(provision.regulation_title)
            self.assertIsNotNone(provision.section_reference)
            self.assertEqual(provision.domain, RegulatoryDomain.LEGAL_METROLOGY)
            self.assertEqual(provision.status, ProvisionStatus.CURRENT)
            
    def test_authoritative_source_information_is_present(self) -> None:
        for provision in registry.list_all():
            self.assertIsNotNone(provision.authoritative_source_id)
            self.assertIsNotNone(provision.citation)

    def test_applicability_is_represented_where_required(self) -> None:
        country_of_origin = registry.get("LMPC-006")
        self.assertIsNotNone(country_of_origin)
        self.assertIn("Imported", country_of_origin.applicability_context)  # type: ignore

    def test_image_verifiability_is_represented(self) -> None:
        mrp = registry.get("LMPC-001")
        self.assertEqual(mrp.image_verifiability, ImageVerifiability.IMAGE_VERIFIABLE)  # type: ignore

        country_of_origin = registry.get("LMPC-006")
        self.assertEqual(country_of_origin.image_verifiability, ImageVerifiability.CATEGORY_CONTEXT_DEPENDENT)  # type: ignore

    def test_registry_can_retrieve_each_v1_specification(self) -> None:
        for i in range(1, 9):
            provision = registry.get(f"LMPC-00{i}")
            self.assertIsNotNone(provision)


if __name__ == "__main__":
    unittest.main()
