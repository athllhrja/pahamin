from io import BytesIO
import json
import math
from pathlib import Path
import sys
from typing import Any
import unittest
from unittest.mock import MagicMock, patch
from urllib.error import HTTPError
from uuid import uuid4
from fastapi import BackgroundTasks

API_DIR: Path = Path(__file__).resolve().parents[1]
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

import clients.gemini_client as gemini_client
from clients.ai_client import create_ai_client
from clients.gemini_client import GeminiClient
from clients.ollama_client import OllamaClient
import core.config as config
from core.errors import AppError
from core.security import AuthenticatedUser
import routers.documents as documents_router
import routers.health as health_router
from schemas import ProcessDocumentRequest


class _FakeHttpResponse:
    def __init__(self, payload: dict[str, Any]) -> None:
        self._body: bytes = json.dumps(payload).encode("utf-8")

    def read(self) -> bytes:
        return self._body

    def __enter__(self) -> "_FakeHttpResponse":
        return self

    def __exit__(self, exc_type: object, exc_val: object, exc_tb: object) -> None:
        return None


class _ConfigTestCase(unittest.TestCase):
    def setUp(self) -> None:
        self._orig_provider: str = config.AI_PROVIDER
        self._orig_api_key: str = config.GEMINI_API_KEY
        self._orig_api_url: str = config.GEMINI_API_URL
        self._orig_embed_model: str = config.GEMINI_EMBED_MODEL
        self._orig_chat_model: str = config.GEMINI_CHAT_MODEL
        self._orig_threshold: float = config.SIMILARITY_THRESHOLD
        self._orig_sync: bool = config.PROCESS_PDF_SYNC

    def tearDown(self) -> None:
        config.AI_PROVIDER = self._orig_provider
        config.GEMINI_API_KEY = self._orig_api_key
        config.GEMINI_API_URL = self._orig_api_url
        config.GEMINI_EMBED_MODEL = self._orig_embed_model
        config.GEMINI_CHAT_MODEL = self._orig_chat_model
        config.SIMILARITY_THRESHOLD = self._orig_threshold
        config.PROCESS_PDF_SYNC = self._orig_sync


class TestAiProviderFactoryAndConfig(_ConfigTestCase):
    def test_factory_selects_provider_and_rejects_unknown(self) -> None:
        config.AI_PROVIDER = "ollama"
        self.assertIsInstance(create_ai_client(), OllamaClient)

        config.AI_PROVIDER = "gemini"
        self.assertIsInstance(create_ai_client(), GeminiClient)

        config.AI_PROVIDER = "unsupported"
        with self.assertRaises(RuntimeError):
            create_ai_client()

    def test_validate_runtime_config_checks_provider_and_https(self) -> None:
        config.AI_PROVIDER = "gemini"
        config.GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta"
        config.validate_runtime_config()

        config.GEMINI_API_URL = "http://insecure.example.com"
        with self.assertRaises(RuntimeError):
            config.validate_runtime_config()

        config.AI_PROVIDER = "invalid"
        with self.assertRaises(RuntimeError):
            config.validate_runtime_config()


