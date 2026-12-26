<h1 align="center">PahaMIn</h1>

<p align="center">
  <strong>Partner Belajar Mahasiswa Indonesia</strong><br>
  <em>Atur prioritas tugas kuliah dengan Matriks Eisenhower dan pahami diktat PDF lewat asisten AI anti-halusinasi dalam satu ruang kerja privat.</em>
</p>

<p align="center">
  <a href="https://pahamin-web.vercel.app">
    <img src="https://img.shields.io/badge/Live%20WebApp-pahamin--web.vercel.app-2563eb?style=for-the-badge&logo=vercel&logoColor=white" alt="Buka PahaMIn Live WebApp">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Rilis-v1.3.0-2563eb?style=flat-square" alt="Rilis v1.3.0">
  <img src="https://img.shields.io/badge/Next.js-16.5.3-111111?style=flat-square&logo=nextdotjs" alt="Next.js 16.5.3">
  <img src="https://img.shields.io/badge/FastAPI-0.141.1-111111?style=flat-square&logo=fastapi" alt="FastAPI 0.141.1">
  <img src="https://img.shields.io/badge/AI-Gemini%20Cloud%20%2B%20Ollama%20Lokal-111111?style=flat-square" alt="Gemini Cloud + Ollama Lokal">
  <img src="https://img.shields.io/badge/Supabase-pgvector%20%2B%20RLS%2011%20Tabel-111111?style=flat-square&logo=supabase" alt="Supabase pgvector + RLS">
  <img src="https://img.shields.io/badge/Unit%20Tests-173%2F173%20PASS-16a34a?style=flat-square" alt="173/173 Unit Tests Pass">
</p>

<p align="center">
  <strong>Live WebApp 24/7 &middot; Paket P0 + P1 Terverifikasi Live &middot; 173/173 Unit Test &middot; Isolasi RLS 11 Tabel</strong><br>
  <sub>Dikembangkan oleh <strong>Tim INTERCORP</strong> (S1 Informatika, Universitas Telkom Kampus Surabaya) &mdash; <a href="#akses-webapp">Akses WebApp</a> &middot; <a href="#masalah-yang-diselesaikan">Masalah &amp; Solusi</a> &middot; <a href="#fitur-utama--tampilan">Fitur &amp; Tampilan</a> &middot; <a href="#arsitektur--tools-yang-digunakan">Arsitektur &amp; Tools</a> &middot; <a href="#mulai-cepat">Mulai Cepat</a> &middot; <a href="#pusat-dokumentasi--qa">Dokumentasi &amp; QA</a></sub>
</p>

<p align="center">
  <a href="https://pahamin-web.vercel.app">
    <img src="docs/panduan/assets/landing-page.png" width="860" alt="Halaman Awal Aplikasi PahaMIn">
  </a>
</p>

