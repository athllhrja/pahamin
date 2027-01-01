# Runbook Instalasi dan Administrasi Sistem Lokal — PahaMIn (`v2.1.0`)

**Terakhir Diperbarui:** 2026-12-27  
**Acuan Teknis Lengkap:** [deployment-design.md](../design/deployment-design.md) dan [database-design.md](../design/database-design.md)

Dokumen ini disusun sebagai panduan operasional instalasi dan administrasi lokal (*Installation Instructions* dan *System Administrator's Guide*) untuk PahaMIn target **`v2.1.0`** (baseline `P0 + P1 + P2` dan perubahan pasca-`v2.0.0`), termasuk panel `/admin`, Edge Functions, dan opsi hosting cloud 24/7.

---

## 1. Petunjuk Instalasi (*Installation Instructions*: Prasyarat dan Instalasi)

### 1.1 Prasyarat Perangkat Lunak
- **Node.js** (`v20+`) dan **npm**
- **Python** (`3.10+`)
- **Ollama** (`http://127.0.0.1:11434`) untuk Profil Lokal (`AI_PROVIDER=ollama`)
- **Proyek Supabase** aktif (ekstensi `vector` dan `pg_cron`)

### 1.2 Instalasi Dependensi Aplikasi
Dari root repositori (`pahamin/`):

```powershell
# 1. Frontend Next.js
npm --prefix web ci

# 2. Backend AI FastAPI
python -m venv api\.venv
api\.venv\Scripts\python.exe -m pip install -r api\requirements.txt
```

### 1.3 Instalasi Ollama dan Model AI Lokal
Pastikan service Ollama aktif (`ollama serve`), lalu tarik model standar (`TL-02`):

```powershell
ollama pull nomic-embed-text
ollama pull qwen2.5:3b
ollama list
```

---

## 2. Panduan Administrator Sistem (*System Administrator's Guide*: Basis Data, Edge Functions, dan Env)

### 2.1 Penyiapan Proyek Supabase, 11 Migrasi SQL, dan 2 Edge Functions
1. Pada **Supabase Dashboard → Authentication → Sign In / Providers → Email**:
   - Pastikan **Enable Email provider** **ON** dan matikan **Confirm email** (**OFF**, sesuai `KD-01` demo cepat).
   - *(Opsional OAuth PKCE)* Aktifkan Discord/GitHub/Google dengan redirect `http://127.0.0.1:3000/auth/callback` dan `http://localhost:3000/auth/callback`.
2. Pada **Supabase Dashboard → SQL Editor**, jalankan **11 berkas migrasi** di `backend/supabase/migrations/` **secara berurutan**:
   1. [202611180001_forms.sql](../../backend/supabase/migrations/202611180001_forms.sql)
   2. [202611180002_upload_receipts.sql](../../backend/supabase/migrations/202611180002_upload_receipts.sql)
   3. [202612040001_ruang_paham.sql](../../backend/supabase/migrations/202612040001_ruang_paham.sql)
   4. [202612040002_profil_tugas_umpan_balik.sql](../../backend/supabase/migrations/202612040002_profil_tugas_umpan_balik.sql)
   5. [202612040003_timeout_dokumen.sql](../../backend/supabase/migrations/202612040003_timeout_dokumen.sql) *(aktifkan ekstensi `pg_cron` terlebih dahulu bila gagal)*
   6. [202612240001_tugas_tenggat.sql](../../backend/supabase/migrations/202612240001_tugas_tenggat.sql)
   7. [202612250001_admin.sql](../../backend/supabase/migrations/202612250001_admin.sql) (`admin_pahamin`, 5 RPC admin)
   8. [202612260001_p0_alignment.sql](../../backend/supabase/migrations/202612260001_p0_alignment.sql) (`embed_provider`, `embed_model`)
   9. [202612260002_p1_features.sql](../../backend/supabase/migrations/202612260002_p1_features.sql) (`periode_semester`, `mata_kuliah`, `tugas_dokumen`, `notifikasi_pengguna`, status/arsip)
   10. [202612260003_p2_features.sql](../../backend/supabase/migrations/202612260003_p2_features.sql) *(Terverifikasi live `2026-12-27`: `agenda_akademik`, `riwayat_aktivitas`, dependensi tugas anti-siklus, durasi/ulang, versi PDF/chat, `pdf_update` Storage policy)*
   11. [202612270001_admin_monitoring_maintenance.sql](../../backend/supabase/migrations/202612270001_admin_monitoring_maintenance.sql) *(Terverifikasi live `2026-12-27`: `pengaturan_sistem rls=true`, `monitoring_admin()`, `status_maintenance()`, dan `ubah_maintenance_admin()`)*
3. Deploy **2 Supabase Edge Functions** dengan secret Supabase (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`):
   - [`admin-pengguna`](../../backend/supabase/functions/admin-pengguna/index.ts) (manajemen user di `/admin` — tambahkan UUID admin awal ke `public.admin_pahamin`).
   - [`hapus-akun-mandiri`](../../backend/supabase/functions/hapus-akun-mandiri/index.ts) (pembersihan Storage dan penghapusan akun mandiri di `/profile`).

### 2.2 Konfigurasi Variabel Lingkungan (*Environment Variables*)
Jangan pernah meletakkan `SUPABASE_SERVICE_ROLE_KEY` atau `GEMINI_API_KEY` ke `web/.env.local` maupun kode klien (`DD-02`).

**`web/.env.local`** *(disalin dari [web/.env.example](../../web/.env.example))*:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
FASTAPI_URL=http://127.0.0.1:8000
PAHAMIN_ADMIN_EMAIL=
PAHAMIN_ADMIN_DEMO_PASSWORD=
```

**`api/.env`** *(disalin dari [api/.env.example](../../api/.env.example))*:
```env
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<anon-key>
SUPABASE_STORAGE_BUCKET=dokumen-pdf
AI_PROVIDER=ollama
OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_EMBED_MODEL=nomic-embed-text
OLLAMA_CHAT_MODEL=qwen2.5:3b
OLLAMA_KEEP_ALIVE=30m
GEMINI_API_KEY=
GEMINI_EMBED_MODEL=gemini-embedding-001
GEMINI_CHAT_MODEL=gemini-2.5-flash
SIMILARITY_THRESHOLD=0.65
PROCESS_PDF_SYNC=false
ENABLE_DOCS=false
```

### 2.3 Menjalankan Layanan dan Verifikasi Cepat

```powershell
# Terminal 1: Backend AI FastAPI (http://127.0.0.1:8000/health)
api\.venv\Scripts\python.exe -m uvicorn main:app --app-dir api --host 127.0.0.1 --port 8000 --reload

# Terminal 2: Frontend Next.js (http://127.0.0.1:3000)
npm --prefix web run dev -- -H 127.0.0.1 -p 3000
```

- Health check: `GET http://127.0.0.1:8000/health` → `{"status":"ok","ollama":"up"}`.
- Verifikasi SQL awal: [`verifikasi_crud_dan_rls.sql`](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) menguji `6` tabel inti (`7` tabel tambahan `v1.2–P2` perlu ditambah saat audit live SQL — lihat [AUD-PAHAMIN-001](../audit/repository-documentation-audit.md)).

### 2.4 Pemecahan Masalah Ringkas (*Troubleshooting*)
- **`404` pada `/auth/v1/*`:** pastikan `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` hanya base URL tanpa akhiran `/rest/v1/`.
- **`409 EMBED_PROVIDER_MISMATCH` saat chat:** dokumen diindeks oleh provider berbeda (`ollama` vs `gemini`); klik indeks ulang / perbarui PDF.
- **`42501` saat insert dokumen:** pastikan migrasi `202611180001..202612260002` sudah dijalankan berurutan dan user telah login aktif.
- **Mode demo aktif (`/ruang-paham` tidak menyimpan DB):** periksa `.env.local` (atau `.env` di root `web/` jika memakai Docker Compose).

---

## 3. Opsi Cloud 24/7, Pencadangan, dan Rollback

Rincian penuh penerapan sistem (*deployment*) Profil Lokal (`Ollama`) vs Profil Cloud 24/7 (`Vercel` + `Render`/`Vercel Python` + `Gemini API`), prosedur pencadangan PostgreSQL/Storage, dan langkah pemulihan (*rollback*) aplikasi ke tag stabil (`v1.3.0` atau `v1.2.0`) mengacu penuh pada **[deployment-design.md](../design/deployment-design.md)**.
