# Perancangan Penerapan Sistem dan Operasi (*Deployment Design*)

**ID Dokumen:** `DES-DEP-001`  
**Versi Dokumen:** `2.4.2` *(Sinkronisasi metadata dengan Dokumen Induk `DPPL.md v2.4.2`; isi teknis rinci merujuk baseline modular `v2.1.0`)*  
**Dokumen Induk Otoritatif (*Single Source of Truth*):** [DPPL.md](DPPL.md) (`v2.4.2`)  
**Peran Dokumen:** Rincian pendamping modular (*Companion Detail*); apabila terdapat perbedaan konfigurasi atau koreksi audit (`v2.2.0`–`v2.4.2`, termasuk versi Python CI `3.10` vs Dockerfile `3.12-slim`), **[DPPL.md](DPPL.md)** berlaku sebagai acuan otoritatif.  
**Diagram Terkait:** [Diagram Topologi Deployment](../diagrams/deployment/deployment-diagram.md)  
**Sumber Kebenaran Konfigurasi:** `docker-compose.yml`, `api/Dockerfile`, `api/.env.example`, `web/.env.example`, `api/core/config.py`, dan `.github/workflows/ci.yml`  
**Terakhir Diperbarui:** `2027-01-01`
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Navigasi Silang:** [DPPL.md](DPPL.md) | [architecture.md](architecture.md) | [component-design.md](component-design.md) | [database-design.md](database-design.md) | [api-contract.md](api-contract.md) | [process-design.md](process-design.md) | [security-design.md](security-design.md) | [ui-design.md](ui-design.md) | [error-handling.md](error-handling.md) | [SKPL.md](../requirements/SKPL.md) | [RTM](../testing/traceability-matrix.md) | [DUPL.md](../testing/DUPL.md)

---

## 1. Dua Profil Penerapan Sistem Resmi (`NFR-PRV-06`)

PahaMIn memisahkan profil penerapan sistem (*deployment*) lokal privat dari profil *cloud* 24/7 menggunakan abstraksi `AiClient` (`DD-07`) agar kebutuhan jaringan *localhost* (`NFR-NET-01..03`) tidak bertentangan dengan *hosting* publik HTTPS:

| Dimensi | Profil Lokal (Bawaan Privasi Penuh) | Profil Cloud 24/7 (Hosting Publik) |
|---|---|---|
| **Web (`web/`)** | `next dev` / `next start` / Docker (`127.0.0.1:3000`) | Vercel / Node HTTPS (`NEXT_PUBLIC_SITE_URL` + TLS) |
| **Backend AI (`api/`)** | Uvicorn FastAPI (`127.0.0.1:8000`), `PROCESS_PDF_SYNC=false`, `asyncio.Semaphore(1)` | Render / Railway / kontainer *cloud* (`PROCESS_PDF_SYNC=false`) atau Vercel Python *Serverless* (`PROCESS_PDF_SYNC=true`) |
| **Penyedia AI (`AI_PROVIDER`)** | `ollama` → `127.0.0.1:11434` (`qwen2.5:3b` dan `nomic-embed-text:latest` `768d`) | `gemini` → `https://generativelanguage.googleapis.com/v1beta` (`gemini-2.5-flash` dan `gemini-embedding-001` `768d` + normalisasi L2) |
| **Basis Data dan Storage** | Proyek Supabase Cloud (HTTPS + RLS) atau Supabase CLI lokal | Supabase Cloud Terkelola (PostgreSQL + `pgvector` + `pg_cron` + Storage + Edge Functions) |
| **Privasi Data PDF** | **0** transmisi teks dokumen ke layanan AI eksternal (`NFR-PRV-01`) | UI meminta persetujuan melalui `CloudAiConsentDialog`. Penegakan consent pada FastAPI belum tersedia, lihat [AUD-03](../audit/AUD-03-follow-up.md) |
| **Kewaspadaan Operasional** | Pastikan Ollama *bind* `127.0.0.1` (`NFR-NET-01..03`), bukan `0.0.0.0` di jaringan publik. | **Penting (`BR-16`):** Mengganti `AI_PROVIDER` di tengah penggunaan memicu `409 EMBED_PROVIDER_MISMATCH` pada PDF lama hingga diindeks ulang; pembatas laju dalam memori bersifat per instans. |

