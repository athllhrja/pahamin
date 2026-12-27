# ADR-10: Kunci Transisi Pemrosesan PDF & Identitas Vektor Provider (`DD-10`)

- **ADR ID:** `ADR-10` (merujuk `DD-10`)
- **Status:** `Accepted` *(diimplementasikan pada `v1.3.0`)*
- **Date:** `2026-12-26`
- **Related Requirements:** `BR-13`, `BR-16`, `FR-DOC-08,11,16,17`, `NFR-REL-04`
- **Related Design:** [process-design.md](../../design/process-design.md), [error-handling.md](../../design/error-handling.md)

## Context
Dua klik/request `/documents/process` yang hampir bersamaan dapat memicu duplikasi chunk, dan perpindahan konfigurasi `AI_PROVIDER` (`ollama` ↔ `gemini`) menghasilkan embedding `768d` dari ruang vektor berbeda.

## Problem
Bagaimana mencegah *race condition* proses ganda PDF, membedakan kegagalan permanen (file fisik terhapus) vs sementara (dapat di-retry), serta mencegah query cosine palsu antar-model embedding.

## Decision
1. `DocumentProcessingService.prepare_processing()` mengeksekusi `claim_document_processing()` atomik dengan filter `WHERE status_proses IN (...)` (`409 DOCUMENT_ALREADY_PROCESSING` jika kalah klaim), serta menolak `retry` pada `FAILED` berkode `PERMANENT_PDF_ERROR_CODES` (`409 FILE_REUPLOAD_REQUIRED`) kecuali `bump_version=true`.
2. Kolom `dokumen.embed_provider` & `dokumen.embed_model` ditulis setiap proses selesai; `RagChatService` menolak query chat (`409 EMBED_PROVIDER_MISMATCH`) bila keduanya berbeda dengan `get_active_embedding_identity()`.

## Alternatives Considered
- **Mengizinkan `/process` ulang kapan saja atau mengabaikan perbedaan model embedding `768d`:** Ditolak karena merusak integritas potongan dan menghasilkan skor kemiripan kosinus menyesatkan.

## Consequences
- **Positif:** Nol race condition duplikat potongan dan kepastian ruang vektor konsisten.
- **Negatif / Catatan Audit:** Pada implementasi `bump_version=true` (`pdf_service.py`), kenaikan `versi` dan reset `ringkasan` dilakukan sebelum download Storage dipastikan berhasil; perbaikan atomisitas disarankan ke backlog.
