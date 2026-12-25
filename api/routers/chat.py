from fastapi import APIRouter, Depends

from clients.ollama_client import OllamaClient
from clients.supabase_client import SupabaseClient
from core.config import (
    LLM_CONTEXT_TOKENS,
    MAX_QUESTION_CHARS,
    OLLAMA_CHAT_MODEL,
    RATE_LIMIT_CHAT_PER_MIN,
    RATE_LIMIT_PROCESS_PER_MIN,
)
from core.security import AuthenticatedUser, require_chat_user
from schemas import ChatRequest, ChatResponse, LlmLimits
from services.rag_service import RagChatService

router = APIRouter()
ollama_client = OllamaClient()


@router.get("/llm/limits", response_model=LlmLimits)
def get_llm_limits() -> LlmLimits:
    return LlmLimits(
        model=OLLAMA_CHAT_MODEL,
        context_tokens=LLM_CONTEXT_TOKENS,
        question_chars=MAX_QUESTION_CHARS,
        chat_per_minute=RATE_LIMIT_CHAT_PER_MIN,
        pdf_per_minute=RATE_LIMIT_PROCESS_PER_MIN,
    )


@router.post("/chat", response_model=ChatResponse)
def chat_with_document(
    payload: ChatRequest,
    user: AuthenticatedUser = Depends(require_chat_user),
) -> ChatResponse:
    supabase = SupabaseClient(access_token=user.access_token, user_id=user.user_id)
    service = RagChatService(supabase=supabase, ollama=ollama_client)
    return service.answer_question(
        document_id=payload.document_id,
        question=payload.question,
        style=payload.style,
    )