---

## 2. Daftar Variabel Lingkungan (Tanpa Nilai Rahasia)

### 2.1 Frontend Next.js (`web/.env.example`)
| Variabel | Sifat | Wajib | Deskripsi |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Publik Browser/SSR | Ya (non-demo) | URL *endpoint* proyek Supabase (`https://...supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publik Browser/SSR | Ya (non-demo) | Kunci anon publik Supabase yang dibatasi ketat oleh RLS |
| `FASTAPI_URL` | **Khusus Server** | Ya | URL server *backend* FastAPI (mis. `http://127.0.0.1:8000` lokal, `http://api:8000` Docker Compose, atau HTTPS *cloud*) |
| `PAHAMIN_ADMIN_EMAIL` | **Khusus Server** | Opsional (Wajib untuk `/admin` dan pengalihan otomatis admin dari `/login` *live*) | Email resmi admin operasional (`isConfiguredAdminEmail`); mengaktifkan verifikasi admin di `/login`, `/auth/callback`, dan `/admin`. Jika kosong di `development`, mode demo `/admin` aktif |
| `PAHAMIN_ADMIN_DEMO_PASSWORD` | **Khusus Server** | Khusus pengembangan lokal | Sandi demo `/admin` bila `NODE_ENV=development` dan `PAHAMIN_ADMIN_EMAIL` kosong |
| `NEXT_PUBLIC_SITE_URL` | Publik SSR | Opsional | URL kanonis untuk metadata OpenGraph (`RootLayout`, bawaan `VERCEL_PROJECT_PRODUCTION_URL`) |

### 2.2 Backend FastAPI (`api/.env.example` dan `api/core/config.py`)
| Variabel | Bawaan Kode | Deskripsi |
|---|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | `""` | *Endpoint* HTTPS (`validate_runtime_config` menolak non-`https://`) dan kunci anon *(tanpa `SERVICE_ROLE_KEY`)* |
| `SUPABASE_STORAGE_BUCKET` | `dokumen-pdf` | Nama *bucket* privat Storage |
| `AI_PROVIDER` | `ollama` | `ollama` atau `gemini` |
| `OLLAMA_URL`, `OLLAMA_EMBED_MODEL`, `OLLAMA_CHAT_MODEL`, `OLLAMA_KEEP_ALIVE` | `http://127.0.0.1:11434`, `nomic-embed-text`, `qwen2.5:3b`, `30m` | Konfigurasi *host* dan model Ollama lokal |
| `GEMINI_API_KEY`, `GEMINI_API_URL`, `GEMINI_EMBED_MODEL`, `GEMINI_CHAT_MODEL` | `""`, `https://generativelanguage.googleapis.com/v1beta`, `gemini-embedding-001`, `gemini-2.5-flash` | **Rahasia `GEMINI_API_KEY` dilarang ditulis ke repositori** |
| `SIMILARITY_THRESHOLD` | `0.65` | Ambang kemiripan *cosine* minimal RAG |
| `PROCESS_PDF_SYNC` | `false` | `true` hanya untuk *serverless* agar *embed* latar belakang selesai sebelum respons HTTP ditutup |
| `ENABLE_DOCS` | `false` | Nonaktifkan `/docs`, `/redoc`, dan `/openapi.json` di produksi |

---

## 3. Topologi Kontainer dan Alur CI/CD Aktual

- **Docker Compose (`docker-compose.yml`):** Mendefinisikan dua layanan: `api` (*build* `./api`, port `8000:8000`, `OLLAMA_URL=http://host.docker.internal:11434`, `extra_hosts: host.docker.internal:host-gateway`) dan `web` (`node:22-alpine`, *build* `./web`, port `3000:3000`, `FASTAPI_URL=http://api:8000`, membaca `web/.env`).
- **GitHub Actions CI (`.github/workflows/ci.yml`):**
  1. `backend`: Python `3.10` *(terpisah dari `api/Dockerfile` `python:3.12-slim`)* -> pasang `api/requirements.txt` -> `python -m compileall -q api` -> `python -m unittest discover -s api/tests -v`.
  2. `frontend`: Node `22` -> `npm ci` -> `node --test tests/ruang-paham.test.mjs` -> `npm test` (Vitest) -> `npx next typegen` -> `npx tsc --noEmit` -> `npm run lint` -> `npm run build` (env tiruan `NEXT_PUBLIC_SUPABASE_URL/ANON_KEY`).
  - **Celah CI Teridentifikasi:** Belum terdapat pekerjaan `pip-audit` maupun `npm audit` pada `.github/workflows/ci.yml`.

---

## 4. Prosedur Migrasi SQL, Edge Functions, Pencadangan, dan Rollback

### 4.1 Urutan Eksekusi Migrasi dan Edge Functions Supabase

> **Batas Bukti Migrasi:** Bagian ini membedakan definisi migrasi lokal di repositori, catatan pemeriksaan katalog *live* historis (`2026-12-27`), dan eksekusi *runtime* RPC yang belum dijalankan (`NOT RUN`).
1. Aktifkan ekstensi `vector` dan `pg_cron` pada basis data Supabase target.
2. Terapkan **11 migrasi** secara berurutan kronologis: `202611180001_forms.sql` → `202611180002_upload_receipts.sql` → `202612040001_ruang_paham.sql` → `202612040002_profil_tugas_umpan_balik.sql` → `202612040003_timeout_dokumen.sql` → `202612240001_tugas_tenggat.sql` → `202612250001_admin.sql` → `202612260001_p0_alignment.sql` → `202612260002_p1_features.sql` → `202612260003_p2_features.sql` → `202612270001_admin_monitoring_maintenance.sql`. Definisi objek berasal dari migrasi lokal; catatan katalog historis Supabase pada `2026-12-27` hanya berlaku bagi objek dan lingkungan yang tercakup dalam laporan saat itu, dan tidak membuktikan eksekusi runtime seluruh RPC. `monitoring_admin()`, `status_maintenance()`, `ubah_maintenance_admin()` serta `cegah_siklus_tugas()` tetap `NOT RUN` pada runtime live.
3. Terapkan 2 Edge Functions dengan rahasia terkelola Supabase (`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`): `admin-pengguna` dan `hapus-akun-mandiri`.
4. Tambahkan minimal 1 admin awal ke tabel `public.admin_pahamin` melalui SQL Editor terotorisasi jika mengaktifkan `/admin`.

### 4.2 Strategi Pencadangan, Rollback, dan Pemulihan Insiden
- **Pencadangan (*Backup*):** Andalkan pencadangan harian PostgreSQL Supabase dan ekspor portabel JSON/CSV pengguna (`FR-PRIV-01`); *bucket* `dokumen-pdf` dapat dipulihkan dari cuplikan Storage platform *cloud* atau unggah ulang PDF jika rusak.
- **Pemulihan ke Versi Sebelumnya (*Rollback*) Aplikasi (`web/` dan `api/`):** Pin ke tag Git stabil terakhir (mis. `v1.3.0` atau `v1.2.0`), lalu terapkan ulang *image*/penerapan Vercel dan Render sebelumnya. Migrasi `202612260001`–`202612260003` bersifat aditif (kolom *nullable*, tabel baru, dan *trigger* kompatibel ke belakang dengan cadangan kolom di `fetch-tasks.ts` dan `ruang-paham/page.tsx`) sehingga *rollback* kode `web/` tidak langsung merusak tabel yang sudah ada.
- **Pemantauan, Pencatatan Log, dan Penanganan Insiden:**
  - *Pemantauan aktif:* *Endpoint* `GET /health` memeriksa konektivitas `Ollama`/`Gemini` secara ringan.
  - *Pencatatan log:* FastAPI mencatat galat terstruktur dengan `request_id` (`errors.py`) bebas PII; Edge Function mencatat status keluar Deno.
  - *Respons insiden:* (1) Jika layanan AI mati -> `AI_PROVIDER` tetap aman terisolasi, sampaikan pesan degradasi ke pengguna; (2) Jika `PROCESSING` macet > 10 menit -> *cron* `bersihkan-dokumen-macet` otomatis mengatur ulang status ke `FAILED/TIMEOUT`; (3) Jika ada CVE kritis atau kebocoran rahasia -> rotasi kunci API (`GEMINI_API_KEY` / `SUPABASE_SERVICE_ROLE_KEY`) segera di dasbor penyedia.
