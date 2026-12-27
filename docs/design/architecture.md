# Arsitektur Sistem PahaMIn (`Architecture Design`)

**ID Dokumen:** DES-ARC-001  
**Versi Dokumen:** 2.1.0  
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Diagram Terkait:** [system-architecture.md](../diagrams/architecture/system-architecture.md)  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Draft (Sesuai Source Code `v1.3.0` + Working Tree `P2`)

---

## 1. Gambaran Konteks Sistem (*System Context*)

PahaMIn menggunakan arsitektur **hibrida dua jalur terpisah** yang dihosting sebagai dua aplikasi utama (`web/` Next.js App Router dan `api/` FastAPI Python) dengan *Persistence & Auth Layer* tunggal pada platform Supabase (`PostgreSQL + pgvector + pg_cron`, `Auth`, `Storage`, dan `Deno Edge Functions`), serta *AI Inference Layer* yang dapat bertukar antara **Ollama (Lokal)** dan **Google Gemini API (Cloud)**.

```mermaid
flowchart TB
    subgraph ClientTier["Trust Zone 1 — Browser Klien"]
        UI["Next.js React 19 UI + Zustand Stores + Zod"]
    end

    subgraph EdgeWebTier["Trust Zone 2 — Next.js Server & SSR (Node.js)"]
        PROXY["web/proxy.ts (getClaims Auth Guard)"]
        SSR["App Router Server Components & Admin Actions"]
        GW_AI["/api/ai/* (web/lib/ai/gateway.ts)"]
        GW_TASK["/api/tasks/* (web/lib/tasks/task-gateway.ts)"]
    end

    subgraph BackendAiTier["Trust Zone 3 — FastAPI AI Backend (Python 3)"]
        FAST["FastAPI Routers (/documents, /chat, /tasks, /llm/limits, /health)"]
        SVC["Services (PDF, RAG, Extraction, Parser, Recommend)"]
        CLIENT["AiClient Protocol & SupabaseClient REST/RPC"]
    end

    subgraph SupabaseTier["Trust Zone 4 — Supabase Platform"]
        AUTH["Supabase Auth (Email/Sandi + OAuth PKCE)"]
        DB["PostgreSQL + pgvector + RLS (14 Tabel) + pg_cron"]
        STG["Private Bucket (dokumen-pdf)"]
        EF["Edge Functions (admin-pengguna, hapus-akun-mandiri)"]
    end

    subgraph AiProviderTier["Trust Zone 5 — AI Providers"]
        OLLAMA["Ollama Loopback (qwen2.5:3b + nomic-embed-text)"]
        GEMINI["Google Gemini HTTPS (gemini-2.5-flash + gemini-embedding-001)"]
    end

    UI <-->|"HTTPS Cookie SSR / WebSocket Realtime"| PROXY
    UI <-->|"CRUD Langsung + JWT RLS"| DB
    UI <-->|"Upload/Delete PDF Privat"| STG
    UI -->|"JSON + CSRF Header"| GW_AI
    UI -->|"JSON + CSRF Header"| GW_TASK
    SSR -->|"JWT + PAHAMIN_ADMIN_EMAIL + RPC"| DB
    SSR -->|"JWT + Privileged Actions"| EF
    GW_AI -->|"Bearer JWT + X-Request-ID (65s)"| FAST
    GW_TASK -->|"Bearer JWT (20s/45s)"| FAST
    FAST --> SVC --> CLIENT
    CLIENT <-->|"JWT User + PostgREST/RPC + Storage GET/DEL"| DB
    CLIENT -->|"Download PDF Terautentikasi"| STG
    CLIENT <-->|"AI_PROVIDER=ollama"| OLLAMA
    CLIENT <-->|"AI_PROVIDER=gemini (HTTPS TLS)"| GEMINI
    EF <-->|"SUPABASE_SERVICE_ROLE_KEY Terisolasi"| AUTH
    EF <-->|"Bersihkan Storage"| STG
```

---

## 2. Trust Boundaries & Kontrol Batas Kepercayaan

| Batas (*Boundary*) | Antarpihak | Mekanisme Pengamanan Aktual di Kode |
|---|---|---|
| **TB-1: Browser ↔ Next.js Gateway (`/api/ai/*`, `/api/tasks/*`)** | Browser → Server Next.js | Validasi `Origin === Host` + `Content-Type: application/json` (`validateCsrfRequestHeaders` di `web/lib/ai/csrf.ts`), cookie SSR `httpOnly` (`@supabase/ssr`), dan verifikasi `supabase.auth.getUser()`. *(Catatan audit: `/api/ai/limits` & `task-gateway.ts` melewati `getUser()` apabila env Supabase kosong)*. |
| **TB-2: Browser/Gateway ↔ Supabase Data & Storage** | Browser / Server → PostgreSQL & Storage | JWT user + `public.sesi_aktif()` + RLS ketat pada seluruh **14 tabel** (termasuk `pengaturan_sistem` read-only) dan bucket `dokumen-pdf`. Tidak ada `SUPABASE_SERVICE_ROLE_KEY` di `web/` atau `api/`. |
| **TB-3: Next.js Server ↔ FastAPI (`api/`)** | Route Handler Next.js → FastAPI | Browser **tidak pernah** memanggil FastAPI langsung (`DD-01`). Next.js mengirim `Authorization: Bearer <user JWT>` (dan `X-Request-ID` pada `gateway.ts`) ke `FASTAPI_URL`. FastAPI memverifikasi ulang JWT terhadap `/auth/v1/user` (`verify_supabase_token`). |
| **TB-4: FastAPI ↔ AI Provider (`Ollama` / `Gemini`)** | Backend AI → Model LLM & Embedding | Abstraksi `AiClient` (`api/clients/ai_client.py`). Konteks PDF berada di dalam tag `<konteks>` / `<data>`, dikecualikan dari eksekusi instruksi sistem, dan disanitasi ulang sebelum disimpan/dikembalikan ke UI. |
| **TB-5: Next.js Admin/Profile ↔ Edge Functions** | Server Action → Edge Function Deno | Hanya `/admin` (`admin-pengguna`) dan aksi hapus akun mandiri (`/profile` → `hapus-akun-mandiri`) yang memanggil Edge Function terisolasi yang memegang `SUPABASE_SERVICE_ROLE_KEY`. |
| **TB-6: Panel Admin (`/admin`) ↔ Data Pribadi Mahasiswa** | Admin Actions → RPC SQL | Terpisah cookie `pahamin-admin` (`path=/`, `httpOnly`, `sameSite=strict`), rate limiter `5/15m`, cek `PAHAMIN_ADMIN_EMAIL` + RPC `akses_admin()`. Tidak ada kueri admin yang membaca isi PDF, potongan vektor, riwayat chat, atau tugas mahasiswa. |

