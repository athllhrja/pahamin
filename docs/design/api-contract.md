# Kontrak Antarmuka API PahaMIn (*API Contract*)

**ID Dokumen:** `DES-API-001`  
**Versi Dokumen:** `2.4.2` *(Sinkronisasi metadata dengan Dokumen Induk `DPPL.md v2.4.2`; isi teknis rinci merujuk baseline modular `v2.1.0`)*  
**Dokumen Induk Otoritatif (*Single Source of Truth*):** [DPPL.md](DPPL.md) (`v2.4.2`)  
**Peran Dokumen:** Rincian pendamping modular (*Companion Detail*); apabila terdapat perbedaan detail kontrak atau koreksi audit (`v2.2.0`–`v2.4.2` serta resolusi `ADR-13` `Accepted` Opsi A untuk konfirmasi draf tugas), **[DPPL.md](DPPL.md)** berlaku sebagai acuan otoritatif.
**Terakhir Diperbarui:** `2027-01-01`
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Sumber Kebenaran Kode:** `api/routers/*.py`, `api/schemas.py`, `web/app/api/**`, `web/lib/ai/gateway.ts`, `web/lib/tasks/task-gateway.ts`, `backend/supabase/functions/*/index.ts`, dan `backend/supabase/migrations/*.sql`  
**Navigasi Silang:** [DPPL.md](DPPL.md) | [architecture.md](architecture.md) | [component-design.md](component-design.md) | [database-design.md](database-design.md) | [process-design.md](process-design.md) | [security-design.md](security-design.md) | [ui-design.md](ui-design.md) | [error-handling.md](error-handling.md) | [deployment-design.md](deployment-design.md) | [SKPL.md](../requirements/SKPL.md) | [RTM](../testing/traceability-matrix.md) | [DUPL.md](../testing/DUPL.md)

---

## 1. Konvensi dan Header Lintas-Layanan

1. **Pola Gerbang Layanan (`DD-01`):** Browser memanggil `/api/ai/*` atau `/api/tasks/*` di Next.js dengan *cookie* SSR, `Content-Type: application/json`, dan `Origin` *same-origin*. Browser **tidak** memanggil FastAPI secara langsung.
2. **Autentikasi dan Skema FastAPI:** Seluruh *endpoint* FastAPI (kecuali `GET /health`) mewajibkan `Authorization: Bearer <Supabase JWT>` dan memvalidasi *payload* JSON melalui Pydantic `StrictModel` (`extra="forbid"`, penamaan *field* `snake_case`).
3. **Asimetri Gerbang (`gateway.ts` vs `task-gateway.ts` — Temuan Audit):**
   - `web/lib/ai/gateway.ts` (`/api/ai/*`, *timeout* `65.000 ms`): menghasilkan dan meneruskan `X-Request-ID`, `Retry-After`, serta `Cache-Control: no-store`; mengembalikan amplop `{ status: "error", code, message, request_id }`; wajib konfigurasi env Supabase dan bawaan `FASTAPI_URL` `http://127.0.0.1:8000`.
   - `web/lib/tasks/task-gateway.ts` (`/api/tasks/*`, *timeout* `20.000 ms` *parse* dan `45.000 ms` *recommend*): mewajibkan `FASTAPI_URL` eksplisit; melewatkan `getUser()` jika env Supabase kosong; mengembalikan `{ detail, issues? }` tanpa `X-Request-ID`, `Cache-Control: no-store`, atau `Retry-After`.

---

## 2. Katalog Endpoint FastAPI (`api/`)

### 2.1 `GET /health`
- **Tujuan:** Pengecekan kesehatan server FastAPI dan penyedia AI aktif (`Ollama`/`Gemini`) tanpa memverifikasi sesi.
- **Auth / Authorization:** Publik (non-sensitif).
- **Request / Response (`HealthResponse`, `200 OK`):**
  ```json
  { "status": "ok", "ollama": "up" }
  ```
  Nilai `ollama`: `"up"` | `"down"` *(di-reuse untuk status `GeminiClient.is_healthy()` juga)*.
