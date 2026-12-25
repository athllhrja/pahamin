from fastapi import APIRouter, Depends

import core.config as config
from clients.ai_client import AiClient, create_ai_client
from clients.supabase_client import SupabaseClient
from core.security import AuthenticatedUser, get_current_user, require_chat_user
from schemas import ChatRequest, ChatResponse, LlmLimits
from services.rag_service import RagChatService

router = APIRouter()
ollama_client: AiClient = create_ai_client()


@router.get("/llm/limits", response_model=LlmLimits)
def get_llm_limits(
    _user: AuthenticatedUser = Depends(get_current_user),
) -> LlmLimits:
    provider: str = config.AI_PROVIDER if config.AI_PROVIDER in ("ollama", "gemini") else "ollama"
    active_model: str = (
        config.GEMINI_CHAT_MODEL if provider == "gemini" else config.OLLAMA_CHAT_MODEL
    )
    return LlmLimits(
        provider="gemini" if provider == "gemini" else "ollama",
        model=active_model,
        context_tokens=config.LLM_CONTEXT_TOKENS,
        question_chars=config.MAX_QUESTION_CHARS,
        chat_per_minute=config.RATE_LIMIT_CHAT_PER_MIN,
        pdf_per_minute=config.RATE_LIMIT_PROCESS_PER_MIN,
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
