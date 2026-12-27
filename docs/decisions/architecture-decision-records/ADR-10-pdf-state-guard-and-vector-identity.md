# ADR-10: Kunci Transisi Pemrosesan PDF dan Identitas Vektor Penyedia (`DD-10`)

- **ID ADR:** `ADR-10` (merujuk `DD-10`)
- **Status:** `Accepted` *(diimplementasikan pada `v1.3.0`)*
- **Tanggal:** `2026-12-26`
- **Kebutuhan Terkait:** `BR-13`, `BR-16`, `FR-DOC-08,11,16,17`, `NFR-REL-04`
- **Perancangan Terkait:** [process-design.md](../../design/process-design.md), [error-handling.md](../../design/error-handling.md)

## Konteks
Dua klik atau permintaan `/documents/process` yang hampir bersamaan dapat memicu duplikasi potongan teks (*chunk*), dan perpindahan konfigurasi `AI_PROVIDER` (`ollama` ↔ `gemini`) menghasilkan vektor semantik (*embedding*) `768d` dari ruang vektor berbeda.

## Masalah
Bagaimana mencegah *race condition* proses ganda PDF, membedakan kegagalan permanen (berkas fisik terhapus) vs sementara (dapat diulang), serta mencegah kueri *cosine* palsu antarmodel *embedding*.

## Keputusan
1. `DocumentProcessingService.prepare_processing()` mengeksekusi `claim_document_processing()` atomik dengan filter `WHERE status_proses IN (...)` (`409 DOCUMENT_ALREADY_PROCESSING` jika kalah klaim), serta menolak pengulangan proses (*retry*) pada `FAILED` berkode `PERMANENT_PDF_ERROR_CODES` (`409 FILE_REUPLOAD_REQUIRED`) kecuali `bump_version=true`.
2. Kolom `dokumen.embed_provider` dan `dokumen.embed_model` ditulis setiap proses selesai; `RagChatService` menolak kueri *chat* (`409 EMBED_PROVIDER_MISMATCH`) bila keduanya berbeda dengan `get_active_embedding_identity()`.

## Alternatif yang Dipertimbangkan
- **Mengizinkan `/process` ulang kapan saja atau mengabaikan perbedaan model *embedding* `768d`:** Ditolak karena merusak integritas potongan dan menghasilkan skor kemiripan kosinus yang menyesatkan.

## Konsekuensi
- **Positif:** Nihil *race condition* duplikat potongan dan kepastian ruang vektor yang konsisten.
- **Negatif / Catatan Audit:** Pada implementasi `bump_version=true` (`pdf_service.py`), kenaikan `versi` dan reset `ringkasan` dilakukan sebelum unduh Storage dipastikan berhasil; perbaikan atomisitas disarankan ke *backlog*.
