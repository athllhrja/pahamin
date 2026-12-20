# PahaMIn

PahaMIn adalah web app untuk membantu mahasiswa mengelola prioritas tugas dengan Matriks Eisenhower dan memahami materi akademik melalui Ruang Paham berbasis dokumen PDF.

## Status Proyek

- Frontend Next.js (`web/`) mencakup landing page, autentikasi Supabase (`/login`, `/register`, `proxy.ts`), Matriks Tugas (`/matrix`), Ruang Paham (`/ruang-paham`), Profil (`/profile`), dan route handler gateway AI (`/api/ai/process`, `/api/ai/summary/[document_id]`, `/api/ai/chat`).
- Backend FastAPI (`api/`) menyediakan endpoint `/health`, `/documents/process`, `/documents/{document_id}/summary`, dan `/chat` untuk ekstraksi PDF (PyMuPDF), chunking, embedding Ollama (`nomic-embed-text`), pencarian vektor Supabase `pgvector`, serta generasi jawaban RAG.
- Skema database dan kebijakan RLS tersimpan di `backend/supabase/migrations/`.
- Desain UI/UX di `docs/design-reference/figma-exports/` menjadi acuan visual utama. Jangan membuat ulang desain dari nol atau mengganti arah visualnya.

## Struktur Repository

```text
pahamin/
├── api/                         # Backend AI FastAPI (ekstraksi PDF, RAG, Ollama)
├── backend/                     # Skema dan migrasi database Supabase (SQL + RLS + pgvector)
│   └── supabase/migrations/
├── docs/                        # Dokumentasi rekayasa, manajemen proyek, dan acuan desain
│   ├── design-reference/        # Ekspor layar Figma (31 PNG)
│   ├── manajemen-proyek/        # Artefak manajemen proyek (PC & PMP)
│   │   ├── PC/                  # Dokumen dan aset Project Charter
│   │   └── PMP/                 # Dokumen dan aset Project Management Plan
│   ├── panduan/                 # Panduan tim, prompt, desain, dan aturan coding
│   └── prompts/                 # Template prompt peran AI
├── web/                         # Frontend Next.js & gateway server /api/ai/*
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
- Bagian UI pada `docs/project-requirements.md`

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

## Panduan Proyek

- `docs/project-requirements.md`: kebutuhan produk (PRD), scope, alur pengguna, dan keputusan produk.
- `docs/SKPL_PahaMIn_INTERCORP_v1.3.md`: Spesifikasi Kebutuhan Perangkat Lunak (SRS) v1.3.
- `docs/DPPL_PahaMIn_INTERCORP_v1.3.md`: Deskripsi Perancangan Perangkat Lunak (SDD) v1.3.
- `docs/Class_Diagram_PahaMIn.md`: class diagram domain dan layanan beserta evaluasi normalisasi 1NF–3NF serta alur login.
- `docs/manajemen-proyek/PC/` dan `docs/manajemen-proyek/PMP/`: dokumen serta aset visual Project Charter dan Project Management Plan.
- `docs/design-brief.md`: keputusan dan spesifikasi desain sebelum implementasi UI.
- `docs/panduan/UI_DESIGN_REFERENCE.md`: aturan implementasi desain Figma.
- `docs/design-reference/figma-exports/`: ekspor 31 layar UI/UX Figma.
- `docs/panduan/README.md`: indeks isi folder panduan.
- `docs/panduan/Panduan_Prompt_AI.md`: cara memilih dan menggunakan prompt peran AI.
- `docs/panduan/.cursorrules`: satu-satunya sumber lengkap aturan coding dan arsitektur.
- `AGENTS.md` dan `.cursorrules` di root: penunjuk agar coding agent/tool membaca aturan lengkap tersebut.
- `docs/panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.docx`: panduan persiapan anggota tim.

Sebelum mengerjakan tugas, periksa status Git agar perubahan lokal anggota tim tetap aman. Jangan mengirim kredensial, password, API key, atau isi berkas `.env` ke Git atau prompt AI.
