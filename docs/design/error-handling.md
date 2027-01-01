# Perancangan Penanganan Galat (*Error Handling Design*)

**ID Dokumen:** `DES-ERR-001`  
**Versi Dokumen:** `2.4.3` *(Sinkronisasi metadata dengan Dokumen Induk `DPPL.md v2.5.1`; isi teknis rinci merujuk baseline modular `v2.1.0`)*\
**Dokumen Induk Otoritatif (*Single Source of Truth*):** [DPPL.md](DPPL.md) (`v2.5.1`)\
**Peran Dokumen:** Rincian pendamping modular (*Companion Detail*); apabila terdapat perbedaan detail penanganan galat atau koreksi audit (`v2.2.0`–`v2.4.2`), **[DPPL.md](DPPL.md)** berlaku sebagai acuan otoritatif.  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Sumber Kebenaran Kode:** `api/core/errors.py`, `api/clients/*.py`, `api/services/*.py`, `web/lib/ai/gateway.ts`, `web/lib/tasks/task-gateway.ts`, `web/lib/stores/*.ts`, dan `web/lib/authApi.ts`  
**Navigasi Silang:** [DPPL.md](DPPL.md) | [architecture.md](architecture.md) | [component-design.md](component-design.md) | [database-design.md](database-design.md) | [api-contract.md](api-contract.md) | [process-design.md](process-design.md) | [security-design.md](security-design.md) | [ui-design.md](ui-design.md) | [deployment-design.md](deployment-design.md) | [SKPL.md](../requirements/SKPL.md) | [RTM](../testing/traceability-matrix.md) | [DUPL.md](../testing/DUPL.md)

---

## 1. Amplop dan Format Galat Standar

- **FastAPI dan Gerbang Layanan AI (`web/lib/ai/gateway.ts`):**
  ```json
  {
    "status": "error",
    "code": "VALIDATION_ERROR",
    "message": "Pesan bahasa Indonesia non-teknis untuk pengguna.",
    "request_id": "uuid-v4"
  }
  ```
  Disertai *header* `X-Request-ID`, `Cache-Control: no-store`, dan `Retry-After` (khusus `429`).
- **Gerbang Layanan Tugas (`web/lib/tasks/task-gateway.ts` — Catatan Audit):**
  Mengembalikan `{ "detail": "...", "issues"?: [...] }` tanpa *header* `X-Request-ID` dan `Cache-Control: no-store`.
- **Edge Functions (`backend/supabase/functions/`):**
  - `admin-pengguna`: HTTP `401/403/500`, serta HTTP `200` dengan `{ "message": "..." }` untuk validasi/bisnis (`message: null` bila sukses).
  - `hapus-akun-mandiri`: `{ "ok": false, "message": "..." }` pada HTTP `400/403/500`.

---

Konfirmasi draf mengikuti [ADR-13](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md), Opsi A. `confirmDraft()` memvalidasi draf dan memanggil `addTask()` untuk menyimpan ke Supabase dengan RLS. Kegagalan simpan ditangani pada store.

## 2. Matriks Penanganan 12 Kondisi Galat Wajib

