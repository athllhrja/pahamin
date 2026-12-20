# PahaMIn

PahaMIn adalah aplikasi web Software as a Service (SaaS) yang dikembangkan oleh tim INTERCORP untuk membantu pelajar dan mahasiswa mengelola prioritas tugas dengan Matriks Eisenhower serta memahami materi akademik melalui Ruang Paham berbasis dokumen PDF dengan pendekatan Retrieval-Augmented Generation (RAG).

## Baseline Manajemen Proyek (PMP 40 Minggu)

Pada branch `manajemen-proyek-TIK`, seluruh dokumen manajemen proyek dan spesifikasi diselaraskan dengan **Project Charter** serta **Project Management Plan (PMP) 40 Minggu** INTERCORP pasca-revisi:

- **Tim Proyek (6 Peran):** Calvin Immanuel Lado (Project Manager), Nadia Putri Maheswari (System Analyst), Andi Athallah Radja (Backend & AI/API Engineer), Krisna Putra Wicaksana (Frontend Engineer / UI Designer), Bagas Pratama (QA Engineer), dan Dimas Arya Prakoso (DevOps Engineer).
- **Model Layanan & Monetisasi:** Freemium — paket **Free** (2 unggahan PDF & 15 pertanyaan AI per bulan) dan paket **Plus** (Rp39.000/bulan; 20 unggahan PDF & 200 pertanyaan AI per bulan) dengan integrasi payment gateway **Midtrans**.
- **Keputusan Konsep AI:** Ruang Paham memakai arsitektur **Retrieval-Augmented Generation (RAG)** berbasis **Amazon Bedrock** dan **PostgreSQL `pgvector`** (bukan non-RAG full-context) untuk menjamin akurasi sitasi halaman ≥90%, mencegah halusinasi, mengendalikan biaya token cloud, dan menjaga isolasi data per pengguna.
- **Pelatihan & Dukungan AI Tim:** Hanya satu pelatihan wajib yaitu **Pelatihan Penggunaan AI secara Efektif dan Aman (W03, 10 jam)** yang diadakan karena **INTERCORP menyediakan langganan ChatGPT Pro gratis (Rp0 beban anggaran proyek)** bagi seluruh enam anggota tim, disertai dana pengembangan kompetensi individu.
- **Target Arsitektur Pilot (AWS Jakarta):** Next.js frontend, FastAPI backend, Amazon EC2, Amazon RDS for PostgreSQL (`pgvector`), Amazon S3, Amazon Bedrock, AWS Security Services (WAF, KMS, Secrets Manager, Cognito), Amazon CloudWatch, AWS Backup, GitHub Actions CI/CD, dan Midtrans.
- **Pelaksanaan Pilot & Serah Terima:** 40 minggu kerja (W01–W40) termasuk 6 sprint konstruksi (W13–W24), pengujian/UAT (W25–W29), pilot komersial 8 minggu (W30–W37; target 500 akun terdaftar, 250 MAU [225 Free & 25 Plus], 25 pengguna bersamaan), evaluasi (W38), serah terima operasional (W39), dan penutupan proyek (W40).

## Status Implementasi Prototipe Lokal Saat Ini

Dokumentasi pada branch ini menyelaraskan spesifikasi dan artefak manajemen proyek dengan baseline PMP 40 minggu, sedangkan **kode aplikasi prototipe lokal** di `web/`, `api/`, dan `backend/` dipertahankan tanpa modifikasi sebagai prototipe validasi awal:

