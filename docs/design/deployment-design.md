# Perancangan Deployment & Operasi (`Deployment Design`)

**ID Dokumen:** DES-DEP-001  
**Versi Dokumen:** 2.1.0  
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Diagram Terkait:** [Deployment Diagram](../diagrams/deployment/deployment-diagram.md)  
**Sumber Kebenaran Konfigurasi:** `docker-compose.yml`, `api/Dockerfile`, `api/.env.example`, `web/.env.example`, `api/core/config.py`, `.github/workflows/ci.yml`  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Draft

---

## 1. Dua Profil Deployment Resmi (`NFR-PRV-06`)

PahaMIn memisahkan profil deployment lokal privat dari profil cloud 24/7 menggunakan abstraksi `AiClient` (`DD-07`) agar kebutuhan jaringan localhost (`NFR-NET-01..03`) tidak bertentangan dengan hosting publik HTTPS:

| Dimensi | Profil Lokal (Default Privasi Penuh) | Profil Cloud 24/7 (Hosting Publik) |
|---|---|---|
| **Web (`web/`)** | `next dev` / `next start` / Docker (`127.0.0.1:3000`) | Vercel / Node HTTPS (`NEXT_PUBLIC_SITE_URL` + TLS) |
| **Backend AI (`api/`)** | Uvicorn FastAPI (`127.0.0.1:8000`), `PROCESS_PDF_SYNC=false`, `asyncio.Semaphore(1)` | Render / Railway / Cloud container (`PROCESS_PDF_SYNC=false`) atau Vercel Python Serverless (`PROCESS_PDF_SYNC=true`) |
| **AI Provider (`AI_PROVIDER`)** | `ollama` → `127.0.0.1:11434` (`qwen2.5:3b` + `nomic-embed-text:latest` `768d`) | `gemini` → `https://generativelanguage.googleapis.com/v1beta` (`gemini-2.5-flash` + `gemini-embedding-001` `768d` + L2 norm) |
| **Database & Storage** | Proyek Supabase Cloud (HTTPS + RLS) atau Supabase CLI lokal | Supabase Cloud Terkelola (PostgreSQL + `pgvector` + `pg_cron` + Storage + Edge Functions) |
| **Privasi Data PDF** | **0** transmisi teks dokumen ke layanan AI eksternal (`NFR-PRV-01`) | Chunk dikirim terenkripsi TLS `>= 1.2` setelah modal persetujuan eksplisit pengguna (`CloudAiConsentDialog` / `BR-20`) |
| **Kewaspadaan Operasional** | Pastikan Ollama bind `127.0.0.1` (`NFR-NET-01..03`), bukan `0.0.0.0` di jaringan publik. | **Penting (`BR-16`):** Mengganti `AI_PROVIDER` di tengah penggunaan memicu `409 EMBED_PROVIDER_MISMATCH` pada PDF lama hingga di-indeks ulang; rate limit in-memory bersifat per-instans. |

---

## 2. Daftar Variabel Lingkungan (Tanpa Nilai Rahasia)