> [!TIP]
> **Gunakan Langsung Tanpa Instalasi:** Buka **[https://pahamin-web.vercel.app](https://pahamin-web.vercel.app)** di peramban desktop maupun mobile (mendukung mode AI Cloud 24/7 via Vercel + Supabase + Google Gemini API, maupun dijalankan mandiri di laptop Anda dengan Ollama lokal lewat panduan di bawah).

---

## Apa Itu PahaMIn?

**PahaMIn** adalah aplikasi web produktivitas akademik untuk mahasiswa yang menggabungkan dua alur kerja utama dalam satu tempat: **pengelolaan prioritas tugas berbasis Matriks Eisenhower** dan **asisten belajar dokumen PDF berbasis *Retrieval-Augmented Generation* (RAG) lokal**.

Berbeda dari alat catatan atau chatbot AI biasa, dokumen kuliah tidak dikirim ke layanan LLM cloud pihak ketiga. Ekstraksi teks PDF, *chunking*, *vector embedding*, dan generasi jawaban dijalankan secara lokal melalui **FastAPI + Ollama**, sementara seluruh data tugas, dokumen, riwayat percakapan, profil, dan umpan balik pengguna disimpan di **Supabase PostgreSQL (`pgvector`)** yang terisolasi per akun lewat *Row-Level Security* (RLS).

---

## Masalah yang Diselesaikan

| Masalah Mahasiswa | Solusi di PahaMIn |
|---|---|
| **Tugas menumpuk tanpa urutan prioritas jelas** — tenggat dekat sering tercampur dengan pekerjaan yang berdampak kecil atau jangka panjang. | **Matriks Tugas Eisenhower (`/matrix`)** otomatis memilah tugas ke kuadran **Do**, **Decide**, **Delegate**, dan **Delete** (`BR-01`), mendukung *drag-and-drop*, kalender klik `Tenggat`, serta uraian kalimat natural menjadi daftar tugas. |
| **Slide dan diktat PDF panjang memakan waktu dibaca ulang** — mahasiswa kesulitan mencari inti materi dan halaman rujukan saat belajar atau menjelang ujian. | **Ruang Paham (`/ruang-paham`)** mengindeks hingga `20` halaman pertama PDF (`<= 5 MB`), menghasilkan **Ringkas Materi** otomatis, serta menjawab pertanyaan lengkap dengan pil sitasi **`Halaman X`**. |
| **Chatbot AI umum sering berhalusinasi & mengancam privasi berkas** — jawaban terdengar meyakinkan padahal tidak ada di materi kuliah. | **Grounding Lokal Anti-Halusinasi** (`SIMILARITY_THRESHOLD = 0,65` pada `pgvector` + `qwen2.5:3b`): pertanyaan di luar isi dokumen ditolak aman dengan lencana **`Di luar cakupan materi`** (`10/10` teruji), dan PDF tidak pernah meninggalkan lingkungan lokal ke API LLM pihak ketiga. |

---

## Fitur Utama & Tampilan

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Ruang Paham &mdash; Asisten Materi PDF RAG (<code>/ruang-paham</code>)</strong><br><br>
      <img src="docs/panduan/assets/ruang-paham-ringkasan.png" alt="Workspace Ruang Paham PahaMIn"><br><br>
      <ul>
        <li>Unggah PDF hingga <code>5 MB</code> &amp; <code>20</code> halaman (kuota <code>10</code> dokumen aktif/akun) dengan validasi server PyMuPDF (<code>%PDF-</code>, anti-scan kosong/enkripsi) dan polling status 2 detik.</li>
        <li><strong>Ringkas Materi</strong> otomatis yang <em>auto-collapse</em> saat chat dimulai agar kotak percakapan tetap lapang.</li>
        <li>Tanya jawab <strong>3 gaya penjelasan</strong> (<em>Santai</em>, <em>Analogi</em>, <em>Step-by-step</em> via <code>/pengaturan/chat</code>), <em>quick prompts</em>, sitasi <code>Halaman X</code>, dan penolakan aman luar materi.</li>
        <li>Switch mode <strong><code>Chat | Tugas</code></strong> untuk menyusun kalimat aktivitas kuliah langsung menjadi draf tugas Matriks.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <strong>Matriks Tugas Eisenhower (<code>/matrix</code>)</strong><br><br>
      <img src="docs/panduan/assets/matrix-eisenhower.png" alt="Matriks Tugas Eisenhower PahaMIn"><br><br>
      <ul>
        <li>Empat kuadran prioritas (<code>Do</code>, <code>Decide</code>, <code>Delegate</code>, <code>Delete</code>) sesuai <code>BR-01</code> dengan <em>internal scroll</em>, pencarian kata kunci, filter status, dan progres selesai.</li>
        <li>Pemindahan antar kuadran via <strong>drag-and-drop</strong> (<code>@hello-pangea/dnd</code>) maupun pemilih kuadran di dialog edit untuk akses keyboard &amp; layar mobile <code>360px</code>.</li>
        <li>Penambahan tugas fleksibel: input bahasa natural (<em>Susun</em>) maupun tombol <strong>Tambah manual</strong> lengkap dengan <strong>jendela kalender klik <code>Tenggat</code></strong>.</li>
        <li><em>Optimistic UI</em> dengan <em>rollback</em> otomatis dan notifikasi toast bila penyimpanan Supabase gagal.</li>
      </ul>
    </td>
  </tr>
</table>

### Kapabilitas Pendukung Lainnya
- **Autentikasi & Perlindungan Sesi (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`):** Antarmuka autentikasi berbahasa Indonesia (`Masuk` / `Daftar`) melalui Supabase Auth email/password, pemulihan kata sandi, serta login sosial OAuth PKCE (**Discord** & **GitHub** terverifikasi live; **Google** siap di kode menunggu verifikasi kartu Google Cloud), dilindungi *server proxy* (`web/proxy.ts`).
- **Profil, Statistik Belajar, Notifikasi & Pengaturan (`/profile`, `/settings`, `/pengaturan/chat`, `/bantuan`):** Memantau dokumen `READY`, tugas selesai, dan **streak belajar** harian (`Asia/Jakarta`); mengubah tema (**Terang**, **Gelap**, **Ikuti Sistem**), ukuran teks, bahasa, dan notifikasi; lonceng notifikasi persisten lintas halaman (`Tandai semua dibaca`); tombol `Notebook baru` yang langsung membuka sesi chat baru; serta FAQ akordion dan form pelaporan bug/feedback (`umpan_balik`).
- **Panel Admin Operasional (`/admin`):** Ringkasan statistik sistem (`ringkasan_admin()`), pemantauan batas model LLM aktif (`GET /llm/limits`), manajemen akun melalui Supabase Edge Function `admin-pengguna`, serta moderasi status laporan bug/umpan balik (`baru`, `diproses`, `selesai`).
- **Desain Responsif `360px` & Keamanan Berlapis:** Seluruh permintaan AI melewati Next.js SSR Gateway (`/api/ai/*` & `/api/tasks/*` dengan pengecekan CSRF `Origin` + penerusan JWT `DD-01`/`DD-02`, *rate limit*, `CSP`/`X-Frame-Options: DENY`), `SUPABASE_SERVICE_ROLE_KEY` tidak pernah berada di `web/` maupun `api/` (hanya diisolasi pada Edge Function `admin-pengguna`), dan isolasi penuh **RLS 7 tabel + bucket privat**.
- **Ruang Lingkup & Batasan ([SKPL v2.0 Bagian 2.5](docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md#25-di-luar-lingkup-out-of-scope)):** Pada rilis **`v1.2.0`**, penambahan tugas **manual** dan input bahasa natural tetap menjadi jalur aktif, sedangkan ekstraksi tugas dari silabus/PDF (`FR-AI-01`), perencanaan akademik (`FR-ACAD-*`), produktivitas (`FR-PROD-*`), serta kedaulatan privasi akun (`FR-PRIV-*`) telah masuk *blueprint* target [`SKPL v2.0`](docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md). Tombol mikrofon (*voice chat input*) berstatus eksperimental dan tetap di luar lingkup penuh.

> Panduan visual langkah demi langkah beserta tangkapan layar seluruh halaman (`/`, `/login`, `/ruang-paham`, `/matrix`, kalender tenggat, `/pengaturan/chat`, `/settings`, `/bantuan`, `/profile`, dan mobile `360px` Dark Mode) tersedia di **[Panduan Pengguna Akhir (`USER_MANUAL.md`)](docs/panduan/USER_MANUAL.md)**.

---

## Arsitektur & Tools yang Digunakan

### Alur Kerja Sistem (*End-to-End Architecture*)

```mermaid
flowchart LR
    U["Browser Mahasiswa &amp; Admin<br/>(Next.js UI + Zustand + Zod)"]
    GW["Next.js SSR Gateway &amp; Admin<br/>(/api/ai/*, /api/tasks/*, /admin, proxy.ts)<br/>Cek CSRF + JWT Session"]
    API["FastAPI AI Engine<br/>(PyMuPDF + Pydantic + RAG + /llm/limits)"]
    OL["Ollama Lokal / Gemini Cloud<br/>(AiClient 768d)"]
    SB["Supabase Cloud<br/>(Auth + PostgreSQL pgvector + Storage + Edge Function admin-pengguna)"]

    U <-->|"HTTPS / Cookies / Realtime"| GW
    U <-->|"CRUD Tugas, Profil, Setelan (RLS JWT)"| SB
    GW <-->|"Bearer JWT + X-Request-ID"| API
    API <-->|"Embedding 768d &amp; Generasi"| OL
    API <-->|"Unduh PDF, RPC cari_potongan, Simpan Chat"| SB
```

### Tech Stack & Perkakas Proyek

| Lapisan | Teknologi & Paket Utama | Peran di Dalam Sistem |
|---|---|---|
| **Frontend, SSR Gateway & Admin (`web/`)** | Next.js `16.5.3` (App Router + Turbopack), React `19.2.8`, TypeScript `strict`, Tailwind CSS `v4`, shadcn/ui (`@base-ui/react`), Lucide React | Antarmuka publik/privat (`/ruang-paham`, `/matrix`, `/admin`, dll.), `web/proxy.ts` proteksi sesi, serta server gateway `/api/ai/*` & `/api/tasks/*` (`DD-01`). |
| **State, Form & Interaksi** | Zustand `5.0.15`, Zod `4.6.5`, React Hook Form `7.88.0`, `@hello-pangea/dnd` `18.0.1`, `next-themes`, Sonner | Manajemen state Matriks, Ruang Paham & Notifikasi (`useNotificationStore`) dengan *Optimistic UI*, validasi form, *drag-and-drop*, serta notifikasi toast. |
| **Backend AI Engine (`api/`)** | Python `3.10+`, FastAPI `0.141.1`, Uvicorn `0.53.0`, PyMuPDF `1.28.2`, Pydantic (`extra="forbid"`) | Validasi isi PDF server-side, ekstraksi teks ≤ 20 hal, *chunking* ±500 token overlap 50, *rate limit*, `GET /llm/limits`, & orkestrasi RAG. |
| **Model AI (`Ollama` / `Gemini API`)** | Lokal: `nomic-embed-text` (`768d`), `qwen2.5:3b` (`LLM_CONTEXT_TOKENS=4096`) · Cloud opsional (`AI_PROVIDER=gemini`): `gemini-embedding-001` (`768d`), `gemini-2.5-flash` | Pembuatan vektor semantik chunk/query serta generasi ringkasan & jawaban chat 3 gaya secara lokal (default `v1.0.0`) atau cloud 24/7 (`v1.1.0`). |
| **Database, Auth, Storage & Edge (`backend/`)** | Supabase Auth (Email + PKCE OAuth), PostgreSQL + `pgvector` HNSW, `pg_cron`, Supabase Storage (`dokumen-pdf`), Edge Function (`admin-pengguna`) | Autentikasi, penyimpanan 7 tabel domain (`profil_pengguna`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`, `admin_pahamin`), **RLS**, serta manajemen akun admin terisolasi. |
| **Pengujian, Metrik & CI/CD** | Python `unittest`, Node `--test`, Vitest `4.1.12`, ESLint, `tsc`, GitHub Actions, Radon, Lizard | **142/142** unit test otomatis (`34` Python + `9` Node + `99` Vitest across `25` berkas), verifikasi CI per *push*, serta pemantauan kompleksitas kode (*OO Metric* & Basis Path). |

---

## Akses WebApp

PahaMIn sudah tersedia secara online **24/7** dan siap langsung digunakan dari desktop maupun ponsel tanpa instalasi lokal:

- **URL Aplikasi:** **[https://pahamin-web.vercel.app](https://pahamin-web.vercel.app)**

### Cara Menggunakan Langsung
1. Buka **[https://pahamin-web.vercel.app](https://pahamin-web.vercel.app)** lalu klik **`Coba PahamIn`** (atau **`Daftar`** di `/register`).
2. Buat akun dengan email & kata sandi (minimal 8 karakter berisi huruf besar, huruf kecil, dan angka), atau masuk lewat **GitHub / Discord**.
3. Mulai gunakan fitur utama langsung di browser:
   - **Ruang Paham (`/ruang-paham`):** Unggah materi kuliah PDF (`<= 5 MB`, `<= 20` halaman), klik **`Ringkas Materi`**, tanya jawab ber sitasi halaman, atau ubah mode ke **`Tugas`** untuk memecah aktivitas menjadi daftar tugas.
   - **Matriks Tugas (`/matrix`):** Kelola tugas pada 4 kuadran Eisenhower (**Do**, **Decide**, **Delegate**, **Delete**), pilih tanggal **`Tenggat`** lewat kalender klik, dan atur prioritas via *drag-and-drop*.
   - **Setelan & Profil (`/pengaturan/chat`, `/settings`, `/profile`, `/bantuan`):** Pilih gaya penjelasan AI (*Santai*, *Analogi*, *Step-by-step*), tema Terang/Gelap, ukuran teks, pantau *streak belajar*, serta kirim laporan/masukan.

---

## Mulai Cepat

Ingin menjalankan salinan Anda sendiri di laptop lokal (*self-host* / pengembangan)? Gunakan panduan di bawah ini:

<details>
<summary><strong>Panduan Instalasi Lokal (Next.js + FastAPI + Ollama + Supabase)</strong></summary>

### 1. Prasyarat
- **Node.js** (disarankan v20/v22+) dan **npm**
- **Python 3.10+**, `pip`, dan virtual environment
- **Project Supabase** aktif (ekstensi `pgvector` aktif)
- **Ollama** terpasang dan berjalan di perangkat lokal (`http://127.0.0.1:11434`)

### 2. Siapkan Database Supabase & Model Ollama
1. Di **Supabase Dashboard → SQL Editor**, jalankan berurutan **7 berkas migrasi** di [`backend/supabase/migrations/`](backend/supabase/migrations/):
   - `202611180001_forms.sql` → `202611180002_upload_receipts.sql` → `202612040001_ruang_paham.sql` → `202612040002_profil_tugas_umpan_balik.sql` → `202612040003_timeout_dokumen.sql` → `202612240001_tugas_tenggat.sql` → `202612250001_admin.sql`.
   - *(Opsional untuk Panel Admin `/admin` mode non-demo):* deploy **Supabase Edge Function** [`backend/supabase/functions/admin-pengguna/index.ts`](backend/supabase/functions/admin-pengguna/index.ts) lalu daftarkan `user_id` admin ke tabel `public.admin_pahamin`. Pada mode `development` lokal tanpa `PAHAMIN_ADMIN_EMAIL`, `/admin` menyediakan data demo terisolasi.
   - Di menu **Authentication → Providers**, matikan *Confirm email* (`KD-01`) dan daftarkan callback URL `http://127.0.0.1:3000/auth/callback` (bila mengaktifkan OAuth Discord/GitHub/Google).
2. Unduh kedua model AI lokal Ollama:

```bash
ollama pull nomic-embed-text
ollama pull qwen2.5:3b
```

### 3. Konfigurasi Lingkungan (`.env`)
Salin `web/.env.example` → **`web/.env.local`** dan `api/.env.example` → **`api/.env`**:

```ini
# web/.env.local
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase-anon-key>
FASTAPI_URL=http://127.0.0.1:8000
PAHAMIN_ADMIN_EMAIL=
PAHAMIN_ADMIN_DEMO_PASSWORD=
```

```ini
# api/.env (DD-02: gunakan SUPABASE_ANON_KEY, jangan gunakan SERVICE_ROLE_KEY)
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<supabase-anon-key>
SUPABASE_STORAGE_BUCKET=dokumen-pdf
OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_EMBED_MODEL=nomic-embed-text
OLLAMA_CHAT_MODEL=qwen2.5:3b
ENABLE_DOCS=false
```

### 4. Jalankan Backend AI & Frontend (Dua Terminal Terpisah)

```powershell
# Terminal 1 — Backend AI FastAPI (http://127.0.0.1:8000/health)
cd api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

```powershell
# Terminal 2 — Frontend Next.js (http://127.0.0.1:3000)
cd web
npm ci
npm run dev -- -H 127.0.0.1 -p 3000
```

> Untuk panduan setup terperinci dan solusi kendala umum (PowerShell venv, batas file, konfigurasi OAuth, hosting cloud, & SQL verification), baca **[Runbook Lokal (`RUNBOOK_LOKAL.md`)](docs/panduan/RUNBOOK_LOKAL.md)**.

</details>

<details>
<summary><strong>Alternatif: Menjalankan dengan Docker Compose (<code>docker-compose.yml</code>)</strong></summary>

Pastikan layanan Ollama lokal aktif di host (`host.docker.internal:11434`) dan berkas `api/.env` serta **`web/.env`** sudah terisi (Docker Compose membaca `./web/.env`, bukan `.env.local`), lalu jalankan dari root:

```bash
docker compose up --build
```

</details>

<details>
<summary><strong>Alternatif: Hosting Cloud Gratis 24/7 (Vercel Penuh Tanpa Kartu / Render Free + Google Gemini API)</strong></summary>

Jika ingin mengonlinekan PahaMIn 24/7 tanpa menyalakan Ollama di laptop dan tanpa mengubah logika aplikasi (bisa semuanya di **Vercel** tanpa kartu kredit):

1. **Backend `api/` → Vercel Hobby (Project 1, 0 Kartu) atau Render Free:** atur *Root Directory* menjadi **`api`** (sudah disiapkan [api/vercel.json](api/vercel.json)), pasang `AI_PROVIDER=gemini`, **`PROCESS_PDF_SYNC=true`** (untuk Vercel serverless; `false` di Render), `GEMINI_API_KEY` (Google AI Studio *free tier*, **hanya** di backend `api/`), `GEMINI_EMBED_MODEL=gemini-embedding-001` (`768d`), `GEMINI_CHAT_MODEL=gemini-2.5-flash`, `SUPABASE_URL` (tanpa `/rest/v1/`), `SUPABASE_ANON_KEY`, dan `SUPABASE_STORAGE_BUCKET=dokumen-pdf`.
2. **Frontend `web/` → Vercel Hobby (Project 2):** atur *Root Directory* menjadi **`web`**, lalu isi `NEXT_PUBLIC_SUPABASE_URL` (tanpa `/rest/v1/`), `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `FASTAPI_URL=https://<domain-project-api>.vercel.app` (tanpa akhiran `/`).
3. **Supabase Auth:** tambahkan `https://<domain-vercel-web>.vercel.app/auth/callback` ke **Authentication → URL Configuration → Redirect URLs**.
4. **Catatan Privasi & Vector:** mode `AI_PROVIDER=gemini` mengirim teks potongan PDF dan pertanyaan chat ke Google Gemini API (berbeda dari mode bawaan lokal `v1.0.0` `AI_PROVIDER=ollama`), dan dokumen yang sudah di-indeks via Ollama sebaiknya diunggah ulang jika beralih ke embedding Gemini agar ruang vektor tetap konsisten.

</details>

<details>
<summary><strong>Verifikasi Pengujian Otomatis &amp; Pemeriksaan Kualitas Lokal</strong></summary>

```powershell
# 1. Unit test Backend AI (34/34 Python unittest)
api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v

# 2. Kontrak Zod, CSRF & AI Gateway (9/9 Node test)
node --test web\tests\ruang-paham.test.mjs

# 3. Store Zustand, Parser Tugas, Admin & Komponen UI (99/99 Vitest across 25 berkas)
npm --prefix web test

# 4. Typecheck, ESLint & Production Build
./web/node_modules/.bin/next typegen web
./web/node_modules/.bin/tsc --noEmit -p web/tsconfig.json
npm --prefix web run lint
npm --prefix web run build
```

Untuk memverifikasi CRUD dan isolasi **RLS 6 tabel pengguna** di database langsung, jalankan [verifikasi_crud_dan_rls.sql](backend/supabase/queries/verifikasi_crud_dan_rls.sql) melalui **Supabase SQL Editor**.

</details>

---

## Struktur Repository

```text
pahamin/
├── api/                         # Backend AI FastAPI (PyMuPDF, chunking, RAG, Ollama/Gemini, /llm/limits, unittest)
├── backend/                     # Skema & verifikasi database Supabase
│   └── supabase/
│       ├── functions/           # Edge Function admin-pengguna untuk manajemen akun /admin
│       ├── migrations/          # 7 berkas SQL DDL, RLS, pgvector HNSW, pg_cron, tenggat, & admin
│       └── queries/             # Skrip SQL uji INSERT, SELECT, RPC, & isolasi RLS 6 tabel pengguna
├── docs/                        # Dokumentasi lengkap rekayasa perangkat lunak, panduan, & QA
│   ├── arsip/                   # Snapshot progres awal & arsip spesifikasi auth paralel
│   ├── design-reference/        # Design brief & 31 ekspor layar Figma
│   ├── panduan/                 # User Manual, Runbook Lokal, Konstruksi/SCM/Code Standard, & Panduan Tim
│   ├── perancangan/             # DPPL v1.4, Class Diagram, & Pemodelan Prosedural (DFD/PSPEC/Navigasi)
│   ├── prompts/                 # Template prompt peran AI
│   ├── qa/                      # RTM Final, DUPL (GL03), Laporan Sprint 0–3, Audit Opsi B, OO Metric, & Code Review
│   └── spesifikasi/             # SKPL v1.4 & Product Requirements Document (PRD)
├── web/                         # Frontend Next.js 16, Tailwind v4, Zustand, Vitest, Admin /admin, & SSR Gateway
├── CHANGELOG.md                 # Catatan riwayat versi SemVer (v0.1.0 – v1.2.0)
├── docker-compose.yml           # Orkestrasi container api + web lokal
├── .cursorrules & AGENTS.md     # Penunjuk standar penulisan kode & arsitektur (docs/panduan/.cursorrules)
└── README.md                    # Halaman utama proyek
```

---

## Pusat Dokumentasi & QA

| Kategori | Dokumen Utama | Isi Ringkas |
|---|---|---|
| **Panduan Pengguna & Tim** | [USER_MANUAL.md](docs/panduan/USER_MANUAL.md) · [RUNBOOK_LOKAL.md](docs/panduan/RUNBOOK_LOKAL.md) · [KONSTRUKSI_SCM_DAN_CODE_STANDARD.md](docs/panduan/KONSTRUKSI_SCM_DAN_CODE_STANDARD.md) · [Panduan Tim](docs/panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.md) | Panduan pengguna akhir bergambar, setup lokal/Docker/cloud, instalasi `/admin`, SCM, pemrograman defensif, & standar kode (`docs/panduan/.cursorrules`). |
| **Spesifikasi Kebutuhan** | [SKPL v2.0](docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md) ([v1.4](docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) arsip) · [PRD v2.1](docs/spesifikasi/project-requirements.md) | `5 BG`, `21 BR`, `87 FR & 54 NFR`, `22 UC`, Decision Table `DT-01..06`, State Transition `STT-01..04`, keputusan `KD-01..18`, & *Out of Scope* (`2.5`). |
| **Perancangan Sistem** | [DPPL v2.0](docs/perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md) ([v1.4](docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) arsip) · [Class Diagram](docs/perancangan/Class_Diagram_PahaMIn.md) · [DFD, PSPEC & Navigasi](docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md) · [Design Brief](docs/design-reference/design-brief.md) | Arsitektur Lokal vs Cloud, ERD & RLS 13 tabel + Edge Function, Optimistic Locking (`BR-21`), Class Diagram & 1NF–3NF, DFD Level 0/1, PSPEC, & 31 acuan Figma. |
| **Jaminan Mutu (`QA`) & Rilis** | [RTM v2.0](docs/qa/RTM_PahaMIn.md) · [DUPL (`GL03`)](docs/qa/DUPL_PahaMIn_INTERCORP.md) · [Indeks QA](docs/qa/README.md) · [OO Metric](docs/qa/LAPORAN_OO_METRIC.md) · [Code Review & Refactoring](docs/qa/CODE_REVIEW_DAN_REFACTORING.md) · [CHANGELOG.md](CHANGELOG.md) | Ketertelusuran `87 FR & 54 NFR`, hasil uji aktual `v1.2.0` (`142/142` unit test, Integrasi, System, UAT 1–5) + rencana uji *Blueprint* `v2.0`, Radon/Lizard/ESLint, dan riwayat rilis. |

---

> **Keamanan:** Jangan mengirim kredensial, password, API key, atau berkas `.env` / `.env.local` ke Git maupun prompt AI. Seluruh kode aplikasi membaca acuan arsitektur pada [docs/panduan/.cursorrules](docs/panduan/.cursorrules) dan [UI_DESIGN_REFERENCE.md](docs/panduan/UI_DESIGN_REFERENCE.md).
