<h1 align="center">PahaMIn</h1>

<p align="center">
  <strong>Partner Belajar Mahasiswa Indonesia</strong><br>
  <em>Atur prioritas tugas kuliah dengan Matriks Eisenhower, rencanakan kalender akademik, dan pahami diktat PDF lewat asisten AI berbasis bukti dalam satu ruang kerja privat.</em>
</p>

<p align="center">
  <a href="https://pahamin-web.vercel.app">
    <img src="https://img.shields.io/badge/Live%20WebApp-pahamin--web.vercel.app-2563eb?style=for-the-badge&logo=vercel&logoColor=white" alt="Buka PahaMIn Live WebApp">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Target%20Rilis-v2.0.0%20(P0%2BP1%2BP2)-2563eb?style=flat-square" alt="Target Rilis v2.0.0">
  <img src="https://img.shields.io/badge/Next.js-16.5.3-111111?style=flat-square&logo=nextdotjs" alt="Next.js 16.5.3">
  <img src="https://img.shields.io/badge/FastAPI-0.141.1-111111?style=flat-square&logo=fastapi" alt="FastAPI 0.141.1">
  <img src="https://img.shields.io/badge/AI-Ollama%20Lokal%20%2B%20Gemini%20Cloud-111111?style=flat-square&logo=ollama" alt="Ollama Lokal + Gemini Cloud">
  <img src="https://img.shields.io/badge/Supabase-pgvector%20%2B%20RLS%2014%20Tabel-111111?style=flat-square" alt="Supabase pgvector + RLS">
  <img src="https://img.shields.io/badge/Unit%20Tests-200%2F200%20PASS-16a34a?style=flat-square" alt="200/200 Unit Tests Pass">
</p>

<p align="center">
  <strong>Target Rilis <code>v2.0.0</code> (<code>P0 + P1 + P2</code>) &middot; 200/200 Unit Test Lokal &middot; Isolasi RLS 14 Tabel</strong><br>
  <sub>Dikembangkan oleh <strong>Tim INTERCORP</strong> (S1 Informatika, Universitas Telkom Kampus Surabaya) &mdash; <a href="#akses-webapp">Akses WebApp</a> &middot; <a href="#masalah-yang-diselesaikan">Masalah &amp; Solusi</a> &middot; <a href="#fitur-utama--tampilan">Fitur &amp; Tampilan</a> &middot; <a href="#arsitektur--tools-yang-digunakan">Arsitektur &amp; Tools</a> &middot; <a href="#mulai-cepat">Mulai Cepat</a> &middot; <a href="#pusat-dokumentasi--qa">Dokumentasi &amp; QA</a></sub>
</p>

<p align="center">
  <a href="https://pahamin-web.vercel.app">
    <img src="docs/panduan/assets/landing-page.png" width="860" alt="Halaman Awal Aplikasi PahaMIn">
  </a>
</p>