| No | Kondisi Galat | Kode HTTP / Identifier | Perilaku Sistem dan Data | Perilaku Antarmuka ke Pengguna | Pencatatan Log Backend | Kebijakan Pengulangan (*Retry*) dan Strategi Pemulihan |
|---|---|---|---|---|---|---|
| **1** | **Input Tidak Valid** *(Skema Zod/Pydantic, judul kosong, sandi lemah, PDF > 5MB / bukan `%PDF-`)* | `422 VALIDATION_ERROR` (skema), `400 INVALID_PDF` (`ENCRYPTED`/`EMPTY`/`NO_TEXT` di basis data), `413 FILE_TOO_LARGE` | FastAPI `RequestValidationError` dan Zod `safeParse` menolak sebelum proses berlanjut. PDF cacat dihapus dari Storage (`delete_storage_file`) agar tidak ada biaya simpan. | Pesan validasi per kolom formulir atau *toast* galat jelas; dokumen gagal validasi permanen menampilkan tombol **"Unggah ulang PDF valid"**. | `logger.warning("validation_error path=%s count=%d request_id=%s")` *(tanpa payload pengguna)*. | Tidak diulang otomatis; pengguna memperbaiki input atau mengunggah berkas pengganti via `reuploadFailedDocument`. |
| **2** | **Akses Tidak Terautentikasi** *(JWT hilang, kedaluwarsa, atau dibatalkan)* | `401 AUTH_INVALID` (sesi `Supabase` tidak valid) | `web/proxy.ts`, halaman SSR (`redirect("/login")`), gerbang `getUser()`, dan FastAPI `verify_supabase_token` menolak eksekusi. `loginAdmin` gagal melakukan `signOut({scope:"local"})`. | Pengalihan ke `/login?next=...` atau pesan sesi berakhir. Pada `/admin`, ditolak dan dialihkan ke `/`. | Catat log *path*/status tanpa menyertakan token Bearer. | Pembaruan token otomatis oleh `@supabase/ssr`; bila kedaluwarsa penuh, pengguna wajib masuk ulang. |
| **3** | **Akses Ditolak** *(Origin CSRF salah, akses admin oleh pengguna biasa, non-admin memanggil Edge Function admin)* | `403 FORBIDDEN` (`CSRF`/`Edge Function`), penolakan RLS Postgres (`42501`) | `validateCsrfRequestHeaders` menolak `POST` lintas *origin*; `akses_admin()` mengembalikan `false`/`42501`; `hapus-akun-mandiri` menolak admin menghapus dirinya sendiri (`403`). | *Toast* galat akses ditolak; akses `/admin` tak sah langsung dialihkan ke `/`. | Log peringatan pada `gateway.ts` atau *server action* tanpa kredensial. | Tidak diulang; hanya akun berizin yang dapat mengeksekusi ulang. |
| **4** | **Tidak Ditemukan dan Ketidakcocokan Kepemilikan** *(Dokumen tidak ada atau milik akun lain)* | `404 NOT_FOUND` *(Penyamaran anti-enumerasi `DD-04`)* | `SupabaseClient.get_owned_document()` mengembalikan `404` identik baik saat ID tidak ada maupun milik akun lain. | *Toast* `"Dokumen tidak ditemukan"`. | `logger.warning("app_error ... code=NOT_FOUND")` | Tidak diulang; sinkronkan daftar dokumen terbaru dari basis data. |
| **5** | **Kegagalan Basis Data** *(Timeout PostgREST, constraint SQL `23505`/`P0001`/`23514`, trigger Storage)* | `503 UPSTREAM_UNAVAILABLE` (FastAPI), Kode Postgres (`23505`, `P0001`, `42501`) | `_request_json` PostgREST melempar `503` *(catatan audit: 4xx non-401/403 juga dipetakan ke 503)*. *Store* Zustand melakukan ***rollback* *state*** optimistik ke cuplikan sebelum mutasi. *Trigger* `periksa_kuota_dokumen` melempar `QUOTA_EXCEEDED`; `cegah_siklus_tugas` melempar `CYCLIC_DEPENDENCY`. | Mengembalikan kartu/dokumen/input ke posisi semula; *toast* non-teknis (`"Kuota 10 dokumen penuh"`, `"Duplikat mata kuliah"`, `"Siklus prasyarat ditolak"`). | `console.error` di *store* klien; di server bebas *dump* kueri PII. | `SupabaseClient._request_json` melakukan **1x pengulangan** pada operasi `GET`/`RPC` saat galat jaringan atau `HTTP >= 500`. |
| **6** | **Kegagalan Jaringan** *(Browser luring, `ECONNREFUSED` ke `FASTAPI_URL`)* | `503 UPSTREAM_UNAVAILABLE` (gerbang) / Fetch `TypeError` | `AbortSignal` / `fetch` menangkap kegagalan jaringan. `useRuangPahamStore` dan `useTaskDraftStore` mempertahankan teks dan berkas input pengguna agar tidak hilang. | *Toast* `"Tidak dapat terhubung ke server"` / `"Backend AI tidak dapat dijangkau"`. | `console.error` pada gerbang/*store* dengan `request_id`. | Untuk `/api/tasks/parse`, otomatis menggunakan mekanisme cadangan lokal berlabel `"Mode lokal"`; aksi lain memberi tombol coba lagi. |
| **7** | **Timeout AI** *(Ollama/Gemini > batas timeout, atau PDF macet di latar belakang)* | `503 UPSTREAM_UNAVAILABLE`, Gateway `504/503`, basis data `kode_error='TIMEOUT'` | `config.py`: *embed* `30s`, *generate* `60s`, Supabase `10s`; gerbang AI `65s`, rekomendasi `45s`, *parse* `20s`. Pekerjaan `pg_cron` ubah dokumen `PROCESSING > 10` menit menjadi `FAILED / TIMEOUT`. | *Banner* dokumen menampilkan tombol **"Coba lagi"** (berkas fisik tetap tersimpan di Storage). | `logger.warning("gemini_request_failed error_type=TimeoutError")` / `background_process_failed` | Tidak mengulang LLM berulang kali secara sinkron; pengguna dapat menekan **"Coba lagi"** (status `FAILED` sementara). |
| **8** | **Penyedia AI Tidak Tersedia** *(Ollama mati, `GEMINI_API_KEY` kosong, kuota Gemini HTTP 429)* | `503 UPSTREAM_UNAVAILABLE` (`recommend`: `200 source="local"`) | `_post_ollama` dan `_post_gemini` mengubah `HTTPError`/`URLError` menjadi `503`. `recommend_tasks_with_ai` jatuh ke `_local_fallback_recommendations()`. `/bantuan` memakai FAQ bawaan jika `/llm/limits` mati. | Pesan degradasi ramah; semua fitur CRUD non-AI, baca *cache* ringkasan, dan baca riwayat *chat* tetap 100% aktif. | `gemini_client.py` mencatat `gemini_http_error status=429`. **Gap Audit:** `recommend_service.py` blok `except Exception` belum mencatat log. | `/tasks/parse` cadangan lokal; `/tasks/recommend` cadangan lokal; fitur AI lain menunggu layanan pulih. |
| **9** | **Kegagalan Ekstraksi PDF** *(Pindai tanpa teks, terenkripsi, korupsi, kegagalan latar belakang)* | Basis data `kode_error`: `NO_TEXT`, `ENCRYPTED`, `EMPTY`, `INVALID_PDF`, `INTERNAL_ERROR` | `validate_and_extract_pages` menolak sebelum pemecahan teks. Bila gagal di latar belakang (`_embed_and_save`), `run_processing` memanggil `_mark_failed_safe` yang mengosongkan potongan (`replace_document_chunks(id, [])`). | Pembedaan *banner* UI: permanen -> `"Unggah ulang PDF valid"`, sementara -> `"Coba lagi"`. | `logger.error("background_process_failed document_id=%s code=%s request_id=%s")` | Gagal permanen wajib unggah ulang PDF valid; gagal sementara dapat diproses ulang langsung. |
| **10** | **Kegagalan Embedding dan Ketidakcocokan Penyedia** *(Dimensi bukan `768`, server embedding gagal, `AI_PROVIDER` berubah)* | `503 UPSTREAM_UNAVAILABLE`, `409 EMBED_PROVIDER_MISMATCH` | `GeminiClient._parse_embedding_batch` memeriksa dimensi `== 768`; kegagalan pada `_embed_and_save` menandai `FAILED` dan menghapus potongan parsial. Kueri *chat* saat `embed_provider`/`embed_model` berbeda ditolak `409`. | *Banner*/*chat* menampilkan instruksi **"Indeks ulang dokumen"** atau `"Coba lagi"`. | `app_error code=EMBED_PROVIDER_MISMATCH` (bebas isi teks). | Memicu `/documents/process` (`reprocess=true` / `bump_version=true`) untuk indeks ulang vektor ke penyedia baru. |
| **11** | **Modifikasi Konkuren** *(Proses PDF paralel, 2 tab ubah tugas bersamaan)* | `409 DOCUMENT_ALREADY_PROCESSING`, logis `TASK_CONFLICT` (`BR-21`) | `claim_document_processing` menggunakan filter atomik `WHERE status_proses IN (...)`. `matrix-store.ts` (`setTaskStatus`, `updateTaskDetails`) menyaring `.eq("diperbarui_pada", expectedUpdatedAt)` disertai penjaga `pendingTaskIds` klik ganda. *(Gap audit: `deleteTask` belum memakai kunci timestamp)*. | PDF paralel ditolak tanpa duplikasi *chunk*; tab kedua di Matriks di-*rollback* dan diperbarui ke *state* server terbaru dengan *toast* konflik. | `app_error` / `console.error` *state store*. | Pengguna meninjau data server terbaru sebelum mencoba ulang suntingan. |
| **12** | **Batas Laju Terlampaui** *(Melebihi `20/mnt` chat/parse atau `5/mnt` process/summary/extract/recommend)* | `429 RATE_LIMITED` + *Header* `Retry-After: <detik>` | `enforce_rate_limit()` memblokir permintaan sebelum pemanggilan AI. Pembacaan *cache* `/summary` (`regenerate=false`) dilepas dari kuota. *(Gap: `_rate_buckets` dalam memori tidak berbagi lintas *worker* *serverless*)*. | *Toast* galat menginformasikan pengguna untuk menunggu beberapa detik. | `logger.warning("app_error ... code=RATE_LIMITED")` | Menunggu `Retry-After` detik pada jendela geser `60s` lalu coba lagi. |


**Riwayat revisi terarah**

| Versi | Tanggal | Perubahan | Dasar |
|---|---|---|---|
| `2.4.3` | `2026-12-31` | Koreksi penanganan 404 dan alur penyimpanan draf. | [DOC-R05](../audit/DOC-R05-REMEDIATION-2026-12-31.md) |
