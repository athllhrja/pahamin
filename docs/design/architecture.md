# Arsitektur Sistem PahaMIn (*Architecture Design*)

**ID Dokumen:** `DES-ARC-001`  
**Versi Dokumen:** `2.5.1` *(Sinkronisasi remediasi `AUD-01` pada `TB-1`/`TB-6` dengan Dokumen Induk `DPPL.md v2.5.2`)*\
**Dokumen Induk Otoritatif (*Single Source of Truth*):** [DPPL.md](DPPL.md) (`v2.5.2`)\
**Peran Dokumen:** Rincian pendamping modular (*Companion Detail*); apabila terdapat perbedaan detail arsitektur, DFD, atau koreksi audit (`v2.2.0`–`v2.5.1`), **[DPPL.md](DPPL.md)** berlaku sebagai acuan otoritatif.\
**Diagram Terkait:** [system-architecture.md](../diagrams/architecture/system-architecture.md)
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Navigasi Silang:** [DPPL.md](DPPL.md) | [component-design.md](component-design.md) | [database-design.md](database-design.md) | [api-contract.md](api-contract.md) | [process-design.md](process-design.md) | [security-design.md](security-design.md) | [ui-design.md](ui-design.md) | [error-handling.md](error-handling.md) | [deployment-design.md](deployment-design.md) | [SKPL.md](../requirements/SKPL.md) | [RTM](../testing/traceability-matrix.md) | [DUPL.md](../testing/DUPL.md)

---

## 1. Gambaran Konteks Sistem (*System Context*)

PahaMIn terdiri atas dua aplikasi utama: frontend Next.js di `web/` dan backend AI FastAPI di `api/`. Keduanya menggunakan Supabase untuk autentikasi dan penyimpanan data (`PostgreSQL + pgvector + pg_cron`, `Auth`, `Storage`, dan `Deno Edge Functions`). Backend dapat mengirim permintaan AI ke **Ollama (Lokal)** atau **Google Gemini API (Cloud)**. Diagram berikut menunjukkan hubungan antarkomponen dan batas aksesnya.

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

## 2. Batas Kepercayaan (*Trust Boundaries*) dan Kontrol Keamanan