---

## 3. Aliran Data Utama (*Data Flow*)

1. **Alur CRUD Terstruktur (Matriks, Akademik, Kalender, Notifikasi, Profil, Umpan Balik):** Browser memanggil komponen Client/Store Zustand → optimistik update UI → `@supabase/ssr` `createClient()` langsung ke PostgREST/Realtime Supabase (`HTTPS + JWT`) → RLS memvalidasi kepemilikan + trigger DB menjaga konsistensi (`selaraskan_status_tugas`, `cegah_siklus_tugas`, `catat_waktu_perubahan`).
2. **Alur Pemrosesan Dokumen PDF (`Ruang Paham`):** Browser cek persetujuan Cloud AI (jika `gemini`) → `INSERT` baris `dokumen` (`periksa_kuota_dokumen` cek maks 10 aktif / 30 total) → upload biner ke Storage `dokumen-pdf/{user_id}/{dokumen_id}.pdf` → `POST /api/ai/process` → FastAPI `POST /documents/process` → `prepare_processing` unduh PDF via Storage REST memakai JWT pemilik + validasi `%PDF-` / enkripsi / halaman / minimal 100 char → `BackgroundTasks` (atau sinkron jika `PROCESS_PDF_SYNC=true`) chunking per halaman + embedding `768d` → simpan `potongan_dokumen` → `status_proses = 'READY'` + catat `embed_provider`/`embed_model`. Browser memantau perubahan via polling tiap `2 detik`.
3. **Alur RAG & Asistensi AI (`chat`, `summary`, `extract-tasks`, `parse`, `recommend`):** Browser memanggil Next.js Gateway (`/api/ai/*` atau `/api/tasks/*`) → Gateway validasi CSRF & Zod & JWT → teruskan ke FastAPI → FastAPI validasi Pydantic `StrictModel` + Rate Limit → ambil data pemilik (`dokumen`/`potongan_dokumen`) atau terima DTO tugas aktif → panggil `AiClient` → validasi/sanitasi output + simpan histori chat (jika `/chat`) / cache ringkasan (jika `/summary`) / kembalikan `persisted=false` DTO draf (*Human-in-the-Loop*).

---

## 4. Failure Boundaries & Ketahanan Layanan

| Titik Kegagalan (*Failure Point*) | Dampak Sistem | Batas Isolasi (*Blast Radius*) |
|---|---|---|
| **Ollama / Gemini Mati atau Timeout** | `/documents/process`, `/summary` (non-cache), `/chat`, `/extract-tasks`, & LLM parser mengembalikan `503 UPSTREAM_UNAVAILABLE`. | **Terkendali:** Seluruh CRUD Matriks, Akademik, Kalender, Profil, baca ringkasan cache, baca histori chat, parsing tugas fallback lokal (`"Mode lokal"`), & rekomendasi fallback lokal tetap beroperasi 100%. |
| **FastAPI Backend Tidak Berjalan (`ECONNREFUSED`)** | Gateway `/api/ai/*` & `/api/tasks/*` gagal menjangkau `FASTAPI_URL`. | `/api/tasks/parse`, `/api/tasks/confirm`, & `/api/ai/limits` menyediakan degradasi aman; Matriks, Kalender, Profil, & Admin non-LLM tetap berfungsi. |
| **Supabase Database / Storage Tidak Terjangkau** | Auth SSR & mutasi DB gagal; store Zustand menjalankan optimistik **rollback** otomatis. | Browser tetap menampilkan state sebelum gagal + toast kesalahan non-teknis tanpa menulis data korup. *(SSR fallback ke demo hanya bila env var tidak terdefinisi)*. |
| **Kegagalan di Tengah Background Embed PDF** | `DocumentProcessingService.run_processing` menangkap `AppError`/`Exception`. | `replace_document_chunks(id, [])` menghapus seluruh potongan parsial dan menandai dokumen `FAILED` (`INTERNAL_ERROR` / kode aman). `0` dokumen berpotensi menjadi `READY` setengah jadi. |
| **Konflik Edit Tugas Paralel (2 Tab)** | Pembaruan ke-2 menemukan `diperbarui_pada` di DB sudah berubah. | `runTaskMutationWithLock` menolak pembaruan, memicu reload baris terbaru, dan menjaga perubahan sesi pertama tetap aman (`BR-21`). |
