# ADR-13 [PROPOSED]: Resolusi Kontrak Endpoint `POST /tasks/confirm`

- **ADR ID:** `ADR-13`
- **Status:** `Proposed` *(Rekomendasi Pasca-Audit `2026-12-27` — Belum Diputuskan/Diimplementasikan)*
- **Date:** `2026-12-27`
- **Related Requirements:** `FR-TASK-13`, `FR-AI-01`, `BAT-06`
- **Related Design:** [api-contract.md](../../design/api-contract.md), [architecture.md](../../design/architecture.md)

## Context
Saat ini `web/app/api/tasks/confirm/route.ts` dan `useTaskDraftStore.confirmDraft()` memanggil `POST ${FASTAPI_URL}/tasks/confirm`, sementara endpoint tersebut **tidak tersedia** di `api/routers/tasks.py`. FastAPI membalas `404 Not Found` dan klien secara rutin jatuh ke fallback lokal (`useMatrixStore.addTask()`).

## Problem
Keberadaan route proxy yang selalu menghasilkan `404` menimbulkan kebingungan antara dokumentasi (`DPPL v2.0` mengeklaim endpoint sudah aktif) dan kode nyata, serta bertentangan jika FastAPI memutasi CRUD `public.tugas` secara langsung.

## Decision (Options Under Review)
Tim perlu memilih salah satu opsi resmi sebelum rilis penuh pasca-`P2`:
- **Opsi A (Direkomendasikan agar patuh batasan CRUD):** Pertahankan penyimpanan tugas `confirmDraft()` langsung via `Next.js → Supabase` (`useMatrixStore.addTask()` + Zod validation & `idempotencyKey`), hapus endpoint mati `/api/tasks/confirm/route.ts` atau jadikan handler validasi murni di Next.js Server Action tanpa memanggil FastAPI.
- **Opsi B:** Implementasikan `POST /tasks/confirm` di `api/routers/tasks.py` khusus untuk validasi aturan bisnis murni (*read-only verification* lalu kembalikan `status="ok"` agar Next.js tetap melakukan insert ke Supabase, atau kembalikan `needs_changes`).

## Alternatives Considered
- Memindahkan CRUD `INSERT tugas` sepenuhnya ke FastAPI: **Ditolak** karena melanggar constraint arsitektur inti `Next.js Frontend → Supabase`.

## Consequences
Menghilangkan lalu lintas HTTP `404` rutin pada alur konfirmasi draf tugas serta menyelaraskan kontrak API dengan implementasi aktual.