- **FR / Komponen:** Ops / `api/routers/health.py`.

### 2.2 `GET /llm/limits`
- **Tujuan:** Mengembalikan identitas penyedia AI aktif, model, kapasitas konteks, batas karakter, dan kuota pembatas laju permintaan (`FR-ADM-02`, `FR-PRIV-03`).
- **Auth / Header:** `Authorization: Bearer <JWT>`, opsional `X-Request-ID`.
- **Pembatas Laju:** Tidak dibatasi *bucket* pembatas laju permintaan.
- **Response (`LlmLimits`, `200 OK`):**
  ```json
  {
    "provider": "ollama",
    "model": "qwen2.5:3b",
    "context_tokens": 4096,
    "question_chars": 1000,
    "chat_per_minute": 20,
    "pdf_per_minute": 5
  }
  ```
- **Error:** `401 AUTH_INVALID`. **FR / Komponen:** `FR-ADM-02`, `FR-PRIV-03` / `api/routers/chat.py`, `web/app/api/ai/limits/route.ts`.

### 2.3 `POST /documents/process`
- **Tujuan:** Memvalidasi biner PDF dari Storage, mengunci status dokumen (`PROCESSING`), lalu mengekstrak dan menanam *embedding* `768d` (asinkron `202` atau sinkron jika `PROCESS_PDF_SYNC=true`).
- **Auth / Pembatas Laju:** `Authorization: Bearer <JWT>`, `require_process_user` (**5/menit** per `user_id`).
- **Permintaan (`ProcessDocumentRequest`):** `{ "document_id": "UUID", "reprocess": false, "bump_version": false }` *(P2 menambah `bump_version`)*.
- **Respons (`ProcessDocumentResponse`, `202 Accepted`):** `{ "document_id": "UUID", "status": "processing" }`.
- **Validasi dan Galat:**
  - `400 INVALID_PDF` (HTTP seragam untuk bukan `%PDF-`, rusak, terenkripsi, kosong, `< 100` char — sementara basis data `dokumen.kode_error` mencatat kode granular `ENCRYPTED`/`EMPTY`/`NO_TEXT`/`INVALID_PDF`).
  - `401 AUTH_INVALID`, `404 NOT_FOUND` (dokumen/berkas tidak ada atau milik pengguna lain).
  - `409 DOCUMENT_ARCHIVED` | `DOCUMENT_ALREADY_PROCESSING` | `FILE_REUPLOAD_REQUIRED`.
  - `413 FILE_TOO_LARGE` (`> 5 MB`), `422 VALIDATION_ERROR`, `429 RATE_LIMITED` + `Retry-After`, `503 UPSTREAM_UNAVAILABLE`.
- **FR / Komponen:** `FR-DOC-02..08, 11, 15..17` / `DocumentProcessingService`.

### 2.4 `POST /documents/{document_id}/summary`
- **Tujuan:** Mengembalikan ringkasan ter-*cache* secara instan tanpa memotong kuota pembatas laju, atau membangkitkan/meregenerasi ringkasan aman injeksi.
- **Auth / Pembatas Laju:** `get_current_user` JWT; pembatas laju **`summary` (`5/menit`)** ditegakkan di dalam `SummaryService.get_summary()` **hanya saat *cache miss* / `regenerate=true`**.
- **Path / Body:** `document_id: UUID`; body opsional (`SummaryRequest`): `{ "regenerate": false }`.
- **Response (`SummaryResponse`, `200 OK`):**
  ```json
  {
    "status": "success",
    "summary": "Ringkasan materi...",
    "key_points": ["Poin kunci 1", "Poin kunci 2"],
    "generated_at": "2026-12-27T08:00:00+00:00",
    "cached": false
  }
  ```
