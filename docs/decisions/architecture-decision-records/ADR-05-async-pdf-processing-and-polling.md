# ADR-05: Pemrosesan PDF Asinkron dengan Polling Supabase & Mode Sinkron Opsional (`DD-05`)

- **ADR ID:** `ADR-05` (merujuk `DD-05`)
- **Status:** `Accepted`
- **Date:** `2026-10-07` *(diperluas flag `PROCESS_PDF_SYNC` pada `2026-12-25`)*
- **Related Requirements:** `FR-DOC-06`, `FR-DOC-07`, `NFR-PERF-04`, `NFR-REL-02`
- **Related Design:** [process-design.md](../../design/process-design.md), [deployment-design.md](../../design/deployment-design.md)

## Context
Ekstraksi PyMuPDF + chunking + embedding PDF hingga `20` halaman dapat berlangsung hingga puluhan detik (`≤ 120s` pada perangkat lokal). Platform *serverless* (seperti Vercel Python) dapat menghentikan background task begitu respons HTTP selesai.

## Problem
Menahan request HTTP awal terlalu lama memicu HTTP Gateway timeout, namun worker background murni tidak menyelesaikan task di lingkungan *serverless*.

## Decision
1. Pada mode default (`PROCESS_PDF_SYNC=false`, Profil Lokal & Container/Render), `POST /documents/process` memvalidasi file lebih dulu lalu mengembalikan **`202 Accepted` (`status: "processing"`)** dan mengeksekusi embedding via FastAPI `BackgroundTasks` yang dibatasi `asyncio.Semaphore(1)`.
2. Frontend tidak memerlukan endpoint polling API khusus, melainkan melakukan polling `dokumen.status_proses` langsung ke Supabase tiap `2 detik` (maks `60` kali).
3. Variabel `PROCESS_PDF_SYNC=true` disediakan khusus untuk deployment *serverless* agar embedding diselesaikan sebelum HTTP response ditutup.

## Alternatives Considered
- **Menambah message broker Redis/Celery:** Ditolak sebagai over-engineering terhadap batasan proyek dan ruang lingkup hosting hemat biaya (`Out of Scope`).

## Consequences
- **Positif:** Nol biaya infrastruktur broker tambahan dan kompatibel baik dengan server persisten maupun fungsi serverless.
- **Negatif:** Di deployment serverless murni (`PROCESS_PDF_SYNC=true`), PDF besar tetap tunduk pada batas durasi eksekusi fungsi platform dan gateway (`65s`).