class TestGeminiClient(_ConfigTestCase):
    def setUp(self) -> None:
        super().setUp()
        config.AI_PROVIDER = "gemini"
        config.GEMINI_API_KEY = "test-secret-gemini-key"
        config.GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta"
        config.GEMINI_EMBED_MODEL = "gemini-embedding-001"
        config.GEMINI_CHAT_MODEL = "gemini-2.5-flash"

    def test_is_healthy_requires_key_and_https_url(self) -> None:
        client = GeminiClient()
        self.assertTrue(client.is_healthy())

        config.GEMINI_API_KEY = ""
        self.assertFalse(client.is_healthy())

        config.GEMINI_API_KEY = "test-secret-gemini-key"
        config.GEMINI_API_URL = "http://generativelanguage.googleapis.com/v1beta"
        self.assertFalse(client.is_healthy())

    def test_embed_normalizes_vectors_and_sets_task_type(self) -> None:
        client = GeminiClient()
        self.assertEqual(client.embed([], is_query=False), [])

        captured_requests: list[tuple[str, dict[str, str], dict[str, Any]]] = []
        raw_vector: list[float] = [3.0, 4.0] + [0.0] * 766

        def fake_urlopen(req: Any, timeout: float = 0.0) -> _FakeHttpResponse:
            headers = {k.lower(): v for k, v in req.header_items()}
            payload = json.loads(req.data.decode("utf-8"))
            captured_requests.append((req.full_url, headers, payload))
            return _FakeHttpResponse(
                {
                    "embeddings": [
                        {"values": raw_vector} for _ in payload["requests"]
                    ]
                }
            )

        with patch.object(gemini_client, "urlopen", side_effect=fake_urlopen):
            doc_vectors = client.embed(["paragraf satu", "paragraf dua"], is_query=False)
            query_vectors = client.embed(["apa isi materi?"], is_query=True)

        self.assertEqual(len(doc_vectors), 2)
        self.assertEqual(len(doc_vectors[0]), 768)
        self.assertAlmostEqual(doc_vectors[0][0], 0.6, places=6)
        self.assertAlmostEqual(doc_vectors[0][1], 0.8, places=6)
        norm = math.sqrt(sum(v * v for v in doc_vectors[0]))
        self.assertAlmostEqual(norm, 1.0, places=6)

        first_url, first_headers, first_payload = captured_requests[0]
        self.assertTrue(
            first_url.endswith("/models/gemini-embedding-001:batchEmbedContents")
        )
        self.assertEqual(first_headers.get("x-goog-api-key"), "test-secret-gemini-key")
        self.assertEqual(first_payload["requests"][0]["taskType"], "RETRIEVAL_DOCUMENT")
        self.assertEqual(first_payload["requests"][0]["outputDimensionality"], 768)

        self.assertEqual(len(query_vectors), 1)
        self.assertEqual(
            captured_requests[1][2]["requests"][0]["taskType"], "RETRIEVAL_QUERY"
        )

    def test_embed_splits_large_batches_over_100(self) -> None:
        client = GeminiClient()
        texts: list[str] = [f"chunk-{idx}" for idx in range(105)]
        batch_sizes: list[int] = []
        raw_vector: list[float] = [1.0] + [0.0] * 767

        def fake_urlopen(req: Any, timeout: float = 0.0) -> _FakeHttpResponse:
            payload = json.loads(req.data.decode("utf-8"))
            batch_sizes.append(len(payload["requests"]))
            return _FakeHttpResponse(
                {"embeddings": [{"values": raw_vector} for _ in payload["requests"]]}
            )

        with patch.object(gemini_client, "urlopen", side_effect=fake_urlopen):
            vectors = client.embed(texts, is_query=False)

        self.assertEqual(batch_sizes, [100, 5])
        self.assertEqual(len(vectors), 105)

    def test_embed_validates_api_key_and_dimension(self) -> None:
        client = GeminiClient()
        config.GEMINI_API_KEY = ""
        with self.assertRaises(AppError) as missing_ctx:
            client.embed(["teks"], is_query=True)
        self.assertEqual(missing_ctx.exception.status_code, 503)

        config.GEMINI_API_KEY = "test-secret-gemini-key"
        with patch.object(
            gemini_client,
            "urlopen",
            return_value=_FakeHttpResponse({"embeddings": [{"values": [1.0, 2.0]}]}),
        ):
            with self.assertRaises(AppError) as dim_ctx:
                client.embed(["teks"], is_query=True)
        self.assertEqual(dim_ctx.exception.status_code, 503)

    def test_generate_skips_thought_parts_and_strips_json_fence(self) -> None:
        client = GeminiClient()
        captured_payload: dict[str, Any] = {}

        def fake_urlopen(req: Any, timeout: float = 0.0) -> _FakeHttpResponse:
            captured_payload.update(json.loads(req.data.decode("utf-8")))
            return _FakeHttpResponse(
                {
                    "candidates": [
                        {
                            "content": {
                                "parts": [
                                    {"thought": True, "text": "internal reasoning"},
                                    {"text": '```json\n{"ok": true, "nilai": 42}\n```'},
                                ]
                            }
                        }
                    ]
                }
            )

        with patch.object(gemini_client, "urlopen", side_effect=fake_urlopen):
            result = client.generate("sys", "usr", json_format=True)

        self.assertEqual(result, '{"ok": true, "nilai": 42}')
        self.assertEqual(
            captured_payload["generationConfig"]["responseMimeType"],
            "application/json",
        )
        self.assertEqual(
            captured_payload["system_instruction"]["parts"][0]["text"],
            "sys",
        )

    def test_generate_handles_http_429_without_leaking_key(self) -> None:
        client = GeminiClient()
        http_err = HTTPError(
            url="https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
            code=429,
            msg="Too Many Requests",
            hdrs=None,
            fp=BytesIO(b'{"error": "rate_limit"}'),
        )
        with patch.object(gemini_client, "urlopen", side_effect=http_err):
            with self.assertRaises(AppError) as ctx:
                client.generate("sys", "usr", json_format=False)

        self.assertEqual(ctx.exception.status_code, 503)
        self.assertEqual(ctx.exception.code, "UPSTREAM_UNAVAILABLE")
        self.assertNotIn("test-secret-gemini-key", ctx.exception.message)


