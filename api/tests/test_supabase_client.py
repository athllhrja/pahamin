import sys
import unittest
from io import BytesIO
from pathlib import Path
from unittest.mock import MagicMock, patch
from urllib.error import HTTPError, URLError

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from clients.supabase_client import _request_json
from core.errors import AppError


class TestSupabaseRequest(unittest.TestCase):
    def setUp(self) -> None:
        config = patch.multiple(
            "clients.supabase_client",
            SUPABASE_URL="https://example.test",
            SUPABASE_ANON_KEY="test-key",
        )
        self.addCleanup(config.stop)
        config.start()

    def test_json_and_empty_responses(self) -> None:
        response = MagicMock()
        response.__enter__.return_value.read.side_effect = [b'{"ok": true}', b""]
        with patch("clients.supabase_client.urlopen", return_value=response) as request:
            self.assertEqual(_request_json("GET", "/test", "token"), {"ok": True})
            self.assertIsNone(_request_json("PATCH", "/test", "token", body={"ok": True}))
            self.assertEqual(request.call_count, 2)

    def test_transient_errors_retry_once(self) -> None:
        response = MagicMock()
        response.__enter__.return_value.read.return_value = b'{"ok": true}'
        for failure in (HTTPError("", 503, "Unavailable", None, BytesIO()), URLError("network error"), TimeoutError()):
            with self.subTest(failure=type(failure).__name__):
                with patch("clients.supabase_client.urlopen", side_effect=[failure, response]) as request:
                    self.assertEqual(_request_json("GET", "/test", "token", retry_on_failure=True), {"ok": True})
                    self.assertEqual(request.call_count, 2)

    def test_client_errors_do_not_retry(self) -> None:
        for status, expected_code in ((401, "AUTH_INVALID"), (403, "AUTH_INVALID"), (404, "UPSTREAM_UNAVAILABLE")):
            with self.subTest(status=status):
                failure = HTTPError("", status, "Error", None, BytesIO())
                with patch("clients.supabase_client.urlopen", side_effect=failure) as request:
                    with self.assertRaises(AppError) as error:
                        _request_json("GET", "/test", "token", retry_on_failure=True)
                    self.assertEqual(error.exception.code, expected_code)
                    self.assertEqual(error.exception.status_code, 401 if status in (401, 403) else 503)
                    self.assertEqual(request.call_count, 1)

    def test_retry_limit_and_write_without_retry(self) -> None:
        for retry, expected_attempts in ((False, 1), (True, 2)):
            with self.subTest(retry=retry):
                with patch("clients.supabase_client.urlopen", side_effect=TimeoutError()) as request:
                    with self.assertRaises(AppError) as error:
                        _request_json("POST", "/test", "token", retry_on_failure=retry)
                    self.assertEqual(error.exception.code, "UPSTREAM_UNAVAILABLE")
                    self.assertEqual(error.exception.status_code, 503)
                    self.assertEqual(request.call_count, expected_attempts)
