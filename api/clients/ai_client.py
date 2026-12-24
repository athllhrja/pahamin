from typing import Protocol

import core.config as config
from clients.gemini_client import GeminiClient
from clients.ollama_client import OllamaClient


class AiClient(Protocol):
    def is_healthy(self) -> bool: ...

    def warm_up(self) -> None: ...

    def embed(self, texts: list[str], is_query: bool) -> list[list[float]]: ...

    def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        json_format: bool = False,
    ) -> str: ...


def create_ai_client() -> AiClient:
    if config.AI_PROVIDER == "gemini":
        return GeminiClient()
    if config.AI_PROVIDER == "ollama":
        return OllamaClient()
    raise RuntimeError(f"AI_PROVIDER tidak dikenali: {config.AI_PROVIDER}")
