from fastapi import APIRouter

from clients.ai_client import AiClient, create_ai_client
from schemas import HealthResponse

router = APIRouter()
ollama_client: AiClient = create_ai_client()


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    ollama_state = "up" if ollama_client.is_healthy() else "down"
    return HealthResponse(status="ok", ollama=ollama_state)
