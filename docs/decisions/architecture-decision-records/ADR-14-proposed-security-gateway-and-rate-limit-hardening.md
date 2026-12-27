# ADR-14 [PROPOSED]: Penguatan Gateway, Audit CVE Otomatis, & Rate Limiter Multi-Worker

- **ADR ID:** `ADR-14`
- **Status:** `Proposed` *(Rekomendasi Pasca-Audit `2026-12-27`)*
- **Date:** `2026-12-27`
- **Related Requirements:** `NFR-SEC-02, 06, 13, 15, 18`
- **Related Design:** [security-design.md](../../design/security-design.md), [error-handling.md](../../design/error-handling.md), [deployment-design.md](../../design/deployment-design.md)

## Context
Audit keamanan menemukan empat kesenjangan operasional:
1. `web/lib/tasks/task-gateway.ts` belum menyertakan `X-Request-ID`, `Cache-Control: no-store`, dan `Retry-After`, serta melewati `getUser()` bila env Supabase kosong (demikian pula `/api/ai/limits`).
2. `.github/workflows/ci.yml` belum menyertakan langkah `pip-audit` maupun `npm audit` (meski `RTM v2.0` sebelumnya mengeklaim `pip-audit CI` sudah aktif).
3. `api/core/security.py` memakai dictionary memori proses `_rate_buckets` yang tidak terkoordinasi antar-instans *serverless* / multi-worker.
4. `api/services/recommend_service.py` memakan `Exception` di jalur fallback tanpa mencatat log terstruktur.

## Problem
Jika deployment dipindahkan ke lingkungan produksi multi-worker/cloud 24/7, ketidaksinkronan ini mengurangi visibilitas insiden, akurasi rate limit, dan deteksi CVE dependensi.

## Decision (Proposed Hardening)
1. Terapkan perilaku `fail-closed` di `NODE_ENV === "production"` apabila `NEXT_PUBLIC_SUPABASE_URL` atau `ANON_KEY` kosong pada semua gateway API dan halaman SSR.
2. Samakan `task-gateway.ts` dengan `gateway.ts` (tambahkan `X-Request-ID`, `Cache-Control: no-store`, `Retry-After`).
3. Tambahkan job/step `pip-audit` (`api/requirements.txt`) dan `npm audit --omit=dev` di `.github/workflows/ci.yml`.
4. Tambahkan logger peringatan tanpa PII di blok `except` `recommend_service.py`, serta evaluasi backend rate-limiter bersama (Redis / PostgreSQL counter) bila menjalankan lebih dari 1 worker API.

## Alternatives Considered
Tetap memakai status quo: berisiko menunda deteksi CVE dan menyebabkan rate-limit tidak efektif pada hosting *serverless*.

## Consequences
Menyelaraskan implementasi dengan `NFR-SEC-13`, `NFR-SEC-15`, & `NFR-SEC-18` tanpa mengubah fungsionalitas antarmuka pengguna.
