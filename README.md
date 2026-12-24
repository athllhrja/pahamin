# PahaMIn

**PahaMIn** (*Partner Belajar Mahasiswa Indonesia*) adalah aplikasi web produktivitas akademik berbasis kecerdasan buatan lokal untuk membantu mahasiswa mengelola beban belajar sekaligus—mulai dari merapikan prioritas tugas harian dengan **Matriks Eisenhower** hingga memahami materi perkuliahan berbentuk PDF melalui asisten belajar **Ruang Paham** (*Retrieval-Augmented Generation* / RAG). Dikembangkan oleh **Tim INTERCORP** (S1 Informatika, Universitas Telkom Kampus Surabaya), PahaMIn dirancang dengan arsitektur berlapis (*Next.js SSR Gateway + FastAPI + Ollama lokal + Supabase PostgreSQL/`pgvector`*) agar dokumen materi kuliah dan data tugas mahasiswa tetap privat, cepat diakses secara lokal, dan terhindar dari jawaban halusinasi.

### Mengapa & Apa yang Disediakan PahaMIn

- **Ruang Paham — Asisten Materi PDF Anti-Halusinasi (`/ruang-paham`):** Mahasiswa dapat mengunggah diktat atau slide kuliah berformat PDF (hingga `5 MB`, pemrosesan hingga `20` halaman per dokumen, kuota `10` dokumen aktif per akun). Sistem mengekstrak teks, memecahnya menjadi potongan terindeks vektor `768`-dimensi (`nomic-embed-text` + `pgvector`), lalu menyediakan ringkasan materi otomatis (*Ringkas Materi* / *Buat Ulang Ringkasan*) serta sesi tanya jawab adaptif dalam tiga gaya penjelasan (**Santai**, **Analogi**, dan **Step-by-step**) menggunakan model lokal `qwen2.5:3b`. Setiap jawaban dilengkapi sitasi halaman sumber (`Sumber: Halaman X`), sementara pertanyaan di luar isi dokumen ditolak secara aman dengan penanda **Di luar cakupan materi** (ambang kemiripan semantik terkalibrasi `0,65`).
- **Matriks Tugas Eisenhower (`/matrix`):** Membantu mahasiswa memilah tugas kuliah ke dalam empat kuadran prioritas—**Do** (*Urgent & Important*), **Decide** (*Important, Not Urgent*), **Delegate** (*Urgent, Not Important*), dan **Delete** (*Neither*)—secara otomatis sesuai aturan urgensi/kepentingan (`BR-01`). Mendukung pemindahan kuadran via *drag-and-drop* (`@hello-pangea/dnd`) maupun kontrol pemilih ramah keyboard & layar mobile `360px`, penyuntingan dan penghapusan berkonfirmasi, serta *rollback* otomatis bila mutasi gagal.
- **Pelacakan Aktivitas Belajar, Profil & Personalisasi (`/profile`, `/settings`, `/pengaturan`, `/pengaturan/chat`, `/bantuan`):** Memantau jumlah dokumen terproses, tugas terselesaikan, dan **streak belajar** harian otomatis lewat trigger basis data; mengatur gaya penjelasan AI (`/pengaturan/chat`), tema tampilan (**Terang**, **Gelap**, **Ikuti Sistem**), ukuran teks (**Kecil**, **Normal**, **Besar**), preferensi bahasa dan notifikasi; serta mengakses FAQ akordion maupun pelaporan bug/umpan balik.
- **Privasi Data & Keamanan Terstruktur:** Autentikasi pengguna dikelola lewat Supabase Auth (email/password, `/forgot-password`, `/reset-password`, serta OAuth PKCE Google, GitHub, dan Discord lewat `/auth/callback`) & proteksi rute server (`web/proxy.ts`), seluruh permintaan AI melalui gateway server Next.js (`/api/ai/*` dengan pengecekan CSRF `Origin`, penerusan JWT, dan *rate limit*), pemrosesan AI berjalan lokal tanpa mengirim PDF ke LLM cloud pihak ketiga, serta isolasi data lintas akun ditegakkan melalui kebijakan *Row-Level Security* (RLS) pada keenam tabel dan bucket privat `dokumen-pdf`.

## Tampilan Aplikasi PahaMIn

### Halaman Awal (Landing Page)
![Halaman Awal PahaMIn](docs/panduan/assets/landing-page.png)

