# Runbook Instalasi & Administrasi Sistem Lokal — PahaMIn (`v1.1.0` + `/admin`)

Dokumen ini disusun sebagai acuan operasional instalasi dan administrasi lokal (*Installation Instructions* dan *System Administrator's Guide*) untuk PahaMIn pada lingkungan Windows (`localhost` / `127.0.0.1`), termasuk integrasi panel admin operasional (`/admin`) serta opsi hosting cloud.

---

## 1. Installation Instructions (Prasyarat & Instalasi)

### 1.1 Prasyarat Perangkat Lunak
- **Node.js** (`v20+`, teruji di `v24.19.0`) & **npm**
- **Python** (`3.10+`, teruji di `3.10.4`)
- **Ollama** (runtime LLM & embedding lokal di `http://127.0.0.1:11434`)
- **Proyek Supabase** aktif (Cloud atau lokal)

### 1.2 Instalasi Dependency Aplikasi
Dari root repositori (`pahamin/`):

```powershell
# 1. Frontend Next.js
npm --prefix web ci

# 2. Backend AI FastAPI
python -m venv api\.venv
api\.venv\Scripts\python.exe -m pip install -r api\requirements.txt
```

### 1.3 Instalasi Ollama & Model AI Lokal
```powershell
winget install Ollama.Ollama
```
Buka terminal PowerShell baru setelah instalasi selesai (agar `PATH` diperbarui), pastikan service Ollama berjalan (`ollama serve` atau buka aplikasi desktop Ollama), lalu tarik dua model wajib:

```powershell
ollama pull nomic-embed-text
ollama pull qwen2.5:3b
ollama list
```

---

## 2. System Administrator's Guide (Database, Env, & Operasional)

### 2.1 Setup Proyek Supabase & Auth
1. Pada **Supabase Dashboard → Authentication → Sign In / Providers → Email**:
   - Pastikan **Enable Email provider** tetap **ON**.
   - **Matikan (OFF)** opsi **Confirm email** sesuai keputusan `KD-01` agar akun baru pada `/register` langsung memperoleh sesi aktif tanpa menunggu email konfirmasi, lalu klik **Save**.
   - *(Opsional — untuk login sosial Google, GitHub, dan Discord):* aktifkan masing-masing provider dengan Client ID & Client Secret di **Sign In / Providers**, lalu tambahkan `http://127.0.0.1:3000/auth/callback` dan `http://localhost:3000/auth/callback` pada **Authentication → URL Configuration → Redirect URLs**. Pada Discord Developer Portal, buat aplikasi dan masukkan URL callback Supabase `https://<project-ref>.supabase.co/auth/v1/callback` di menu OAuth2 → Redirects.
2. Pada **Supabase Dashboard → SQL Editor**, jalankan ketujuh berkas migrasi di `backend/supabase/migrations/` **secara berurutan**:
   1. [202611180001_forms.sql](../../backend/supabase/migrations/202611180001_forms.sql)
   2. [202611180002_upload_receipts.sql](../../backend/supabase/migrations/202611180002_upload_receipts.sql)
   3. [202612040001_ruang_paham.sql](../../backend/supabase/migrations/202612040001_ruang_paham.sql)
   4. [202612040002_profil_tugas_umpan_balik.sql](../../backend/supabase/migrations/202612040002_profil_tugas_umpan_balik.sql)
   5. [202612040003_timeout_dokumen.sql](../../backend/supabase/migrations/202612040003_timeout_dokumen.sql)
   6. [202612240001_tugas_tenggat.sql](../../backend/supabase/migrations/202612240001_tugas_tenggat.sql) *(menambah kolom `tenggat` dan `GRANT UPDATE(tenggat)` pada `public.tugas`)*
   7. [202612250001_admin.sql](../../backend/supabase/migrations/202612250001_admin.sql) *(menambah tabel `public.admin_pahamin`, kolom `umpan_balik.status`, serta RPC `akses_admin()`, `ringkasan_admin()`, `pengguna_admin()`, `umpan_balik_admin()`, dan `ubah_status_admin()`)*
   - *(Opsional untuk Panel Admin `/admin` di produksi/live):* deploy **Supabase Edge Function** [`admin-pengguna`](../../backend/supabase/functions/admin-pengguna/index.ts), lalu tambahkan `user_id` akun admin ke tabel `public.admin_pahamin` lewat **SQL Editor** (`insert into public.admin_pahamin (user_id) values ('<uuid-akun-admin>');`). Pada mode `development` lokal tanpa `PAHAMIN_ADMIN_EMAIL`, `/admin` juga menyediakan store demo terisolasi.
   - *Catatan:* jika `202612040003_timeout_dokumen.sql` gagal karena ekstensi `pg_cron` belum aktif, aktifkan dulu **`pg_cron`** di **Database → Extensions**, lalu jalankan ulang file ke-5.
   - *Catatan:* jika pada `storage.objects` muncul error izin `must be owner of table objects`, jalankan DDL tabel/trigger terlebih dahulu lalu buat 3 policy (`INSERT`, `SELECT`, `DELETE`) untuk bucket privat `dokumen-pdf` melalui **Storage → Policies**.

### 2.2 Konfigurasi Environment Variables
Ambil **Project URL** (`https://<project-ref>.supabase.co` — **tanpa akhiran `/rest/v1/`**) dan **Anon / Publishable Key** dari **Project Settings → Data API & API Keys**. Jangan pernah memasukkan `SUPABASE_SERVICE_ROLE_KEY` ke `web/.env.local` maupun `api/.env` (`DD-02`; secret service role hanya digunakan otomatis di runtime Supabase Edge Function `admin-pengguna`).

**`web/.env.local`** *(disalin dari [web/.env.example](../../web/.env.example))*:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-atau-publishable-key>
FASTAPI_URL=http://127.0.0.1:8000
PAHAMIN_ADMIN_EMAIL=
PAHAMIN_ADMIN_DEMO_PASSWORD=
```

**`api/.env`** *(disalin dari [api/.env.example](../../api/.env.example))*:
```env
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<anon-atau-publishable-key>
SUPABASE_STORAGE_BUCKET=dokumen-pdf
AI_PROVIDER=ollama
OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_EMBED_MODEL=nomic-embed-text
OLLAMA_CHAT_MODEL=qwen2.5:3b
OLLAMA_KEEP_ALIVE=30m
LLM_CONTEXT_TOKENS=4096
GEMINI_API_KEY=
GEMINI_EMBED_MODEL=gemini-embedding-001
GEMINI_CHAT_MODEL=gemini-2.5-flash
SIMILARITY_THRESHOLD=0.65
PROCESS_PDF_SYNC=false
ENABLE_DOCS=false
```

*Catatan konfigurasi aplikasi:* batas ukuran/halaman PDF (`5 MB` / `20` halaman), batas konteks Ollama (`LLM_CONTEXT_TOKENS = 4096`), ambang kemiripan RAG terkalibrasi (`SIMILARITY_THRESHOLD = 0.65`), dan *rate limit* (`20` chat/menit, `5` proses PDF/menit) terpusat di [api/core/config.py](../../api/core/config.py) serta diekspos terautentikasi JWT lewat `GET /llm/limits`.

### 2.3 Menjalankan Layanan & Verifikasi Cepat
Jalankan pada dua terminal terpisah dari root `pahamin/`:

```powershell
# Terminal 1: Backend AI FastAPI
api\.venv\Scripts\python.exe -m uvicorn main:app --app-dir api --host 127.0.0.1 --port 8000

# Terminal 2: Frontend Next.js
npm --prefix web run dev -- -H 127.0.0.1 -p 3000
```

Verifikasi kesehatan layanan:
- Backend health check: `http://127.0.0.1:8000/health` harus mengembalikan `{"status":"ok","ollama":"up"}`.
- Aplikasi web: `http://127.0.0.1:3000` (panduan lengkap fitur untuk pengguna akhir tersedia di [USER_MANUAL.md](USER_MANUAL.md)).
- Verifikasi transaksi SQL 6 tabel & isolasi RLS: jalankan [verifikasi_crud_dan_rls.sql](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) di **Supabase Dashboard → SQL Editor** sebelum rilis final `v1.0.0`.

### 2.4 Troubleshooting Umum
- **Error `404` pada `/auth/v1/*` atau REST:** pastikan `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` hanya berisi base URL `https://<project-ref>.supabase.co` tanpa akhiran `/rest/v1/`.
- **Error `42501` saat unggah dokumen:** pastikan klien tidak mengirim kolom `status_proses` saat `INSERT` ke `dokumen`, karena SQL migration hanya memberi hak `INSERT` pada `(dokumen_id, user_id, nama_file, lokasi_file, ukuran_file, diunggah_pada)` dan memakai `DEFAULT 'PENDING'`.
- **Login gagal setelah `/register`:** pastikan **Confirm email** pada Supabase Email Provider dimatikan (**OFF**) dan **Enable Email provider** tetap **ON**.
- **Mode demo aktif (`/ruang-paham` tidak menyimpan data):** pastikan `web/.env.local` ada dan berisi URL & key Supabase yang valid, lalu restart server Next.js. Bila menjalankan lewat `docker compose up`, pastikan `web/.env` tersedia sesuai konfigurasi `docker-compose.yml`.

---

## 3. Opsi Hosting Cloud Gratis 24/7 (Vercel Penuh Tanpa Kartu Kredit / Render Free + Gemini API)

Secara default (`v1.0.0`), PahaMIn berjalan dengan `AI_PROVIDER=ollama` secara lokal. Apabila aplikasi ingin diakses publik **24/7 tanpa menyalakan komputer/Ollama lokal** dan **tanpa kartu kredit**, gunakan dua project **Vercel (Hobby Free)** (`api/` + `web/`) atau kombinasikan dengan **Render Free** / **Hugging Face Spaces**:

| Komponen | Opsi 1 (Vercel Penuh, 0 Kartu Kredit) | Opsi 2 (Render Free / HF Spaces) | Catatan Penting |
|---|---|---|---|
| **Frontend + SSR Gateway (`web/`)** | **Vercel (Hobby Free)** (`Root Directory`: `web`) | **Vercel (Hobby Free)** (`Root Directory`: `web`) | Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `FASTAPI_URL` (`https://<domain-api>` tanpa `/`). |
| **Backend AI Engine (`api/`)** | **Vercel (Hobby Free)** (`Root Directory`: `api`, [api/vercel.json](../../api/vercel.json)) | **Render Free Web Service** (`uvicorn main:app --host 0.0.0.0 --port $PORT --workers 1`) | Di Vercel serverless, wajib set **`PROCESS_PDF_SYNC=true`** (`maxDuration: 300s`). Di Render/HF Spaces, pakai `PROCESS_PDF_SYNC=false`. |
| **LLM & Embedding (`768d`)** | **Google Gemini API (Google AI Studio Free Tier)** | **Google Gemini API (Google AI Studio Free Tier)** | `AI_PROVIDER=gemini`, `GEMINI_EMBED_MODEL=gemini-embedding-001` (`768` dimensi L2 norm), `GEMINI_CHAT_MODEL=gemini-2.5-flash`. |
| **Database, Auth & Storage** | **Supabase Free** | **Supabase Free** | Skema `vector(768)` tetap sama (`0` migrasi SQL tambahan). |

### 3.1 Daftar Environment Variables Produksi Cloud
- **Vercel — Project Frontend (`Root Directory: web`):**
  ```env
  NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-atau-publishable-key>
  FASTAPI_URL=https://<nama-project-api>.vercel.app
  PAHAMIN_ADMIN_EMAIL=<email-admin-di-admin_pahamin>
  ```
  *(Atau isi `FASTAPI_URL` dengan URL Render `https://<service-api>.onrender.com` bila memakai Render; jangan mengatur `PAHAMIN_ADMIN_DEMO_PASSWORD` di produksi.)*
- **Vercel — Project Backend (`Root Directory: api`):**
  ```env
  SUPABASE_URL=https://<project-ref>.supabase.co
  SUPABASE_ANON_KEY=<anon-atau-publishable-key>
  SUPABASE_STORAGE_BUCKET=dokumen-pdf
  AI_PROVIDER=gemini
  GEMINI_API_KEY=<api-key-google-ai-studio>
  GEMINI_EMBED_MODEL=gemini-embedding-001
  GEMINI_CHAT_MODEL=gemini-2.5-flash
  LLM_CONTEXT_TOKENS=4096
  SIMILARITY_THRESHOLD=0.65
  PROCESS_PDF_SYNC=true
  ENABLE_DOCS=false
  ```
  *(Jika memakai Render Free Python 3, tambahkan `PYTHON_VERSION=3.12.8` dan ubah `PROCESS_PDF_SYNC=false`.)*
- **Supabase Edge Function Secrets (`admin-pengguna`):** deploy [backend/supabase/functions/admin-pengguna/index.ts](../../backend/supabase/functions/admin-pengguna/index.ts) dengan secret standar Supabase (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).

### 3.2 Konfigurasi Auth, Privasi & Konsistensi Vektor
1. **Supabase Auth Redirect URLs:** tambahkan `https://<domain-vercel-web>.vercel.app/auth/callback` ke **Authentication → URL Configuration → Redirect URLs** (serta sesuaikan **Site URL**) agar login Email, Discord, dan GitHub kembali ke URL produksi.
2. **Keamanan Kunci API:** `GEMINI_API_KEY` **hanya** boleh ditaruh di variabel environment backend `api/` dan `SUPABASE_SERVICE_ROLE_KEY` **hanya** di secret Edge Function Supabase — jangan pernah dimasukkan ke variabel `NEXT_PUBLIC_*` atau project frontend `web/`.
3. **Catatan Privasi Data:** berbeda dari mode bawaan lokal `v1.0.0` (`AI_PROVIDER=ollama`), mengaktifkan `AI_PROVIDER=gemini` mengirim potongan teks PDF dan pertanyaan pengguna ke Google Gemini API.
4. **Konsistensi Ruang Vektor:** jangan mencampur dokumen yang diindeks oleh `nomic-embed-text` dan `gemini-embedding-001` dalam query yang sama. Jika akun Anda sebelumnya mengunggah PDF di mode Ollama lokal dan beralih ke `gemini`, unggah ulang PDF tersebut agar vektor `potongan_dokumen` dihitung ulang dengan `gemini-embedding-001`.
5. **Mode Sinkron (`PROCESS_PDF_SYNC=true`):** wajib bernilai `true` apabila `api/` dijalankan di **Vercel Serverless** agar pemrosesan PDF selesai sebelum respons HTTP ditutup; di host persisten seperti Render, biarkan `false`.

### 3.3 Strategi Backup, Recovery, & Rollback
- **Backup Skema & Infrastruktur:** seluruh DDL 7 tabel (`profil_pengguna`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`, `admin_pahamin`), kebijakan RLS, fungsi RPC (`cari_potongan`, `akses_admin`, dll.), trigger `streak_setelah_chat`, Edge Function `admin-pengguna`, dan job `pg_cron` tersimpan terversi di `backend/supabase/` untuk rekonstruksi ulang kapan saja, dilengkapi backup/snapshot otomatis proyek pada **Supabase Dashboard → Database → Backups**.
- **Pemulihan Dokumen Macet (`NFR-REL-03`):** ekstensi `pg_cron` menandai dokumen `PROCESSING > 10 menit` menjadi `FAILED (TIMEOUT)` sehingga pengguna dapat memproses ulang langsung lewat tombol **Coba lagi**.
- **Prosedur Rollback Aplikasi:** kembalikan versi kode lokal ke tag rilis `v1.0.0`, gunakan *Instant Rollback* di Vercel (`web/`), dan gunakan *Rollback to Previous Deploy* di Render (`api/`). Untuk mengembalikan mode AI cloud ke mode lokal `v1.0.0`, cukup ubah `AI_PROVIDER=ollama` di `api/.env` tanpa migrasi SQL ulang (unggah ulang PDF bila sebelumnya diindeks oleh provider yang berbeda).