> [!TIP]
> **Gunakan Langsung atau Jalankan Mandiri:** Buka **[https://pahamin-web.vercel.app](https://pahamin-web.vercel.app)** untuk mode Cloud 24/7 (`Gemini` dengan persetujuan privasi eksplisit pengguna), atau jalankan mandiri secara privat menggunakan **Ollama lokal** (default `AI_PROVIDER=ollama`, `0` data keluar ke LLM pihak ketiga) lewat panduan di bawah.
> *(Catatan rilis: tag Git historis terakhir adalah `v1.3.0` (`P0 + P1`, 11 tabel); working tree saat ini telah diselaraskan ke target **`v2.0.0`** (`Paket P2`, `13` tabel, `10` migrasi SQL) dan menunggu commit + penandaan tag `v2.0.0` serta pengarsipan bukti uji live — lihat [RELEASE_BASELINE.md](docs/governance/RELEASE_BASELINE.md).)*

---

## Apa Itu PahaMIn?

**PahaMIn** adalah aplikasi web produktivitas akademik untuk mahasiswa Indonesia yang memadukan pengelolaan tugas **Matriks Eisenhower** (termasuk siklus status, dependensi prasyarat, durasi, dan jadwal berulang), perencanaan **Semester, Mata Kuliah, & Kalender Akademik**, **Rekap Produktivitas**, serta **Ruang Paham** — asisten belajar dokumen PDF berbasis *Retrieval-Augmented Generation* (`RAG`) anti-halusinasi.

Arsitektur memisahkan secara tegas **jalur CRUD terstruktur langsung (`Next.js ↔ Supabase @supabase/ssr + RLS`)** dari **jalur pemrosesan PDF & AI (`Next.js Server Gateway → FastAPI → AiClient Ollama/Gemini`)**, serta mengisolasi hak administrasi dan penghapusan akun ke **Supabase Edge Functions**.

---

## Masalah yang Diselesaikan

| Masalah Mahasiswa | Solusi di PahaMIn |
|---|---|
| **Tugas menumpuk tanpa urutan prioritas jelas** — tenggat dekat tercampur dengan pekerjaan jangka panjang dan jadwal kuliah/ujian. | **Matriks Eisenhower (`/matrix`)** memilah tugas ke `Do`, `Decide`, `Delegate`, `Delete` (`BR-01`) dengan drag-and-drop, kontrol keyboard non-drag, kalender `Tenggat`, Optimistic Locking (`BR-21`), prasyarat anti-siklus, durasi/pengulangan (`P2`), serta integrasi **`/mata-kuliah`** & **`/kalender`**. |
| **Slide dan silabus PDF panjang sulit disarikan tanpa risiko halusinasi AI** — chatbot umum sering mengarang jawaban atau nomor halaman. | **Ruang Paham (`/ruang-paham`)** mengekstrak hingga `20` halaman PDF (`<= 5 MB`), menghasilkan **Ringkas Materi** JSON aman injeksi, **ekstraksi draf tugas & jadwal** (*Human-in-the-Loop*), dan tanya jawab RAG dengan `SIMILARITY_THRESHOLD = 0,65`, sitasi halaman deterministik, dan penolakan aman `insufficient_context`. |
| **Ketiadaan rekap ketepatan waktu, pengingat bebas spam, & kedaulatan data.** | **`/produktivitas`** menghitung ketepatan waktu zona `Asia/Jakarta` & beban mingguan 7 hari, pusat notifikasi idempoten (`notifikasi_pengguna`), **`/riwayat-aktivitas`** mengekspor data portabel JSON/CSV, serta **`hapus-akun-mandiri`** membersihkan seluruh berkas bucket & akun. |

---

## Fitur Utama & Tampilan

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Ruang Paham &mdash; Asisten Materi PDF RAG (<code>/ruang-paham</code>)</strong><br><br>
      <img src="docs/panduan/assets/ruang-paham-ringkasan.png" alt="Workspace Ruang Paham PahaMIn"><br><br>
      <ul>
        <li>Unggah PDF hingga <code>5 MB</code> &amp; <code>20</code> halaman (kuota <code>10</code> dokumen aktif; dokumen berarsip keluar dari kuota aktif hingga batas total <code>30</code>) dengan validasi biner PyMuPDF &amp; guard mismatch <code>embed_provider</code>.</li>
        <li><strong>Ringkas Materi</strong> JSON tercache (dibaca tanpa batas kuota, regenerasi dibatasi <code>5/menit</code>) &amp; pembaruan <strong>versi PDF</strong> (<code>P2</code>) yang menandai histori chat versi lama.</li>
        <li>Tanya jawab <strong>3 gaya penjelasan</strong> (<em>Santai</em>, <em>Analogi</em>, <em>Step-by-step</em> via <code>/pengaturan/chat</code>), sitasi <code>Halaman X</code> terverifikasi, serta tombol <strong>Ekstrak Tugas &amp; Jadwal</strong> berpola HITL.</li>
        <li>Switch mode <strong><code>Chat | Tugas</code></strong> untuk menyusun uraian natural menjadi draf tugas Matriks (fallback eksplisit <code>Mode lokal</code> jika AI offline).</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <strong>Matriks Tugas &amp; Akademik (<code>/matrix</code>, <code>/mata-kuliah</code>, <code>/kalender</code>)</strong><br><br>
      <img src="docs/panduan/assets/matrix-eisenhower.png" alt="Matriks Tugas Eisenhower PahaMIn"><br><br>
      <ul>
        <li>Empat kuadran (<code>Do</code>, <code>Decide</code>, <code>Delegate</code>, <code>Delete</code>), pencarian, filter status (<code>TODO</code>, <code>IN_PROGRESS</code>, <code>DONE</code>, <code>ARCHIVED</code>) &amp; mata kuliah, eskalasi manual tugas terlambat <code>Decide &rarr; Do</code>, dan <strong>Optimistic Locking</strong> (<code>diperbarui_pada</code>).</li>
        <li>Tautan dokumen PDF (<code>tugas_dokumen</code>), prasyarat tunggal anti-siklus dengan dialog override (<code>P2</code>), estimasi durasi <code>5..1440</code> menit (<code>P2</code>), tugas berulang mingguan/bulanan (<code>P2</code>), dan rekomendasi urutan AI <code>POST /api/tasks/recommend</code> (<code>P2</code>).</li>
        <li><strong><code>/mata-kuliah</code></strong> &amp; <strong><code>/kalender</code> (<code>P2</code>)</strong> mengelola semester, mata kuliah, agenda kuliah/UTS/UAS, serta deteksi kepadatan beban mendekati ujian.</li>
      </ul>
    </td>
  </tr>
</table>

### Kapabilitas Pendukung Lainnya
- **Autentikasi & Keamanan Sesi (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`):** Email/kata sandi (kompleksitas `BR-19`: `8..72` karakter + huruf besar, kecil, angka), pemulihan akun, dan OAuth PKCE (**Discord** & **GitHub** terverifikasi live Sprint 3; **Google** menunggu verifikasi eksternal), dilindungi `web/proxy.ts` dan header keamanan `web/next.config.ts`.
- **Profil, Produktivitas, Pengaturan, Privasi & Bantuan (`/profile`, `/produktivitas`, `/settings`, `/riwayat-aktivitas`, `/bantuan`):** Statistik 4 metrik + *streak belajar* WIB, penghapusan akun mandiri (`hapus-akun-mandiri`), tema/ukuran teks/bahasa (`translations.ts` aktif pada 8 komponen inti di `P2` — parsial), notifikasi idempoten, FAQ dinamis sesuai mode AI + modal persetujuan Cloud AI (`BR-20`), & form `umpan_balik`.
- **Panel Admin Operasional (`/admin`):** Autentikasi terpisah (`PAHAMIN_ADMIN_EMAIL` + RPC `akses_admin()` + cookie ketat `/admin`), ringkasan agregat `ringkasan_admin()`, batas LLM (`GET /llm/limits`), kelola akun via Edge Function `admin-pengguna`, serta moderasi status laporan `umpan_balik`. *(Unit/mock teruji; deployment live `/admin` & `P2` tercatat `Pending Live Verification` pada [DUPL.md](docs/testing/DUPL.md).)*

---

## Arsitektur & Tools yang Digunakan

### Alur Kerja Sistem (*End-to-End Architecture*)

```mermaid
flowchart LR
    U["Browser Mahasiswa &amp; Admin<br/>(Next.js UI + 6 Zustand Stores + Zod)"]
    GW["Next.js Server Gateway &amp; Admin<br/>(/api/ai/*, /api/tasks/*, /admin, proxy.ts)"]
    API["FastAPI AI Engine<br/>(PyMuPDF, Pydantic StrictModel, RAG, Recommend)"]
    OL["AiClient Protocol<br/>(Ollama Lokal / Gemini Cloud 768d)"]
    SB["Supabase Cloud / PostgreSQL<br/>(Auth, pgvector 13 Tabel RLS, pg_cron, Storage, 2 Edge Functions)"]

    U <-->|"HTTPS / Cookies SSR / Realtime"| GW
    U <-->|"CRUD Tugas, Akademik, Kalender, Profil, Notif, Upload PDF (RLS JWT)"| SB
    GW <-->|"Bearer JWT + X-Request-ID"| API
    GW <-->|"JWT Admin / Hapus Akun Mandiri"| SB
    API <-->|"Embedding 768d &amp; Generasi JSON/Teks"| OL
    API <-->|"Download PDF, RPC cari_potongan, Simpan Chat"| SB
```

### Tech Stack & Perkakas Proyek

| Lapisan | Teknologi & Paket Utama | Peran di Dalam Sistem |
|---|---|---|
| **Frontend & Gateway (`web/`)** | Next.js `16.5.3` (App Router), React `19.2.8`, TypeScript `strict`, Tailwind CSS `v4`, shadcn/ui (`@base-ui/react`), Lucide React | `17` halaman antarmuka, `9` route handler server (`/api/ai/*`, `/api/tasks/*`, `/auth/callback`), dan `web/proxy.ts`. |
| **State, Form & Validasi** | Zustand `5.0.15`, Zod `4.6.5`, React Hook Form `7.88.0`, `@hello-pangea/dnd` `18.0.1`, `next-themes`, Sonner | `6` Zustand store dengan optimistik rollback & lock versi (`BR-21`), validasi skema klien-server, & notifikasi toast. |
| **Backend AI Engine (`api/`)** | Python `3.10+`, FastAPI `0.141.1`, Uvicorn `0.53.0`, PyMuPDF `1.28.2`, Pydantic `2.13.5` | `8` endpoint aktif: validasi PDF, chunking berhalaman, embedding, RAG + sanitasi sitasi, ringkasan, ekstraksi PDF, parsing & rekomendasi tugas, dan `/llm/limits`. |
| **Model AI (`AiClient`)** | Lokal default: Ollama `nomic-embed-text` (`768d`) + `qwen2.5:3b` · Cloud opsional: Gemini `gemini-embedding-001` (`768d` L2-norm) + `gemini-2.5-flash` | Antarmuka terabstraksi tanpa transmisi data keluar pada Profil Lokal (`NFR-PRV-01`) dan TLS + consent pada Profil Cloud (`NFR-PRV-06`). |
| **Database, Storage & Edge (`backend/`)** | Supabase Auth, PostgreSQL + `pgvector` HNSW, `pg_cron`, Storage (`dokumen-pdf`), Edge Functions (`admin-pengguna`, `hapus-akun-mandiri`) | **`14` tabel ber-RLS** melalui **`11` berkas migrasi** (`202611180001` s.d. `202612270001`), trigger kuota/anti-siklus/status/streak, monitoring layanan/maintenance, dan operasi auth privileged terisolasi. |
| **Pengujian, Metrik & CI/CD** | Python `unittest`, Node `--test`, Vitest `4.1.12`, ESLint, `tsc`, GitHub Actions, Radon `6.0.1`, Lizard `1.26.2` | **`200/200`** unit test lokal lulus (`46` Python + `14` Node + **`140` Vitest pada `36` file**), CI workflow, dan pelacakan kompleksitas kode. |

---

## Akses WebApp

- **Live Preview WebApp:** **[https://pahamin-web.vercel.app](https://pahamin-web.vercel.app)**

---

## Mulai Cepat

<details>
<summary><strong>Panduan Instalasi Lokal (Next.js + FastAPI + Ollama + Supabase)</strong></summary>

### 1. Prasyarat
- **Node.js** (`v20+`) & **npm**, **Python `3.10+`**, proyek **Supabase** aktif (ekstensi `vector` & `pg_cron`), dan **Ollama** lokal (`http://127.0.0.1:11434`).

### 2. Siapkan Database Supabase (`11` Migrasi) & Model Ollama
1. Di **Supabase Dashboard → SQL Editor**, jalankan berurutan **11 berkas migrasi** di [`backend/supabase/migrations/`](backend/supabase/migrations/) mulai `202611180001_forms.sql` hingga `202612270001_admin_monitoring_maintenance.sql` *(lihat rincian urutan pada [RUNBOOK_LOKAL.md](docs/panduan/RUNBOOK_LOKAL.md))*.
2. Deploy kedua **Supabase Edge Functions**: [`admin-pengguna`](backend/supabase/functions/admin-pengguna/index.ts) dan [`hapus-akun-mandiri`](backend/supabase/functions/hapus-akun-mandiri/index.ts).
3. Unduh model lokal Ollama:
   ```bash
   ollama pull nomic-embed-text
   ollama pull qwen2.5:3b
   ```

### 3. Konfigurasi `.env` dan Jalankan Layanan
Salin [`web/.env.example`](web/.env.example) → `web/.env.local` dan [`api/.env.example`](api/.env.example) → `api/.env` (tanpa pernah menaruh `SUPABASE_SERVICE_ROLE_KEY`), lalu jalankan dua terminal:

```powershell
# Terminal 1 — Backend AI FastAPI
api\.venv\Scripts\python.exe -m uvicorn main:app --app-dir api --host 127.0.0.1 --port 8000 --reload

# Terminal 2 — Frontend Next.js
npm --prefix web run dev -- -H 127.0.0.1 -p 3000
```

> Langkah terperinci Docker Compose, hosting cloud Vercel/Render + Gemini API, backup, & troubleshooting tersedia di **[RUNBOOK_LOKAL.md](docs/panduan/RUNBOOK_LOKAL.md)** dan **[deployment-design.md](docs/design/deployment-design.md)**.

</details>

<details>
<summary><strong>Verifikasi Pengujian Otomatis &amp; Pemeriksaan Statis Lokal</strong></summary>

```powershell
# 1. Unit test Backend AI (46/46 Python unittest)
api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v

# 2. Kontrak Zod, CSRF & Benchmark Sintetis (14/14 Node test)
node --test web\tests\ruang-paham.test.mjs

# 3. Frontend Store, Parser, Admin & UI (140/140 Vitest pada 36 berkas)
npm --prefix web test

# 4. Typecheck, ESLint & Compile Python
./web/node_modules/.bin/next typegen web
./web/node_modules/.bin/tsc --noEmit -p web/tsconfig.json
npm --prefix web run lint
api\.venv\Scripts\python.exe -m compileall -q api
```

</details>

---

## Struktur Repository

```text
pahamin/
├── api/                          # Backend AI FastAPI (PyMuPDF, chunking, RAG, extract, recommend, /llm/limits)
├── backend/                      # Database & serverless functions Supabase
│   └── supabase/
│       ├── functions/            # Edge Functions terisolasi: admin-pengguna & hapus-akun-mandiri
│       ├── migrations/           # 10 berkas migrasi SQL DDL, RLS 13 tabel, pgvector, triggers, pg_cron
│       └── queries/              # verifikasi_crud_dan_rls.sql (cakupan awal 6 tabel)
├── docs/                         # Dokumentasi Rekayasa Perangkat Lunak Terstandar
│   ├── audit/                    # Laporan Audit Dokumentasi & Konsistensi Kode (AUD-PAHAMIN-001)
│   ├── requirements/             # SKPL.md (induk) + scope, 87 FR, 54 NFR, 22 UC, 25 BR, & acceptance-criteria
│   ├── design/                   # DPPL.md (induk) + architecture, component, db, api, process, security, ui, error, deploy
│   ├── diagrams/                 # Diagram Mermaid terorganisasi (use-case, architecture, database, sequence, activity, deployment)
│   ├── testing/                  # test-plan.md, test-case.md, traceability-matrix.md (RTM), & DUPL.md
│   ├── decisions/                # Architecture Decision Records (ADR-01..15)
│   ├── governance/               # Versioning policy, baseline rilis, change impact, review & release checklists
│   ├── panduan/                  # .cursorrules, User Manual, Runbook Lokal, UI Reference, SCM Standard, & Panduan Tim
│   ├── qa/                       # Arsip Sprint 0–3 QA, Audit Merge Opsi B, OO Metric, & screenshot bukti live
│   ├── design-reference/         # Design brief & 31 ekspor layar Figma
│   ├── spesifikasi/, perancangan/, arsip/, prompts/  # Arsip historis & template prompt peran AI
├── web/                          # Frontend Next.js 16, Tailwind v4, Zustand, Zod, Vitest, /admin, & Server Gateways
├── CHANGELOG.md                  # Catatan rilis v0.1.0 – v2.0.0 (kandidat pra-tag)
├── docker-compose.yml            # Orkestrasi container api + web lokal
├── .cursorrules & AGENTS.md      # Otoritas aturan proyek (merujuk docs/panduan/.cursorrules)
└── README.md                     # Dokumen utama repository
```

---

## Pusat Dokumentasi & QA

| Kategori | Dokumen Terstandar Utama | Isi Ringkas |
|---|---|---|
| **Audit & Tata Kelola** | [Laporan Audit](docs/audit/repository-documentation-audit.md) · [Baseline Rilis](docs/governance/RELEASE_BASELINE.md) · [Kebijakan Versioning](docs/governance/DOCUMENTATION_VERSIONING_POLICY.md) · [Prosedur Perubahan & Checklist](docs/governance/CHANGE_MANAGEMENT_PROCEDURE.md) | Audit menyeluruh kode vs dokumen, matriks konsistensi, pemetaan versi `v0.3.0`–`P2`, & panduan tata kelola PR/rilis. |
| **Spesifikasi (`SKPL v2.1`)** | [SKPL.md](docs/requirements/SKPL.md) · [Business Rules](docs/requirements/business-rules.md) · [FR (`87`)](docs/requirements/functional-requirements.md) · [NFR (`54`)](docs/requirements/non-functional-requirements.md) · [Use Cases (`22`)](docs/requirements/use-case-specification.md) | `5 BG`, `25 BR` + 15 analisis edge case + `6 DT` + `4 STT`, `87 FR`, `54 NFR`, `22 UC`, dan kriteria penerimaan terukur. |
| **Perancangan (`DPPL v2.1`)** | [DPPL.md](docs/design/DPPL.md) · [Database (`14` Tabel)](docs/design/database-design.md) · [API Contract](docs/design/api-contract.md) · [Security](docs/design/security-design.md) · [Error Handling](docs/design/error-handling.md) · [ADRs](docs/decisions/architecture-decision-records/README.md) | Arsitektur terpadu, skema 11 migrasi SQL, kontrak API aktual (`+` catatan `/tasks/confirm`), penanganan 12 kondisi error, diagram Mermaid, & `ADR-01..15`. |
| **Pengujian (`QA`)** | [DUPL.md](docs/testing/DUPL.md) · [RTM (`traceability-matrix.md`)](docs/testing/traceability-matrix.md) · [Test Plan](docs/testing/test-plan.md) · [Test Case](docs/testing/test-case.md) · [Arsip Sprint QA](docs/qa/README.md) | Hasil nyata **`200/200`** uji unit lokal, benchmark Sprint 3, pemisahan tegas bukti unit vs verifikasi live tertunda, & laporan metrik `Radon`/`Lizard`. |
| **Panduan Pengguna & Ops** | [USER_MANUAL.md](docs/panduan/USER_MANUAL.md) · [RUNBOOK_LOKAL.md](docs/panduan/RUNBOOK_LOKAL.md) · [UI Reference](docs/panduan/UI_DESIGN_REFERENCE.md) · [Standar Kode (`.cursorrules`)](docs/panduan/.cursorrules) | Panduan pengguna akhir, runbook setup lokal/Docker/Cloud `11` migrasi + `2` Edge Functions, & standar coding proyek. |