### 2.1 Frontend Next.js (`web/.env.example`)
| Variabel | Sifat | Wajib | Deskripsi |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Publik Browser/SSR | Ya (non-demo) | URL endpoint proyek Supabase (`https://...supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publik Browser/SSR | Ya (non-demo) | Anon public key Supabase yang dibatasi ketat oleh RLS |
| `FASTAPI_URL` | **Server-Only** | Ya | URL server backend FastAPI (mis. `http://127.0.0.1:8000` lokal, `http://api:8000` Docker Compose, atau HTTPS cloud) |
| `PAHAMIN_ADMIN_EMAIL` | **Server-Only** | Opsional (Wajib untuk `/admin` & auto-redirect admin dari `/login` live) | Email resmi admin operasional (`isConfiguredAdminEmail`); mengaktifkan verifikasi admin di `/login`, `/auth/callback`, & `/admin`. Jika kosong di `development`, mode demo `/admin` aktif |
| `PAHAMIN_ADMIN_DEMO_PASSWORD` | **Server-Only** | Khusus dev lokal | Sandi demo `/admin` bila `NODE_ENV=development` dan `PAHAMIN_ADMIN_EMAIL` kosong |
| `NEXT_PUBLIC_SITE_URL` | Publik SSR | Opsional | Canonical URL untuk OpenGraph metadata (`RootLayout`, default `VERCEL_PROJECT_PRODUCTION_URL`) |

### 2.2 Backend FastAPI (`api/.env.example` & `api/core/config.py`)
| Variabel | Default Kode | Deskripsi |
|---|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | `""` | Endpoint HTTPS (`validate_runtime_config` menolak non-`https://`) & anon key *(tanpa `SERVICE_ROLE_KEY`)* |
| `SUPABASE_STORAGE_BUCKET` | `dokumen-pdf` | Nama bucket privat Storage |
| `AI_PROVIDER` | `ollama` | `ollama` atau `gemini` |
| `OLLAMA_URL`, `OLLAMA_EMBED_MODEL`, `OLLAMA_CHAT_MODEL`, `OLLAMA_KEEP_ALIVE` | `http://127.0.0.1:11434`, `nomic-embed-text`, `qwen2.5:3b`, `30m` | Konfigurasi host dan model Ollama lokal |
| `GEMINI_API_KEY`, `GEMINI_API_URL`, `GEMINI_EMBED_MODEL`, `GEMINI_CHAT_MODEL` | `""`, `https://generativelanguage.googleapis.com/v1beta`, `gemini-embedding-001`, `gemini-2.5-flash` | **Secret `GEMINI_API_KEY` dilarang ditulis ke repo** |
| `SIMILARITY_THRESHOLD` | `0.65` | Ambang kemiripan cosine minimal RAG |
| `PROCESS_PDF_SYNC` | `false` | `true` hanya untuk serverless agar background embed selesai sebelum response HTTP ditutup |
| `ENABLE_DOCS` | `false` | Nonaktifkan `/docs`, `/redoc`, `/openapi.json` di produksi |

---

## 3. Topologi Container & Alur CI/CD Aktual

- **Docker Compose (`docker-compose.yml`):** Mendefinisikan dua service: `api` (build `./api`, port `8000:8000`, `OLLAMA_URL=http://host.docker.internal:11434`, `extra_hosts: host.docker.internal:host-gateway`) dan `web` (`node:22-alpine`, build `./web`, port `3000:3000`, `FASTAPI_URL=http://api:8000`, membaca `web/.env`).
- **GitHub Actions CI (`.github/workflows/ci.yml`):**
  1. `backend`: Python `3.12` -> install `api/requirements.txt` -> `python -m compileall -q api` -> `python -m unittest discover -s api/tests -v`.
  2. `frontend`: Node `22` -> `npm ci` -> `node --test tests/ruang-paham.test.mjs` -> `npm test` (Vitest) -> `npx next typegen` -> `npx tsc --noEmit` -> `npm run lint` -> `npm run build` (dummy env `NEXT_PUBLIC_SUPABASE_URL/ANON_KEY`).
  - **Celah CI Teridentifikasi:** Belum terdapat job `pip-audit` maupun `npm audit` pada `.github/workflows/ci.yml`.

---

## 4. Prosedur Migrasi SQL, Edge Functions, Backup & Rollback

### 4.1 Urutan Eksekusi Migrasi & Edge Functions Supabase
1. Aktifkan ekstensi `vector` dan `pg_cron` pada database Supabase target.
2. Terapkan **11 migrasi** secara berurutan kronologis: `202611180001_forms.sql` → `202611180002_upload_receipts.sql` → `202612040001_ruang_paham.sql` → `202612040002_profil_tugas_umpan_balik.sql` → `202612040003_timeout_dokumen.sql` → `202612240001_tugas_tenggat.sql` → `202612250001_admin.sql` → `202612260001_p0_alignment.sql` → `202612260002_p1_features.sql` → `202612260003_p2_features.sql` → `202612270001_admin_monitoring_maintenance.sql` *(seluruh `14` tabel & RPC terkait terverifikasi live di Supabase `2026-12-27`)*.
3. Deploy 2 Edge Functions dengan secret terkelola Supabase (`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`): `admin-pengguna` dan `hapus-akun-mandiri`.
4. Tambahkan minimal 1 admin awal ke tabel `public.admin_pahamin` lewat SQL Editor terotorisasi jika mengaktifkan `/admin`.

### 4.2 Strategi Backup, Rollback & Pemulihan Insiden
- **Backup:** Andalkan backup harian PostgreSQL Supabase + ekspor portabel JSON/CSV pengguna (`FR-PRIV-01`); bucket `dokumen-pdf` dapat dipulihkan dari snapshot Storage platform cloud atau unggah ulang PDF jika rusak.
- **Rollback Aplikasi (`web/` & `api/`):** Pinning ke tag Git stabil terakhir (mis. `v1.3.0` atau `v1.2.0`), redeploy image/deployment Vercel & Render sebelumnya. Migrasi `202612260001`–`202612260003` bersifat aditif (*nullable columns*, tabel baru, trigger kompatibel ke belakang dengan fallback kolom di `fetch-tasks.ts` & `ruang-paham/page.tsx`) sehingga rollback kode `web/` tidak langsung merusak tabel existing.
- **Monitoring, Logging, & Penanganan Insiden:**
  - *Monitoring aktif:* Endpoint `GET /health` memeriksa konektivitas `Ollama`/`Gemini` secara ringan.
  - *Logging:* FastAPI mencatat error terstruktur dengan `request_id` (`errors.py`) bebas PII; Edge Function mencatat exit status Deno.
  - *Respon Insiden:* (1) Jika layanan AI down -> `AI_PROVIDER` tetap aman terisolasi, komunikasi degradasi ke user; (2) Jika `PROCESSING` macet > 10 menit -> cron `bersihkan-dokumen-macet` otomatis me-reset status ke `FAILED/TIMEOUT`; (3) Jika ada CVE kritis atau kebocoran secret -> rotasi kunci API (`GEMINI_API_KEY` / `SUPABASE_SERVICE_ROLE_KEY`) segera di dashboard provider.
