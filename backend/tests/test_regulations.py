import datetime
import unittest

from pydantic import ValidationError

from backend.regulations.models import (
    ImageVerifiability,
    ProvisionStatus,
    RegulatoryDomain,
    RegulatoryProvision,
)
from backend.regulations.registry import RegulatoryRegistry


class RegulatoryProvisionTests(unittest.TestCase):
    def test_regulatory_provision_can_be_represented_with_valid_metadata(self) -> None:
        provision = RegulatoryProvision(
            identifier="FSSAI-001",
            domain=RegulatoryDomain.FSSAI,
            regulation_title="Food Safety and Standards (Packaging and Labelling) Regulations",
            section_reference="Reg 2.2.1",
            authoritative_source_id="FSSAI-PL-2011",
            citation="FSSAI P&L Regulations, 2011, Sub-regulation 2.2.1",
            summary="Test summary",
            status=ProvisionStatus.CURRENT,
            image_verifiability=ImageVerifiability.IMAGE_VERIFIABLE,
            effective_from=datetime.date(2011, 8, 5),
        )
        self.assertEqual(provision.identifier, "FSSAI-001")
        self.assertEqual(provision.domain, RegulatoryDomain.FSSAI)
        self.assertEqual(provision.status, ProvisionStatus.CURRENT)
        self.assertEqual(provision.image_verifiability, ImageVerifiability.IMAGE_VERIFIABLE)
        self.assertEqual(provision.effective_from, datetime.date(2011, 8, 5))

    def test_invalid_lifecycle_statuses_are_rejected(self) -> None:
        with self.assertRaises(ValidationError):
            RegulatoryProvision(
                identifier="TEST-002",
                domain=RegulatoryDomain.LEGAL_METROLOGY,
                regulation_title="Test Title",
                section_reference="Sec 1",
                authoritative_source_id="TEST-SRC",
                citation="Test Citation",
                summary="Test summary",
                status="INVALID_STATUS",  # type: ignore
                image_verifiability=ImageVerifiability.NOT_VERIFIABLE_FROM_IMAGE,
            )

    def test_source_metadata_cannot_be_silently_omitted(self) -> None:
        with self.assertRaises(ValidationError):
            RegulatoryProvision(
                identifier="TEST-003",
                domain=RegulatoryDomain.FSSAI,
                regulation_title="Test Title",
                section_reference="Sec 1",
                # missing authoritative_source_id and citation
                summary="Test summary",
                status=ProvisionStatus.CURRENT,
                image_verifiability=ImageVerifiability.IMAGE_VERIFIABLE,
            )

    def test_future_provisions_distinguishable_from_current(self) -> None:
        provision = RegulatoryProvision(
            identifier="FUTURE-001",
            domain=RegulatoryDomain.FSSAI,
            regulation_title="Upcoming Regulation",
            section_reference="Sec 2",
            authoritative_source_id="FSSAI-DRAFT-2027",
            citation="Draft Gazette 2027",
            summary="Future rule",
            status=ProvisionStatus.FUTURE,
            image_verifiability=ImageVerifiability.NOT_CURRENTLY_EFFECTIVE,
            effective_from=datetime.date(2027, 1, 1),
        )
        self.assertEqual(provision.status, ProvisionStatus.FUTURE)
        self.assertEqual(provision.image_verifiability, ImageVerifiability.NOT_CURRENTLY_EFFECTIVE)

    def test_registry_enforces_unique_identifiers(self) -> None:
        registry = RegulatoryRegistry()
        provision = RegulatoryProvision(
            identifier="RULE-1",
            domain=RegulatoryDomain.FSSAI,
            regulation_title="Title",
            section_reference="1",
            authoritative_source_id="SRC-1",
            citation="Cit",
            summary="Sum",
            status=ProvisionStatus.CURRENT,
            image_verifiability=ImageVerifiability.IMAGE_VERIFIABLE,
        )
        registry.register(provision)
        self.assertEqual(len(registry.list_all()), 1)
        
        with self.assertRaises(ValueError):
            registry.register(provision)


if __name__ == "__main__":
    unittest.main()
