from typing import Literal
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field, field_validator
from core.config import MAX_QUESTION_CHARS

ExplanationMode = Literal["santai", "analogi", "step-by-step"]


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class HealthResponse(StrictModel):
    status: Literal["ok"]
    ollama: Literal["up", "down"]


class LlmLimits(StrictModel):
    provider: Literal["ollama", "gemini"]
    model: str
    context_tokens: int
    question_chars: int
    chat_per_minute: int
    pdf_per_minute: int


class ProcessDocumentRequest(StrictModel):
    document_id: UUID
    reprocess: bool = False
    bump_version: bool = False


class ProcessDocumentResponse(StrictModel):
    document_id: UUID
    status: Literal["processing"]


class SummaryRequest(StrictModel):
    regenerate: bool = False


class SummaryPayload(StrictModel):
    summary: str = Field(min_length=1)
    key_points: list[str] = Field(min_length=1)


class SummaryResponse(StrictModel):
    status: Literal["success"]
    summary: str
    key_points: list[str]
    generated_at: str
    cached: bool


class ChatRequest(StrictModel):
    document_id: UUID
    question: str = Field(min_length=1, max_length=MAX_QUESTION_CHARS)
    style: ExplanationMode = "santai"

    @field_validator("question")
    @classmethod
    def validate_non_blank(cls, value: str) -> str:
        trimmed: str = value.strip()
        if not trimmed:
            raise ValueError("Pertanyaan tidak boleh kosong.")
        return trimmed


class SourceItem(StrictModel):
    potongan_id: UUID
    halaman: int


class ChatResponse(StrictModel):
    status: Literal["success", "insufficient_context"]
    answer: str
    sources: list[SourceItem]


QuadrantKey = Literal["DO", "DECIDE", "DELEGATE", "DELETE"]


class TaskParseRequest(StrictModel):
    text: str = Field(min_length=1, max_length=MAX_QUESTION_CHARS)
    today: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    timezone: str = Field(min_length=1, max_length=64)

    @field_validator("text")
    @classmethod
    def validate_task_text(cls, value: str) -> str:
        trimmed: str = value.strip()
        if not trimmed:
            raise ValueError("Teks tugas tidak boleh kosong.")
        return trimmed


class ParsedTaskItem(StrictModel):
    title: str = Field(min_length=1, max_length=150)
    quadrant: QuadrantKey
    deadline: str | None = None
    reason: str | None = None


class TaskParseResponse(StrictModel):
    tasks: list[ParsedTaskItem] = Field(min_length=1)


class ExtractTasksRequest(StrictModel):
    today: str | None = Field(default=None, pattern=r"^\d{4}-\d{2}-\d{2}$")
    timezone: str = Field(default="Asia/Jakarta", min_length=1, max_length=64)


class ExtractedTaskDraft(StrictModel):
    title: str = Field(min_length=1, max_length=150)
    quadrant: QuadrantKey
    deadline: str | None = None
    kind: Literal["task", "exam"] = "task"
    source_page: int = Field(ge=1, le=20)
    reason: str | None = None


class ExtractTasksResponse(StrictModel):
    document_id: UUID
    status: Literal["draft"] = "draft"
    persisted: Literal[False] = False
    items: list[ExtractedTaskDraft]
    note: str | None = None


class RecommendTaskItemInput(StrictModel):
    task_id: UUID
    title: str = Field(min_length=1, max_length=150)
    current_quadrant: QuadrantKey
    deadline: str | None = None
    estimasi_menit: int | None = Field(default=None, ge=5, le=1440)
    prerequisite_title: str | None = None
    prerequisite_done: bool = True
    status: Literal["TODO", "IN_PROGRESS"] = "TODO"


class RecommendExamInput(StrictModel):
    title: str = Field(min_length=1, max_length=150)
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    course_name: str | None = None


class TaskRecommendRequest(StrictModel):
    tasks: list[RecommendTaskItemInput] = Field(min_length=1, max_length=50)
    exams: list[RecommendExamInput] = Field(default_factory=list, max_length=30)
    today: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    timezone: str = Field(default="Asia/Jakarta", min_length=1, max_length=64)


class RecommendedTaskDraft(StrictModel):
    task_id: UUID
    recommended_quadrant: QuadrantKey
    suggested_order: int = Field(ge=1)
    reason: str = Field(min_length=1, max_length=180)


class TaskRecommendResponse(StrictModel):
    status: Literal["draft"] = "draft"
    persisted: Literal[False] = False
    source: Literal["ai", "local"] = "ai"
    recommendations: list[RecommendedTaskDraft]
    note: str | None = None
