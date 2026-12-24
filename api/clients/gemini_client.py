import json
import logging
import math
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request as UrlRequest, urlopen

import core.config as config
from core.errors import AppError

logger = logging.getLogger("pahamin.api")
_EMBED_BATCH_SIZE: int = 100


def _require_gemini_key() -> str:
    if not config.GEMINI_API_KEY:
        raise AppError(
            503,
            "UPSTREAM_UNAVAILABLE",
            "Kunci API layanan AI cloud belum dikonfigurasi.",
        )
    return config.GEMINI_API_KEY


def _normalize_vector(values: list[float]) -> list[float]:
    norm: float = math.sqrt(sum(val * val for val in values))
    if norm <= 0.0:
        return values
    return [val / norm for val in values]


def _strip_json_fence(raw_text: str) -> str:
    cleaned: str = raw_text.strip()
    if not cleaned.startswith("```"):
        return cleaned
    lines: list[str] = cleaned.splitlines()
    if len(lines) >= 2 and lines[0].startswith("```") and lines[-1].strip() == "```":
        return "\n".join(lines[1:-1]).strip()
    return cleaned


def _extract_content_parts(result: dict[str, Any]) -> list[Any]:
    candidates: Any = result.get("candidates")
    if not isinstance(candidates, list) or not candidates or not isinstance(candidates[0], dict):
        raise AppError(503, "UPSTREAM_UNAVAILABLE", "Layanan AI tidak menghasilkan respons.")
    content: Any = candidates[0].get("content")
    parts: Any = content.get("parts") if isinstance(content, dict) else None
    if not isinstance(parts, list):
        raise AppError(503, "UPSTREAM_UNAVAILABLE", "Layanan AI tidak menghasilkan respons.")
    return parts


def _extract_generated_text(result: dict[str, Any]) -> str:
    parts: list[Any] = _extract_content_parts(result)
    texts: list[str] = [
        str(part["text"])
        for part in parts
        if isinstance(part, dict)
        and not part.get("thought")
        and isinstance(part.get("text"), str)
    ]
    combined: str = "".join(texts).strip()
    if not combined:
        raise AppError(503, "UPSTREAM_UNAVAILABLE", "Layanan AI tidak menghasilkan respons.")
    return combined


def _post_gemini(path: str, payload: dict[str, Any], timeout: float) -> dict[str, Any]:
    api_key: str = _require_gemini_key()
    body: bytes = json.dumps(payload).encode("utf-8")
    req = UrlRequest(
        url=f"{config.GEMINI_API_URL}/{path.lstrip('/')}",
        data=body,
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )
    try:
        with urlopen(req, timeout=timeout) as resp:
            parsed: Any = json.loads(resp.read().decode("utf-8"))
            if isinstance(parsed, dict):
                return parsed
            raise AppError(503, "UPSTREAM_UNAVAILABLE", "Respons layanan AI tidak valid.")
    except HTTPError as exc:
        logger.warning("gemini_http_error status=%s", exc.code)
        if exc.code == 429:
            raise AppError(
                503,
                "UPSTREAM_UNAVAILABLE",
                "Batas permintaan API AI tercapai sementara, silakan coba lagi sebentar.",
            ) from exc
        raise AppError(
            503,
            "UPSTREAM_UNAVAILABLE",
            "Layanan AI cloud sedang tidak tersedia.",
        ) from exc
    except (URLError, TimeoutError, OSError, json.JSONDecodeError) as exc:
        logger.warning("gemini_request_failed error_type=%s", type(exc).__name__)
        raise AppError(
            503,
            "UPSTREAM_UNAVAILABLE",
            "Layanan AI cloud sedang tidak tersedia.",
        ) from exc


def _parse_embedding_batch(raw_embeddings: Any, expected_count: int) -> list[list[float]]:
    if not isinstance(raw_embeddings, list) or len(raw_embeddings) != expected_count:
        raise AppError(503, "UPSTREAM_UNAVAILABLE", "Gagal membuat vektor embedding.")
    vectors: list[list[float]] = []
    for item in raw_embeddings:
        values: Any = item.get("values") if isinstance(item, dict) else None
        if not isinstance(values, list) or len(values) != config.GEMINI_EMBED_DIMENSIONS:
            raise AppError(
                503,
                "UPSTREAM_UNAVAILABLE",
                "Dimensi vektor embedding tidak sesuai.",
            )
        vectors.append(_normalize_vector([float(val) for val in values]))
    return vectors


class GeminiClient:
    def is_healthy(self) -> bool:
        return bool(config.GEMINI_API_KEY and config.GEMINI_API_URL.startswith("https://"))

    def warm_up(self) -> None:
        return

    def embed(self, texts: list[str], is_query: bool) -> list[list[float]]:
        if not texts:
            return []
        task_type: str = "RETRIEVAL_QUERY" if is_query else "RETRIEVAL_DOCUMENT"
        model_ref: str = f"models/{config.GEMINI_EMBED_MODEL}"
        vectors: list[list[float]] = []
        for idx in range(0, len(texts), _EMBED_BATCH_SIZE):
            batch: list[str] = texts[idx : idx + _EMBED_BATCH_SIZE]
            requests_payload: list[dict[str, Any]] = [
                {
                    "model": model_ref,
                    "content": {"parts": [{"text": text}]},
                    "taskType": task_type,
                    "outputDimensionality": config.GEMINI_EMBED_DIMENSIONS,
                }
                for text in batch
            ]
            result: dict[str, Any] = _post_gemini(
                f"{model_ref}:batchEmbedContents",
                {"requests": requests_payload},
                timeout=config.EMBED_TIMEOUT_SECONDS,
            )
            vectors.extend(_parse_embedding_batch(result.get("embeddings"), len(batch)))
        return vectors

    def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        json_format: bool = False,
    ) -> str:
        model_ref: str = f"models/{config.GEMINI_CHAT_MODEL}"
        generation_config: dict[str, Any] = {"temperature": 0.2}
        if json_format:
            generation_config["responseMimeType"] = "application/json"
        result: dict[str, Any] = _post_gemini(
            f"{model_ref}:generateContent",
            {
                "system_instruction": {"parts": [{"text": system_prompt}]},
                "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
                "generationConfig": generation_config,
            },
            timeout=config.GENERATE_TIMEOUT_SECONDS,
        )
        text: str = _extract_generated_text(result)
        return _strip_json_fence(text) if json_format else text