- **Error:** `401 AUTH_INVALID`, `404 NOT_FOUND`, `409 DOCUMENT_NOT_READY` | `DOCUMENT_ARCHIVED`, `422 VALIDATION_ERROR`, `429 RATE_LIMITED`, `500 INTERNAL_ERROR` (gagal JSON 2x), `503 UPSTREAM_UNAVAILABLE`.
- **FR / Komponen:** `FR-SUM-01..05` / `SummaryService`.

### 2.5 `POST /documents/{document_id}/extract-tasks`
- **Tujuan:** Mengekstrak draf tugas dan jadwal ujian eksplisit dari maks `16` potongan pertama dokumen berstatus `READY` (maks `20` item draf HITL).
- **Auth / Pembatas Laju:** `get_current_user` JWT + `enforce_rate_limit("extract", ..., 5)` di dalam `TaskExtractionService`.
- **Path / Body:** `document_id: UUID`; body opsional (`ExtractTasksRequest`): `{ "today": "2026-12-27", "timezone": "Asia/Jakarta" }`.
- **Response (`ExtractTasksResponse`, `200 OK`):**
  ```json
  {
    "document_id": "UUID",
    "status": "draft",
    "persisted": false,
    "items": [
      {
        "title": "Kumpulkan Laporan Basis Data",
        "quadrant": "DO",
        "deadline": "2026-12-30",
        "kind": "task",
        "source_page": 2,
        "reason": "Tercantum tenggat pengumpulan."
      }
    ],
    "note": null
  }
  ```
- **Error:** `401`, `404`, `409 DOCUMENT_NOT_READY` | `DOCUMENT_ARCHIVED`, `422`, `429 RATE_LIMITED`, `500 INTERNAL_ERROR`, `503 UPSTREAM_UNAVAILABLE`.
- **FR / Komponen:** `FR-AI-01` / `TaskExtractionService`.

### 2.6 `POST /chat`
- **Tujuan:** Menjawab pertanyaan pembelajaran berbasis RAG terhadap satu dokumen aktif yang `READY`, tidak diarsipkan, dan cocok penyedia *embedding*-nya (`BR-16`).
- **Auth / Pembatas Laju:** `require_chat_user` (**20/menit** per pengguna).
- **Request (`ChatRequest`):** `{ "document_id": "UUID", "question": "1..1000 char non-blank", "style": "santai|analogi|step-by-step" }`.
- **Response (`ChatResponse`, `200 OK`):**
  ```json
  {
    "status": "success",
    "answer": "Penjelasan berbasis materi pada Halaman 3.",
    "sources": [{ "potongan_id": "UUID", "halaman": 3 }]
  }
  ```
  Jika tidak ada konteks relevan: `status: "insufficient_context"`, `answer: "Informasi tersebut tidak ditemukan dalam materi."`, `sources: []`.
- **Error:** `401`, `404`, `409 DOCUMENT_NOT_READY` | `DOCUMENT_ARCHIVED` | `EMBED_PROVIDER_MISMATCH`, `422`, `429`, `503`.
- **FR / Komponen:** `FR-CHAT-01..09`, `BR-04,16` / `RagChatService`.

### 2.7 `POST /tasks/parse`
- **Tujuan:** Memilah kalimat bahasa natural menjadi draf tugas terstruktur (`ParsedTaskItem[]`).
- **Auth / Rate Limit:** `require_chat_user` (**20/menit** per user — *catatan audit: memakai kuota chat 20/mnt, bukan 5/mnt*).
- **Request (`TaskParseRequest`):** `{ "text": "1..1000 non-blank", "today": "YYYY-MM-DD", "timezone": "Asia/Jakarta" }`.
- **Response (`TaskParseResponse`, `200 OK`):** `{ "tasks": [{ "title": "...", "quadrant": "DECIDE", "deadline": "YYYY-MM-DD"|null, "reason": "..." }] }`.
- **Error:** `401`, `422`, `429`, `503 UPSTREAM_UNAVAILABLE` (Next.js fallback ke `parseTasksLocally`).
- **FR / Komponen:** `FR-TASK-13` / `api/routers/tasks.py`.