### Ruang Paham (RAG PDF, Gaya Penjelasan & Ringkasan Otomatis)
![Workspace Ruang Paham](docs/panduan/assets/ruang-paham-ringkasan.png)

### Matriks Tugas Eisenhower & Kalender Klik Tenggat
![Matriks Tugas Eisenhower PahaMIn](docs/panduan/assets/matrix-eisenhower.png)

> Panduan visual lengkap untuk seluruh halaman (`/login`, `/ruang-paham`, `/matrix`, **Kalender Tenggat**, `/pengaturan/chat`, `/profile`, `/settings`, `/bantuan`, serta tampilan mobile `360px` & Dark Mode) tersedia pada **[User Manual PahaMIn](docs/panduan/USER_MANUAL.md)**.

## Status Proyek (`v0.3.0` → Cabang Sprint 3 Menuju `v1.0.0`)

- Frontend Next.js (`web/`) mencakup landing page (`/`), autentikasi Supabase (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`, `proxy.ts`), Matriks Tugas (`/matrix` dengan drag-and-drop `@hello-pangea/dnd`, *scroll internal* 2×2, input tugas bahasa natural + konfirmasi draf `/api/tasks/*`, store Zustand, tenggat, serta dialog ubah/hapus tugas), Ruang Paham (`/ruang-paham`), Profil (`/profile`), Pengaturan Gaya Chat (`/pengaturan/chat`), Setelan & Bantuan (`/settings`, `/pengaturan`, `/bantuan` untuk preferensi & `umpan_balik`), security headers (`web/next.config.ts`), dan route handler gateway AI (`/api/ai/process`, `/api/ai/summary/[document_id]`, `/api/ai/chat`).
- Backend FastAPI (`api/`) menyediakan endpoint `/health`, `/documents/process`, `/documents/{document_id}/summary`, dan `/chat` untuk ekstraksi PDF (PyMuPDF), chunking, embedding Ollama (`nomic-embed-text`), pencarian vektor Supabase `pgvector`, pembersihan bucket rate limit, serta generasi jawaban RAG.
- Skema database dan kebijakan RLS tersimpan di `backend/supabase/migrations/` (`6` berkas migrasi berurutan termasuk `202612240001_tugas_tenggat.sql`), sedangkan skrip uji SQL `INSERT`/`SELECT`/isolasi RLS 6 tabel berada di `backend/supabase/queries/`.
- Desain UI/UX di `docs/design-reference/figma-exports/` menjadi acuan visual utama. Jangan membuat ulang desain dari nol atau mengganti arah visualnya.
- Seluruh pengujian lokal **Pengujian 1–5** telah selesai dan lulus: migrasi [202612240001_tugas_tenggat.sql](backend/supabase/migrations/202612240001_tugas_tenggat.sql) & skrip [verifikasi_crud_dan_rls.sql](backend/supabase/queries/verifikasi_crud_dan_rls.sql) di SQL Editor Supabase Dashboard (`rls_*_terlihat = 0`), Ruang Paham RAG + *quick prompt/keyword fallback* & auto-collapse ringkasan, Matriks DnD + kalender klik tenggat, Auth + Discord/GitHub OAuth live (*Google OAuth menunggu verifikasi kartu pada akun Google Cloud*), serta tampilan `360px` + Dark Mode. **RTM final** telah disusun di [RTM_PahaMIn.md](docs/qa/RTM_PahaMIn.md) bersama [AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md](docs/qa/AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md) dan [laporan QA Sprint 3](docs/qa/sprint-3-rencana-uat-keamanan.md); seluruh artefak siap untuk pembuatan tag rilis `v1.0.0`.

## Struktur Repository

```text
pahamin/
├── api/                         # Backend AI FastAPI (ekstraksi PDF, RAG, Ollama)
├── backend/                     # Skema, migrasi, dan kueri verifikasi database Supabase
│   └── supabase/
│       ├── migrations/          # 6 berkas SQL DDL, RLS, pgvector, pg_cron, & kolom tenggat
│       └── queries/             # Skrip SQL verifikasi INSERT, SELECT, RPC, dan isolasi RLS
├── docs/                        # Dokumentasi rekayasa, manajemen proyek, QA, dan acuan desain
│   ├── arsip/                   # Arsip laporan responsi dan ringkasan produk awal
│   ├── design-reference/        # Design brief dan ekspor layar Figma (31 PNG)
│   ├── manajemen-proyek/        # Artefak manajemen proyek (PC & PMP)
│   │   ├── PC/                  # Dokumen dan aset Project Charter
│   │   └── PMP/                 # Dokumen dan aset Project Management Plan
│   ├── panduan/                 # Panduan tim, User Manual, runbook lokal, prompt, & aturan coding
│   ├── perancangan/             # DPPL v1.4, Class Diagram, & Pemodelan Prosedural/Navigasi
│   ├── prompts/                 # Template prompt peran AI
│   ├── qa/                      # Laporan QA, RTM, DUPL, Code Review, & Laporan OO Metric Week 14
│   └── spesifikasi/             # SKPL v1.4 dan Product Requirements Document (PRD)
├── web/                         # Frontend Next.js & gateway server /api/ai/*
├── CHANGELOG.md                 # Catatan riwayat versi SemVer (v0.1.0 – v0.3.0 + Unreleased Sprint 3)
├── .cursorrules                 # Penunjuk untuk tool ke aturan coding lengkap
├── .gitignore                   # Aturan file yang tidak dimasukkan ke Git
├── AGENTS.md                    # Instruksi untuk coding agent
└── README.md                    # Panduan awal proyek
```

## Teknologi

- Frontend: Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, dan Supabase SSR.
- Backend AI: FastAPI, Python, PyMuPDF, Supabase pgvector, dan Ollama.
- Database dan autentikasi: Supabase.

Gunakan berkas manifest masing-masing aplikasi sebagai sumber versi dependency: `web/package.json` dan `api/requirements.txt`.

## Persiapan UI/UX

Desain Figma yang sudah dibuat adalah sumber visual utama. Sebelum membangun atau mengubah halaman, baca:

- `docs/panduan/UI_DESIGN_REFERENCE.md`
- `docs/design-reference/figma-exports/`
- Bagian UI pada `docs/spesifikasi/project-requirements.md`

Bangun tampilan dengan komponen web yang berfungsi. PNG hanya menjadi referensi, bukan gambar screenshot untuk menggantikan halaman. Jika suatu keadaan atau interaksi tidak dijelaskan oleh desain dan dokumen, klarifikasi sebelum membuat perubahan visual yang substantif.

## Prasyarat

- Node.js dan npm untuk frontend.
- Python dan pip untuk backend.
- Project Supabase untuk database dan autentikasi saat integrasi tersebut dikerjakan.
- Ollama dan model yang disepakati tim untuk fitur AI saat pipeline RAG dikerjakan.

## Menjalankan Frontend

Buka terminal di folder `web`, lalu jalankan:

```bash
npm ci
```

Buat `web/.env.local` berdasarkan `web/.env.example`:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
FASTAPI_URL=http://127.0.0.1:8000
```

Nilai Supabase berasal dari pengaturan project Supabase. `NEXT_PUBLIC_SUPABASE_ANON_KEY` adalah kunci publik untuk client; `FASTAPI_URL` dipakai oleh route handler sisi server (DD-01) dan tidak boleh diberi awalan `NEXT_PUBLIC_`. Jangan masukkan service role key atau secret server ke berkas frontend.

Kemudian, dari folder `web`, jalankan (terikat ke loopback `127.0.0.1`):

```bash
npm run dev -- -H 127.0.0.1 -p 3000
```

Buka `http://127.0.0.1:3000` di browser.

## Menjalankan Backend AI

Buat dan aktifkan virtual environment Python di folder `api`, lalu pasang dependency:

```bash
python -m venv .venv
```

Di Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Di macOS/Linux:

```bash
source .venv/bin/activate
```

Lanjutkan dari folder `api`:

```bash
python -m pip install -r requirements.txt
```

Salin `api/.env.example` menjadi `api/.env` dan isi nilai yang diperlukan ketika integrasi Ollama atau Supabase backend dikerjakan. Sesuai keputusan desain `DD-02`, FastAPI mengakses Supabase menggunakan `SUPABASE_ANON_KEY` dan meneruskan JWT pengguna agar Row Level Security (RLS) selalu berlaku; `SUPABASE_SERVICE_ROLE_KEY` tidak dipakai oleh aplikasi dan tidak boleh disimpan di `.env` aplikasi maupun repository.

Jalankan server lokal dari folder `api` (terikat ke loopback `127.0.0.1`):

```bash
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Endpoint pemeriksaan kesehatan tersedia di `http://127.0.0.1:8000/health`, serta endpoint fitur AI pada `/documents/process`, `/documents/{document_id}/summary`, dan `/chat`.

> **Catatan CORS:** FastAPI perlu mengizinkan CORS untuk `http://localhost:3000` agar permintaan dari frontend Next.js lokal tidak diblokir browser.

## Panduan Proyek

- `docs/spesifikasi/project-requirements.md`: kebutuhan produk (PRD), scope, alur pengguna, dan keputusan produk.
- `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md`: Spesifikasi Kebutuhan Perangkat Lunak (SRS) v1.4 (Baseline Sprint 3).
- `docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md`: Deskripsi Perancangan Perangkat Lunak (SDD) v1.4 (Baseline Sprint 3).
- `docs/perancangan/Class_Diagram_PahaMIn.md`: class diagram domain dan layanan beserta evaluasi normalisasi 1NF–3NF serta pemetaan implementasi login, RAG, Matriks, dan Setelan.
- `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`: DFD Level 0/1, Decision Table `BR-01`, PSPEC proses inti, dan peta navigasi situs aktual.
- `backend/supabase/queries/verifikasi_crud_dan_rls.sql`: skrip transaksi SQL untuk uji `INSERT`, `UPDATE`, `SELECT`, RPC, dan isolasi RLS seluruh 6 tabel.
- `docs/manajemen-proyek/PC/` dan `docs/manajemen-proyek/PMP/`: dokumen serta aset visual Project Charter dan Project Management Plan.
- `docs/design-reference/design-brief.md`: keputusan dan spesifikasi desain sebelum implementasi UI.
- `docs/panduan/UI_DESIGN_REFERENCE.md`: aturan implementasi desain Figma.
- `docs/design-reference/figma-exports/`: ekspor 31 layar UI/UX Figma.
- `docs/arsip/`: arsip historis laporan progres awal ([Laporan Responsi 4 Des 2026](docs/arsip/Laporan_Responsi_Progress_PahaMIn.md) dan ringkasan produk awal).
- `docs/panduan/README.md`: indeks isi folder panduan.
- `docs/panduan/USER_MANUAL.md`: panduan pengguna akhir (*End-User Manual*) untuk mahasiswa (*Ruang Paham, Matriks Tugas, Profil, Setelan/Bantuan, troubleshooting*).
- `docs/panduan/KONSTRUKSI_SCM_DAN_CODE_STANDARD.md`: rangkuman perencanaan konstruksi (*Controlling Works*), manajemen konfigurasi (SCM/Git), pemrograman defensif, dan standar kode untuk pembaca umum & penilai.
- `docs/panduan/RUNBOOK_LOKAL.md`: panduan instalasi dan administrasi lokal (*Supabase, SQL migrations, .env, Ollama*).
- `docs/panduan/Panduan_Prompt_AI.md`: cara memilih dan menggunakan prompt peran AI.
- `docs/panduan/.cursorrules`: satu-satunya sumber lengkap aturan coding dan arsitektur.
- `AGENTS.md` dan `.cursorrules` di root: penunjuk agar coding agent/tool membaca aturan lengkap tersebut.
- `docs/panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.docx`: panduan persiapan anggota tim.

## Versioning & Quality Assurance

- **Riwayat Versi:** Lihat [CHANGELOG.md](CHANGELOG.md) untuk daftar perubahan per sprint (`v0.1.0` → `v0.2.0` → `v0.3.0` + `[Unreleased]` Sprint 3 menuju `v1.0.0`).
- **Laporan QA, RTM & DUPL:** Lihat [docs/qa/RTM_PahaMIn.md](docs/qa/RTM_PahaMIn.md), [docs/qa/README.md](docs/qa/README.md), dan [docs/qa/DUPL_PahaMIn_INTERCORP.md](docs/qa/DUPL_PahaMIn_INTERCORP.md).

Sebelum mengerjakan tugas, periksa status Git agar perubahan lokal anggota tim tetap aman. Jangan mengirim kredensial, password, API key, atau isi berkas `.env` ke Git atau prompt AI.