| Batas (*Boundary*) | Antarpihak | Mekanisme Pengamanan Aktual di Kode |
|---|---|---|
| **TB-1: Browser ↔ Gerbang Layanan Next.js (`/api/ai/*`, `/api/tasks/*`)** | Browser → Server Next.js | Validasi `Origin === Host` dan `Content-Type: application/json` (`validateCsrfRequestHeaders` di `web/lib/ai/csrf.ts`), *cookie* sesi SSR pengguna biasa (`@supabase/ssr`; **catatan `AUD-01`:** konfigurasi aktual tidak menetapkan `httpOnly: true`, default `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, `Secure` belum ditetapkan eksplisit, *header* *runtime* hosting belum diverifikasi), serta verifikasi `supabase.auth.getUser()`. *(Catatan audit: `/api/ai/limits` dan `task-gateway.ts` melewati `getUser()` apabila env Supabase kosong)*. |
| **TB-2: Browser/Gateway ↔ Data dan Storage Supabase** | Browser / Server → PostgreSQL dan Storage | JWT pengguna, `public.sesi_aktif()`, dan RLS ketat pada seluruh **14 tabel** (termasuk `pengaturan_sistem` baca-saja) serta bucket `dokumen-pdf`. Tidak ada `SUPABASE_SERVICE_ROLE_KEY` di `web/` atau `api/`. |
| **TB-3: Server Next.js ↔ FastAPI (`api/`)** | Penangan Rute Next.js → FastAPI | Browser **tidak pernah** memanggil FastAPI langsung (`DD-01`). Next.js mengirim `Authorization: Bearer <user JWT>` (dan `X-Request-ID` pada `gateway.ts`) ke `FASTAPI_URL`. FastAPI memverifikasi ulang JWT terhadap `/auth/v1/user` (`verify_supabase_token`). |
| **TB-4: FastAPI ↔ Penyedia AI (`Ollama` / `Gemini`)** | Backend AI → Model LLM dan Embedding | Abstraksi `AiClient` (`api/clients/ai_client.py`). Konteks PDF berada di dalam tag `<konteks>` / `<data>`, dikecualikan dari eksekusi instruksi sistem, dan disanitasi ulang sebelum disimpan atau dikembalikan ke antarmuka pengguna. |
| **TB-5: Next.js Admin/Profil ↔ Edge Functions** | Server Action → Edge Function Deno | Hanya `/admin` (`admin-pengguna`) dan aksi hapus akun mandiri (`/profile` → `hapus-akun-mandiri`) yang memanggil Edge Function terisolasi yang memegang `SUPABASE_SERVICE_ROLE_KEY`. |
| **TB-6: Panel Admin (`/admin`) ↔ Data Pribadi Mahasiswa** | Admin Actions → RPC SQL | Terpisah *cookie* admin `pahamin-admin` (`httpOnly: true`, `sameSite=strict`, `path=/`, `secure: true` saat `NODE_ENV=production`, `maxAge=session.expires_in`; berbeda dari cookie sesi `@supabase/ssr` pengguna biasa maupun cookie demo lokal `pahamin-admin-demo`), pembatas laju `5/15m`, cek `PAHAMIN_ADMIN_EMAIL`, dan RPC `akses_admin()`. Tidak ada kueri admin yang membaca isi PDF, potongan vektor, riwayat *chat*, atau tugas mahasiswa. |

---

## 3. Aliran Data Utama (*Data Flow*)

1. **Alur data aplikasi (Matriks, Akademik, Kalender, Notifikasi, Profil, Umpan Balik):** Browser mengirim perubahan melalui komponen dan *store* Zustand. Antarmuka diperbarui lebih dahulu (*optimistic update*), lalu `@supabase/ssr` `createClient()` menyimpan perubahan langsung ke PostgREST/Realtime Supabase (`HTTPS + JWT`). RLS memvalidasi kepemilikan dan *trigger* basis data menjaga konsistensi (`selaraskan_status_tugas`, `cegah_siklus_tugas`, `catat_waktu_perubahan`).
2. **Alur pemrosesan PDF (`Ruang Paham`):** Jika memakai Gemini, browser lebih dahulu memeriksa persetujuan *Cloud AI* pada UI *(pemeriksaan di server belum tersedia; lihat [AUD-03](../audit/AUD-03-follow-up.md))*. Sistem membuat baris `dokumen` (dibatasi `periksa_kuota_dokumen` maks `10` aktif dan `30` total), mengunggah PDF ke Storage `dokumen-pdf/{user_id}/{dokumen_id}.pdf`, lalu meminta pemrosesan melalui `POST /api/ai/process` ke FastAPI `POST /documents/process`. FastAPI mengunduh PDF memakai JWT pemilik, memvalidasi `%PDF-`, enkripsi, halaman, dan minimal `100` karakter, lalu memecah teks (*chunking*) per halaman dan membuat vektor semantik (*embedding*) `768d` di `BackgroundTasks` (atau sinkron jika `PROCESS_PDF_SYNC=true`). Hasil disimpan ke `potongan_dokumen`, status menjadi `READY` beserta `embed_provider`/`embed_model`, dan browser memeriksa status setiap `2 detik`.
3. **Alur RAG dan asistensi AI (`chat`, `summary`, `extract-tasks`, `parse`, `recommend`):** Browser mengirim permintaan ke gerbang Next.js (`/api/ai/*` atau `/api/tasks/*`). Gerbang memvalidasi CSRF, Zod, dan JWT, lalu meneruskan ke FastAPI. FastAPI memvalidasi Pydantic `StrictModel` dan pembatas laju permintaan (*rate limiter*), mengambil data pemilik (`dokumen`/`potongan_dokumen`) atau menerima DTO tugas aktif, memanggil `AiClient`, serta menyaring/menyanitasi keluaran. Jawaban `/chat` disimpan sebagai riwayat percakapan, `/summary` disimpan sebagai *cache*, sedangkan ekstraksi tugas mengembalikan DTO draf `persisted=false` untuk ditinjau pengguna (*Human-in-the-Loop*).

---

## 4. Batas Kegagalan (*Failure Boundaries*) dan Ketahanan Layanan

| Titik Kegagalan (*Failure Point*) | Dampak Sistem | Batas Isolasi (*Blast Radius*) |
|---|---|---|
| **Ollama / Gemini Mati atau Timeout** | `/documents/process`, `/summary` (non-*cache*), `/chat`, `/extract-tasks`, dan parser LLM mengembalikan `503 UPSTREAM_UNAVAILABLE`. | **Terkendali:** Seluruh CRUD Matriks, Akademik, Kalender, Profil, baca ringkasan *cache*, baca histori *chat*, *parsing* tugas cadangan lokal (`"Mode lokal"`), dan rekomendasi cadangan lokal tetap beroperasi 100%. |
| **FastAPI Backend Tidak Berjalan (`ECONNREFUSED`)** | Gerbang `/api/ai/*` dan `/api/tasks/*` gagal menjangkau `FASTAPI_URL`. | `/api/tasks/parse` dan `/api/ai/limits` menyediakan degradasi aman *(rute `/api/tasks/confirm` telah dihapus per `ADR-13` `Accepted` Opsi A; konfirmasi draf berjalan langsung `Next.js → Supabase`)*; Matriks, Kalender, Profil, dan Admin non-LLM tetap berfungsi. |
| **Basis Data atau Storage Supabase Tidak Terjangkau** | Autentikasi SSR dan mutasi basis data gagal; *store* Zustand menjalankan *rollback* optimistik otomatis. | Browser tetap menampilkan *state* sebelum gagal disertai *toast* kesalahan non-teknis tanpa menulis data korup. *(Cadangan mode demo SSR hanya aktif bila env var tidak terdefinisi)*. |
| **Kegagalan di Tengah Pemrosesan Latar Belakang PDF** | `DocumentProcessingService.run_processing` menangkap `AppError`/`Exception`. | `replace_document_chunks(id, [])` menghapus seluruh potongan parsial dan menandai dokumen `FAILED` (`INTERNAL_ERROR` / kode aman). `0` dokumen berpotensi menjadi `READY` setengah jadi. |
| **Konflik Suntingan Tugas Paralel (2 Tab)** | Pembaruan kedua menemukan `diperbarui_pada` di basis data sudah berubah. | `runTaskMutationWithLock` menolak pembaruan, memicu muat ulang baris terbaru, dan menjaga perubahan sesi pertama tetap aman (`BR-21`). |