class TestSyncDocumentProcessingAndHealth(_ConfigTestCase):
    def test_health_check_reflects_gemini_config(self) -> None:
        config.AI_PROVIDER = "gemini"
        config.GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta"
        config.GEMINI_API_KEY = "test-secret-gemini-key"
        with patch.object(health_router, "ollama_client", create_ai_client()):
            res_up = health_router.health()
            self.assertEqual(res_up.ollama, "up")

            config.GEMINI_API_KEY = ""
            res_down = health_router.health()
            self.assertEqual(res_down.ollama, "down")

    def test_process_document_respects_process_pdf_sync_flag(self) -> None:
        doc_id = uuid4()
        user = AuthenticatedUser(
            user_id=uuid4(),
            access_token="token-abc",
            request_id="req-sync-test",
        )
        payload = ProcessDocumentRequest(document_id=doc_id)

        fake_pages = [MagicMock()]
        config.PROCESS_PDF_SYNC = True
        bg_sync = BackgroundTasks()
        mock_service = MagicMock()
        mock_service.prepare_processing.return_value = (fake_pages, 1)
        with patch.object(
            documents_router, "SupabaseClient", return_value=MagicMock()
        ), patch.object(
            documents_router, "ollama_client", MagicMock()
        ), patch.object(
            documents_router, "DocumentProcessingService", return_value=mock_service
        ):
            documents_router.process_document(payload, bg_sync, user)

        self.assertEqual(len(bg_sync.tasks), 0)
        mock_service.process_sync.assert_called_once_with(
            doc_id, fake_pages, user.request_id
        )

        config.PROCESS_PDF_SYNC = False
        bg_async = BackgroundTasks()
        mock_service_async = MagicMock()
        mock_service_async.prepare_processing.return_value = (fake_pages, 1)
        with patch.object(
            documents_router, "SupabaseClient", return_value=MagicMock()
        ), patch.object(
            documents_router, "ollama_client", MagicMock()
        ), patch.object(
            documents_router,
            "DocumentProcessingService",
            return_value=mock_service_async,
        ):
            documents_router.process_document(payload, bg_async, user)

        self.assertEqual(len(bg_async.tasks), 1)
        mock_service_async.process_sync.assert_not_called()


if __name__ == "__main__":
    unittest.main(verbosity=2)
