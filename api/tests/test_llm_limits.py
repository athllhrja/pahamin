import json
from pathlib import Path
import sys
from typing import Any
import unittest
from unittest.mock import patch
from uuid import uuid4

from starlette.requests import Request

API_DIR: Path = Path(__file__).resolve().parents[1]
if str(API_DIR) not in sys.path:
    sys.path.insert(0, str(API_DIR))

import clients.ollama_client as ollama_client
from clients.ollama_client import OllamaClient
import core.config as config
import core.security as security
from core.errors import AppError
from core.security import AuthenticatedUser, get_current_user
import routers.chat as chat_router


class _FakeHttpResponse:
    def __init__(self, payload: dict[str, Any]) -> None:
        self._body: bytes = json.dumps(payload).encode("utf-8")

    def read(self) -> bytes:
        return self._body

    def __enter__(self) -> "_FakeHttpResponse":
        return self

    def __exit__(self, exc_type: object, exc_val: object, exc_tb: object) -> None:
        return None


class TestLlmLimitsAndContextConfig(unittest.TestCase):
    def setUp(self) -> None:
        self._orig_provider: str = config.AI_PROVIDER
        self._orig_ollama_model: str = config.OLLAMA_CHAT_MODEL
        self._orig_gemini_model: str = config.GEMINI_CHAT_MODEL
        self._orig_ctx: int = config.LLM_CONTEXT_TOKENS

    def tearDown(self) -> None:
        config.AI_PROVIDER = self._orig_provider
        config.OLLAMA_CHAT_MODEL = self._orig_ollama_model
        config.GEMINI_CHAT_MODEL = self._orig_gemini_model
        config.LLM_CONTEXT_TOKENS = self._orig_ctx

    def test_get_llm_limits_reflects_active_provider_and_model(self) -> None:
        fake_user = AuthenticatedUser(
            user_id=uuid4(),
            access_token="token-test",
            request_id="req-limits",
        )

        config.AI_PROVIDER = "ollama"
        config.OLLAMA_CHAT_MODEL = "qwen2.5:3b"
        config.LLM_CONTEXT_TOKENS = 4096
        ollama_limits = chat_router.get_llm_limits(_user=fake_user)
        self.assertEqual(ollama_limits.provider, "ollama")
        self.assertEqual(ollama_limits.model, "qwen2.5:3b")
        self.assertEqual(ollama_limits.context_tokens, 4096)

        config.AI_PROVIDER = "gemini"
        config.GEMINI_CHAT_MODEL = "gemini-2.5-flash"
        gemini_limits = chat_router.get_llm_limits(_user=fake_user)
        self.assertEqual(gemini_limits.provider, "gemini")
        self.assertEqual(gemini_limits.model, "gemini-2.5-flash")
        self.assertEqual(gemini_limits.question_chars, config.MAX_QUESTION_CHARS)

    def test_llm_limits_route_declares_auth_dependency_and_rejects_anon(self) -> None:
        limits_route = next(
            (
                route
                for route in chat_router.router.routes
                if getattr(route, "path", None) == "/llm/limits"
            ),
            None,
        )
        self.assertIsNotNone(limits_route)
        dependant = getattr(limits_route, "dependant", None)
        dep_calls = [dep.call for dep in getattr(dependant, "dependencies", [])]
        self.assertIn(get_current_user, dep_calls)

        unauth_req = Request({"type": "http", "headers": []})
        with self.assertRaises(AppError) as ctx:
            get_current_user(unauth_req)
        self.assertEqual(ctx.exception.status_code, 401)

        authed_req = Request(
            {
                "type": "http",
                "headers": [(b"authorization", b"Bearer valid-admin-jwt")],
            }
        )
        expected_id = uuid4()
        with patch.object(security, "verify_supabase_token", return_value=expected_id):
            authed = get_current_user(authed_req)
        self.assertEqual(authed.user_id, expected_id)

    def test_ollama_generate_uses_llm_context_tokens(self) -> None:
        captured: dict[str, Any] = {}

        def fake_urlopen(req: Any, timeout: float = 0.0) -> _FakeHttpResponse:
            captured.update(json.loads(req.data.decode("utf-8")))
            return _FakeHttpResponse({"response": "ok"})

        client = OllamaClient()
        with patch.object(ollama_client, "urlopen", side_effect=fake_urlopen):
            text = client.generate("sys", "user")

        self.assertEqual(text, "ok")
        self.assertEqual(captured["options"]["num_ctx"], config.LLM_CONTEXT_TOKENS)
