# ADR-11: Pipeline RAG Ambang `0,65`, Sitasi Deterministik, dan Asistensi AI Berpola HITL (`DD-11`)

- **ID ADR:** `ADR-11` (merujuk `DD-11`)
- **Status:** `Accepted` *(diimplementasikan di `v1.0.0–v1.3.0` serta `/tasks/recommend` P2)*
- **Tanggal:** `2026-12-26`
- **Kebutuhan Terkait:** `BR-04`, `BR-15`, `FR-CHAT-03,04,07,09`, `FR-AI-01,02`, `NFR-SEC-11,19`, `NFR-REL-06`
- **Perancangan Terkait:** [process-design.md](../../design/process-design.md), [api-contract.md](../../design/api-contract.md)

## Konteks
Asisten AI PahaMIn membantu mahasiswa memahami PDF melalui tanya jawab (`RagChatService`), mengekstrak draf tugas/ujian dari silabus (`TaskExtractionService`), dan memberi rekomendasi urutan prioritas (`recommend_service.py`).

## Masalah
LLM berisiko berhalusinasi nomor halaman fiktif, merusak komitmen jadwal di Matriks tanpa kontrol pengguna, atau terseret instruksi injeksi di teks PDF.

## Keputusan
1. **RAG Ketat dan Sitasi Deterministik:** `cari_potongan()` mengambil maks `TOP_K = 5` *chunk* dan menyaring skor `< 0,65` (kecuali pengambilan sampel ikhtisar atau cadangan kata kunci terverifikasi). Bila kosong, FastAPI langsung mengembalikan `insufficient_context` tanpa memanggil LLM. Daftar `sources[]` dibangun langsung dari UUID dan halaman potongan terambil serta `_sanitize_answer_citations` menghapus rujukan halaman liar. Jalur *prompt* kuis dinonaktifkan total.
2. **Pola Keterlibatan Manusia dalam Proses (*Human-in-the-Loop* / HITL):** *Endpoint* `/tasks/parse`, `/documents/{id}/extract-tasks`, dan `/tasks/recommend` tidak pernah menulis langsung ke `public.tugas` atau `agenda_akademik`; semuanya mengembalikan DTO `status="draft", persisted=false` agar pengguna meninjau dan mengonfirmasi secara sadar.

## Alternatif yang Dipertimbangkan
- **Penyisipan otomatis hasil AI langsung ke Matriks atau membiarkan LLM menulis sumber halaman bebas:** Ditolak karena berisiko merusak jadwal nyata dan menghasilkan halusinasi sitasi (`BR-15`).

## Konsekuensi
- **Positif:** Akuntabilitas data Matriks 100% di tangan mahasiswa dan `0%` sitasi halaman di luar potongan terambil (`test_rag_pipeline.py`).
- **Negatif / Catatan Audit:** Pada `RagChatService`, `<konteks>` *chat* belum memakai *JSON-escaping* seperti `SummaryService`, dan `recommend_service.py` perlu perbaikan minor pencatatan log serta pengurutan tugas berprasyarat yang belum selesai (`BR-24`).
