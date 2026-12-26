import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

MAX_UPLOAD_BYTES: int = 5 * 1024 * 1024
MAX_PAGES: int = 20
CHUNK_TOKENS: int = 500
CHUNK_OVERLAP: int = 50
TOP_K: int = 5
SIMILARITY_THRESHOLD: float = float(os.getenv("SIMILARITY_THRESHOLD") or "0.65")
MIN_EXTRACTED_CHARS: int = 100
SUMMARY_DIRECT_TOKEN_LIMIT: int = 3000
MAX_DOCS_PER_USER: int = 10
MAX_QUESTION_CHARS: int = 1000
LLM_CONTEXT_TOKENS: int = 4096
RATE_LIMIT_CHAT_PER_MIN: int = 20
RATE_LIMIT_PROCESS_PER_MIN: int = 5

EMBED_TIMEOUT_SECONDS: float = 30.0
GENERATE_TIMEOUT_SECONDS: float = 60.0
SUPABASE_TIMEOUT_SECONDS: float = 10.0

INSUFFICIENT_CONTEXT_MESSAGE: str = "Informasi tersebut tidak ditemukan dalam materi."
STORAGE_BUCKET: str = os.getenv("SUPABASE_STORAGE_BUCKET") or "dokumen-pdf"

SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_ANON_KEY: str = os.getenv("SUPABASE_ANON_KEY", "")
AI_PROVIDER: str = (os.getenv("AI_PROVIDER") or "ollama").strip().lower()
OLLAMA_URL: str = (os.getenv("OLLAMA_URL") or "http://127.0.0.1:11434").rstrip("/")
OLLAMA_EMBED_MODEL: str = os.getenv("OLLAMA_EMBED_MODEL") or "nomic-embed-text"
OLLAMA_CHAT_MODEL: str = os.getenv("OLLAMA_CHAT_MODEL") or "qwen2.5:3b"
OLLAMA_KEEP_ALIVE: str = os.getenv("OLLAMA_KEEP_ALIVE") or "30m"
GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_API_URL: str = (
    os.getenv("GEMINI_API_URL") or "https://generativelanguage.googleapis.com/v1beta"
).rstrip("/")
GEMINI_EMBED_MODEL: str = (
    os.getenv("GEMINI_EMBED_MODEL") or "gemini-embedding-001"
).removeprefix("models/")
GEMINI_CHAT_MODEL: str = (
    os.getenv("GEMINI_CHAT_MODEL") or "gemini-2.5-flash"
).removeprefix("models/")
GEMINI_EMBED_DIMENSIONS: int = 768
PROCESS_PDF_SYNC: bool = os.getenv("PROCESS_PDF_SYNC", "false").lower() == "true"
ENABLE_DOCS: bool = os.getenv("ENABLE_DOCS", "false").lower() == "true"

PERMANENT_PDF_ERROR_CODES: frozenset[str] = frozenset(
    {
        "INVALID_PDF",
        "ENCRYPTED",
        "EMPTY",
        "NO_TEXT",
        "FILE_TOO_LARGE",
        "CORRUPT",
    }
)


def get_active_embedding_identity() -> tuple[str, str]:
    if AI_PROVIDER == "gemini":
        return ("gemini", GEMINI_EMBED_MODEL)
    return ("ollama", OLLAMA_EMBED_MODEL)


def validate_runtime_config() -> None:
    if SUPABASE_URL and not SUPABASE_URL.startswith("https://"):
        raise RuntimeError("SUPABASE_URL wajib menggunakan https://")
    if AI_PROVIDER not in ("ollama", "gemini"):
        raise RuntimeError("AI_PROVIDER hanya mendukung 'ollama' atau 'gemini'")
    if AI_PROVIDER == "gemini" and not GEMINI_API_URL.startswith("https://"):
        raise RuntimeError("GEMINI_API_URL wajib menggunakan https://")