### 2.8 `POST /tasks/recommend` *(Paket P2)*
- **Tujuan:** Menganalisis maksimal `50` tugas aktif dan `30` jadwal ujian untuk memberi rekomendasi urutan serta penyesuaian kuadran (*Human-in-the-Loop*, `persisted=false`).
- **Auth / Pembatas Laju:** `require_recommend_user` (**5/menit** per pengguna).
- **Request (`TaskRecommendRequest`):** `tasks` (`1..50`: `task_id`, `title`, `current_quadrant`, `deadline?`, `estimasi_menit?` `5..1440`, `prerequisite_title?`, `prerequisite_done?`, `status?: "TODO"|"IN_PROGRESS"`), `exams` (`0..30`), `today`, `timezone`.
- **Response (`TaskRecommendResponse`, `200 OK`):** `{ "status": "draft", "persisted": false, "source": "ai"|"local", "recommendations": [...], "note": "..." }`.
- **Catatan Audit (`BR-24`):** Jika panggilan LLM gagal/JSON rusak, fungsi mengembalikan `200 OK` dengan `source="local"` (tidak melempar 503).
- **FR / Komponen:** `FR-AI-02` / `recommend_service.py`.

### 2.9 `[Removed — ADR-13 Accepted (Opsi A)] POST /tasks/confirm`
- **Status Implementasi Aktual (`2026-12-30`):** Sesuai `ADR-13` (`Accepted`, Opsi A), rute *proxy* mati `web/app/api/tasks/confirm/route.ts` dan panggilan HTTP `fetch("/api/tasks/confirm")` telah dihapus. Konfirmasi draf tugas berjalan langsung melalui jalur resmi `useTaskDraftStore.confirmDraft()` (validasi Zod `confirmTasksRequestSchema`) → `useMatrixStore.addTask()` (`Next.js → Supabase`, RLS aktif) dengan idempotensi `clientId` (`tugas_id`, penanganan `23505`), penghentian aman `cancelConfirming()`, dan sinkronisasi `syncTaskLinks()`.

---

## 3. Ringkasan Penangan Rute Next.js (`web/app/`)

| Rute | Auth dan CSRF | Target Backend | Timeout | Keterangan |
|---|---|---|---|---|
| `GET /auth/callback` | Publik PKCE `code` | Supabase Auth + `profil_pengguna` `UPDATE` | Bawaan | Pengalihan aman `resolveSafeRedirectPath(next)` |
| `GET /api/ai/limits` | `getUser()` (kecuali env kosong) | `GET /llm/limits` | `4s` | *Fallback* bawaan `{provider:"ollama"}`; `Cache-Control: no-store` |
| `POST /api/ai/process` | CSRF + `getUser()` | `POST /documents/process` | `65s` | Zod `processDocumentSchema` (`bump_version`) |
| `POST /api/ai/summary/[document_id]` | CSRF + `getUser()` | `POST /documents/{id}/summary` | `65s` | Validasi path UUID; *body* kosong diizinkan |
| `POST /api/ai/extract-tasks/[document_id]` | CSRF + `getUser()` | `POST /documents/{id}/extract-tasks` | `65s` | Validasi path UUID; *body* kosong diizinkan |
| `POST /api/ai/chat` | CSRF + `getUser()` | `POST /chat` | `65s` | Zod `chatRequestSchema` (`1..1000` char) |
| `POST /api/tasks/parse` | CSRF + `getUser()`* | `POST /tasks/parse` | `20s` | *Lewati auth bila env Supabase kosong |
| `POST /api/tasks/recommend` | CSRF + `getUser()`* | `POST /tasks/recommend` | `45s` | Paket `P2` *(rute `/api/tasks/confirm` dihapus per `ADR-13` Opsi A)* |

