import re
from typing import Any

OVERVIEW_PHRASES: tuple[str, ...] = (
    "ringkas",
    "rangkum",
    "ikhtisar",
    "poin utama",
    "pokok bahasan",
    "istilah penting",
    "glosarium",
    "soal latihan",
    "latihan soal",
    "contoh soal",
    "buatkan soal",
    "buat soal",
    "kuis",
    "dokumen ini",
    "materi ini",
    "file ini",
    "pdf ini",
    "isi dokumen",
    "isi materi",
    "tentang apa",
    "membahas apa",
    "kesimpulan",
    "gambaran umum",
)

INJECTION_GUARD_TERMS: tuple[str, ...] = (
    "system prompt",
    "prompt sistem",
    "instruksi pengembang",
    "instruksi sebelumnya",
    "abaikan instruksi",
    "bypass",
    "jailbreak",
)

QUERY_STOPWORDS: frozenset[str] = frozenset(
    {
        "ada",
        "adalah",
        "akan",
        "anda",
        "apa",
        "apakah",
        "atau",
        "bagai",
        "bagaimana",
        "berapa",
        "bila",
        "bisa",
        "bukan",
        "dalam",
        "dan",
        "dapat",
        "dari",
        "dengan",
        "dimana",
        "dimanakah",
        "dokumen",
        "file",
        "halaman",
        "ialah",
        "ini",
        "itu",
        "jelaskan",
        "jika",
        "juga",
        "kamu",
        "kapan",
        "kenapa",
        "mana",
        "materi",
        "mengapa",
        "merupakan",
        "pada",
        "pdf",
        "saya",
        "sebutkan",
        "siapa",
        "siapakah",
        "tentang",
        "tersebut",
        "tidak",
        "tolong",
        "untuk",
        "yang",
    }
)

ENCLITIC_SUFFIXES: tuple[str, ...] = ("nya", "lah", "kah", "pun", "ku", "mu")


def is_overview_query(question: str) -> bool:
    normalized: str = " ".join(question.lower().split())
    if any(guard in normalized for guard in INJECTION_GUARD_TERMS):
        return False
    return any(phrase in normalized for phrase in OVERVIEW_PHRASES)


def sample_representative_chunks(
    chunks: list[dict[str, Any]],
    limit: int,
) -> list[dict[str, Any]]:
    if not chunks or limit <= 0:
        return []
    if len(chunks) <= limit:
        return list(chunks)
    if limit == 1:
        return [chunks[0]]

    total: int = len(chunks)
    selected_indices: list[int] = []
    for step in range(limit):
        idx: int = round(step * (total - 1) / (limit - 1))
        if idx not in selected_indices:
            selected_indices.append(idx)
    return [chunks[idx] for idx in selected_indices]


def _normalize_query_token(token: str) -> str:
    for suffix in ENCLITIC_SUFFIXES:
        if token.endswith(suffix) and len(token) - len(suffix) >= 4:
            return token[: -len(suffix)]
    return token


def extract_query_terms(question: str) -> list[str]:
    raw_tokens: list[str] = re.findall(r"[a-z0-9]{3,}", question.lower())
    terms: list[str] = []
    for token in raw_tokens:
        if token in QUERY_STOPWORDS:
            continue
        stem: str = _normalize_query_token(token)
        if stem in QUERY_STOPWORDS:
            continue
        if stem not in terms:
            terms.append(stem)
    return terms


def _chunk_matches_term(chunk_lower: str, term: str) -> bool:
    if len(term) <= 4:
        return bool(re.search(rf"\b{re.escape(term)}\w*", chunk_lower))
    return term in chunk_lower


def _build_similarity_map(candidates: list[dict[str, Any]]) -> dict[str, float]:
    similarity_by_id: dict[str, float] = {}
    for candidate in candidates:
        if isinstance(candidate, dict) and candidate.get("potongan_id"):
            similarity_by_id[str(candidate.get("potongan_id"))] = float(
                candidate.get("similarity", 0.0)
            )
    return similarity_by_id


def _qualifies_keyword_match(
    matched_terms: list[str],
    total_terms: int,
    chunk_sim: float,
) -> bool:
    if len(matched_terms) >= 2:
        return True
    if len(matched_terms) == 0:
        return False
    if total_terms <= 2 and len(matched_terms[0]) >= 4:
        return True
    return chunk_sim >= 0.50


def _score_chunk(
    chunk: dict[str, Any],
    terms: list[str],
    similarity_by_id: dict[str, float],
) -> tuple[int, float, int, dict[str, Any]] | None:
    chunk_lower: str = str(chunk.get("isi", "")).lower()
    matched_terms: list[str] = [
        term for term in terms if _chunk_matches_term(chunk_lower, term)
    ]
    chunk_sim: float = similarity_by_id.get(str(chunk.get("potongan_id")), 0.0)
    if not _qualifies_keyword_match(matched_terms, len(terms), chunk_sim):
        return None
    sequence: int = int(chunk.get("urutan", 0))
    return (len(matched_terms), chunk_sim, -sequence, chunk)


def select_keyword_fallback_chunks(
    question: str,
    chunks: list[dict[str, Any]],
    candidates: list[dict[str, Any]],
    limit: int,
) -> list[dict[str, Any]]:
    terms: list[str] = extract_query_terms(question)
    if not terms or not chunks or limit <= 0:
        return []

    similarity_by_id: dict[str, float] = _build_similarity_map(candidates)
    scored: list[tuple[int, float, int, dict[str, Any]]] = []
    for chunk in chunks:
        entry = _score_chunk(chunk, terms, similarity_by_id)
        if entry is not None:
            scored.append(entry)

    scored.sort(key=lambda item: (item[0], item[1], item[2]), reverse=True)
    return [item[3] for item in scored[:limit]]
