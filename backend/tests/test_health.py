import unittest

from fastapi.testclient import TestClient

from backend.main import app


class HealthRouteTests(unittest.TestCase):
    def test_health_returns_exact_status_payload(self) -> None:
        client = TestClient(app)

        response = client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})


if __name__ == "__main__":
    unittest.main()