---

## 4. Supabase Edge Functions dan RPC SQL

### 4.1 Edge Functions (`backend/supabase/functions/`)
1. **`POST /functions/v1/admin-pengguna`:** Auth `Bearer JWT` -> cek `getUser()` (`401`) dan RPC `akses_admin()` (`403`). *Payload* diskriminasi: `action="create"` (`fullName`, `email`, `password` memenuhi `BR-19`) atau `action="delete"` (`id` UUID; tolak hapus diri sendiri/sesama admin dan tolak jika memiliki objek *bucket* `dokumen-pdf`). **Catatan Audit:** Kegagalan validasi Zod atau aturan bisnis mengembalikan **HTTP `200`** dengan `{ "message": "..." }` (sukses: `{ "message": null }`).
2. **`POST /functions/v1/hapus-akun-mandiri`:** Auth `Bearer JWT` -> cek `getUser()` dan `sesi_aktif()` (`401`), validasi `{ "confirmation": "HAPUS AKUN" }` (`400`), tolak akun admin (`403`), hapus loop objek *bucket* `dokumen-pdf/{user_id}/*` (`500` jika gagal), lalu `auth.admin.deleteUser(user.id)` -> `200 { "ok": true, "message": null }`.

### 4.2 Fungsi RPC PostgreSQL (`SECURITY DEFINER` / `INVOKER`)
| Nama RPC | Akses | Parameter dan Keluaran | Keterangan |
|---|---|---|---|
| `cari_potongan(p_dokumen_id, p_embedding, p_limit)` | `authenticated` (`INVOKER`) | `potongan_id`, `halaman`, `isi`, `similarity` (maks 5) | Dipanggil FastAPI `SupabaseClient.search_similar_chunks()` |
| `akses_admin()` | `authenticated` (`DEFINER`) | `boolean` | Verifikasi `sesi_aktif()` dan keanggotaan `admin_pahamin` |
| `ringkasan_admin()` | `authenticated` (`DEFINER`) | `jsonb {pengguna, tugas, selesai, pdfSiap, pdfGagal, bugTerbuka}` | Cek `akses_admin()`, selain itu SQL `42501` |
| `pengguna_admin(p_cari, p_offset)` | `authenticated` (`DEFINER`) | Tabel `(id, nama, email, terdaftar, tugas, dokumen, isAdmin)` limit `21` | `21` baris dipakai Next.js untuk mendeteksi `hasNextPage` (`PAGE_SIZE = 20`) |
| `umpan_balik_admin(p_jenis, p_tanggal, p_offset)` | `authenticated` (`DEFINER`) | Tabel `(id, jenis, isi, status, dibuat_pada)` limit `21` | Filter `jenis` dan tanggal `Asia/Jakarta` |
| `ubah_status_admin(p_id, p_status)` | `authenticated` (`DEFINER`) | `void` | Memperbarui `umpan_balik.status` (`baru`/`diproses`/`selesai`) |
| `monitoring_admin()` | `authenticated` (`DEFINER`) | `jsonb {pdfErrors, totalChat, insufficientChat, totalUkuranPdf, totalPotongan}` | Cek `akses_admin()` (`42501`); rincian `kode_error` PDF `FAILED` dan rasio *chat* |
| `status_maintenance()` | `anon`, `authenticated` (`DEFINER`) | `jsonb {aktif, pesan, diperbarui_pada}` | Dibaca `web/proxy.ts` (*cache* TTL `10s`) dan `/maintenance` |
| `ubah_maintenance_admin(p_aktif, p_pesan)` | `authenticated` (`DEFINER`) | `jsonb {aktif, pesan, diperbarui_pada}` | Cek `akses_admin()` (`42501`); validasi pesan `<= 500` non-spasi |