- **Frontend Next.js (`web/`):** Mencakup landing page, autentikasi (`/login`, `/register`, `proxy.ts`), Matriks Tugas (`/matrix`), Ruang Paham (`/ruang-paham`), Profil (`/profile`), dan route handler gateway AI (`/api/ai/process`, `/api/ai/summary/[document_id]`, `/api/ai/chat`).
- **Backend FastAPI (`api/`):** Menyediakan endpoint `/health`, `/documents/process`, `/documents/{document_id}/summary`, dan `/chat` untuk ekstraksi PDF (`PyMuPDF`), chunking, embedding lokal (`Ollama`), pencarian vektor `pgvector`, dan pipeline RAG.
- **Database Lokal (`backend/supabase/migrations/`):** Skema SQL dan kebijakan RLS prototipe untuk Supabase PostgreSQL (`pgvector`), sedangkan target deployment pilot pada PMP direncanakan pada **AWS RDS PostgreSQL (`pgvector`)**, **Amazon S3**, **Cognito**, **Amazon Bedrock**, dan **Midtrans**.
- **Acuan UI/UX:** Desain Figma di `docs/design-reference/figma-exports/` (31 layar PNG) menjadi acuan visual utama.

## Struktur Repository

```text
pahamin/
├── api/                         # Prototipe Backend AI FastAPI (ekstraksi PDF, pipeline RAG)
├── backend/                     # Skema dan migrasi database prototipe (SQL + RLS + pgvector)
│   └── supabase/migrations/
├── docs/                        # Dokumentasi rekayasa, manajemen proyek, dan acuan desain
│   ├── design-reference/        # Ekspor layar Figma (31 PNG)
│   ├── manajemen-proyek/        # Artefak manajemen proyek (PC & PMP 40 Minggu)
│   │   ├── PC/                  # Project_Charter_PahaMIn_Baru.docx
│   │   └── PMP/                 # PMP, HR Plan, PPT, Diagram WBS/Gantt 40M/OBS/Histogram
│   ├── panduan/                 # Panduan tim, prompt, desain, dan aturan coding
│   └── prompts/                 # Template prompt peran AI
├── web/                         # Frontend Next.js & gateway server /api/ai/*
├── .cursorrules                 # Penunjuk untuk tool ke aturan coding lengkap
├── .gitignore                   # Aturan file yang tidak dimasukkan ke Git
├── AGENTS.md                    # Instruksi untuk coding agent
└── README.md                    # Panduan awal proyek
```

## Teknologi (Baseline PMP vs Prototipe Lokal)

| Lapisan | Baseline Target PMP (AWS Pilot) | Prototipe Lokal Saat Ini (`web/` & `api/`) |
|---|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS, shadcn/ui | Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Supabase SSR |
| Backend & AI | FastAPI (Python), PyMuPDF, Amazon Bedrock (RAG) | FastAPI (Python), PyMuPDF, Ollama lokal (`nomic-embed-text`) |
| Database & Vector | Amazon RDS for PostgreSQL + `pgvector` | Supabase PostgreSQL + `pgvector` + RLS |
| Auth & Storage | AWS Cognito & Amazon S3 | Supabase Auth & Supabase Storage |
| Pembayaran | Midtrans (paket Free & Plus) | Belum diimplementasikan pada prototipe lokal |
| Infra & CI/CD | AWS EC2, VPC/ALB/WAF, CloudWatch, AWS Backup, GitHub Actions | Loopback lokal (`127.0.0.1`) |

Gunakan berkas manifest masing-masing aplikasi sebagai sumber versi dependency prototipe lokal: [`web/package.json`](web/package.json) dan [`api/requirements.txt`](api/requirements.txt).

## Persiapan UI/UX

Desain Figma yang sudah dibuat adalah sumber visual utama. Sebelum membangun atau mengubah halaman, baca:

- [`docs/panduan/UI_DESIGN_REFERENCE.md`](docs/panduan/UI_DESIGN_REFERENCE.md)
- [`docs/design-reference/figma-exports/`](docs/design-reference/figma-exports/README.md)
- [`docs/project-requirements.md`](docs/project-requirements.md)

Bangun tampilan dengan komponen web yang berfungsi. PNG hanya menjadi referensi, bukan gambar screenshot untuk menggantikan halaman.

## Menjalankan Prototipe Lokal (`web/` & `api/`)

### Prasyarat

- Node.js dan npm untuk frontend (`web/`).
- Python dan pip untuk backend (`api/`).
- Layanan Supabase dan Ollama lokal apabila menjalankan kode prototipe apa adanya di mesin pengembang.

### Menjalankan Frontend

Buka terminal di folder `web`, pasang dependency, dan buat `web/.env.local` berdasarkan `web/.env.example`:

```bash
npm ci
```

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
FASTAPI_URL=http://127.0.0.1:8000
```

Jalankan server pengembangan (terikat ke loopback `127.0.0.1`):

```bash
npm run dev -- -H 127.0.0.1 -p 3000
```

Buka `http://127.0.0.1:3000` di browser.

### Menjalankan Backend AI

Dari folder `api`, siapkan virtual environment dan pasang dependency:

```bash
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Salin `api/.env.example` menjadi `api/.env` dan isi nilainya. Jalankan FastAPI pada loopback `127.0.0.1`:

```bash
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Endpoint pemeriksaan kesehatan tersedia di `http://127.0.0.1:8000/health`, serta endpoint AI pada `/documents/process`, `/documents/{document_id}/summary`, dan `/chat`.

## Indeks Dokumentasi Proyek

- [`docs/manajemen-proyek/PC/Project_Charter_PahaMIn_Baru.docx`](docs/manajemen-proyek/PC/Project_Charter_PahaMIn_Baru.docx): Project Charter INTERCORP (40 minggu, selaras PMP).
- [`docs/manajemen-proyek/PMP/PMP_PahaMIn_INTERCORP_v2.docx`](docs/manajemen-proyek/PMP/PMP_PahaMIn_INTERCORP_v2.docx): Project Management Plan 40 Minggu (revisi konsep RAG, pelatihan AI tunggal + ChatGPT Pro gratis, dan strategi team bonding).
- [`docs/manajemen-proyek/PMP/Project_Human_Resource_Management_PahaMIn.docx`](docs/manajemen-proyek/PMP/Project_Human_Resource_Management_PahaMIn.docx): Rencana SDM 6 peran, alokasi 6.455 jam, dan program team bonding.
- [`docs/manajemen-proyek/PMP/PPT_PahaMIn_Final_Selaras_PMP.pptx`](docs/manajemen-proyek/PMP/PPT_PahaMIn_Final_Selaras_PMP.pptx): Slide presentasi PMP yang telah diselaraskan.
- [`docs/project-requirements.md`](docs/project-requirements.md): Product Requirements Document (PRD) selaras PMP.
- [`docs/SKPL_PahaMIn_INTERCORP_v1.3.md`](docs/SKPL_PahaMIn_INTERCORP_v1.3.md): Spesifikasi Kebutuhan Perangkat Lunak (SRS).
- [`docs/DPPL_PahaMIn_INTERCORP_v1.3.md`](docs/DPPL_PahaMIn_INTERCORP_v1.3.md): Deskripsi Perancangan Perangkat Lunak (SDD).
- [`docs/Class_Diagram_PahaMIn.md`](docs/Class_Diagram_PahaMIn.md): Model kelas domain dan layanan beserta evaluasi normalisasi.
- [`docs/design-brief.md`](docs/design-brief.md): Prinsip, token visual, layar, dan aksesibilitas UI/UX.
- [`docs/panduan/README.md`](docs/panduan/README.md): Indeks panduan tim, prompt AI (termasuk tata kelola ChatGPT Pro gratis), dan aturan coding.
- [`docs/panduan/.cursorrules`](docs/panduan/.cursorrules): Satu-satunya sumber lengkap aturan coding dan arsitektur.

Jangan pernah mengirim kredensial, password, API key, isi berkas `.env`, atau data pribadi pengguna pilot ke Git maupun ke layanan AI seperti ChatGPT Pro.
