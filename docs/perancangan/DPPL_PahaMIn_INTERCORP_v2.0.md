# DESKRIPSI PERANCANGAN PERANGKAT LUNAK (DPPL)

## APLIKASI PAHAMIN
**Asisten Produktivitas dan Belajar Mahasiswa**

Tim INTERCORP  
Telkom University Surabaya  
2026

---

## Informasi Dokumen

| Item | Keterangan |
|---|---|
| Nama Dokumen | Deskripsi Perancangan Perangkat Lunak (DPPL) |
| Nama Sistem | PahaMIn |
| Versi | **2.0** |
| Status | Blueprint Perancangan v2.0 (`P0 + P1 + P2` — Tersinkron ke `SKPL v2.0` & `PRD v2.1`) |
| Tanggal | 26 Desember 2026 |
| Acuan Kebutuhan | [SKPL v2.0](../spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md) |
| Baseline Sebelumnya | [DPPL v1.4 (`v1.2.0`)](DPPL_PahaMIn_INTERCORP_v1.4.md) |

### Riwayat Revisi

| Versi | Tanggal | Penulis / PIC | Perubahan |
|---|---|---|---|
| 1.0 – 1.3 | 6–7 Okt 2026 | Tim INTERCORP | Rancangan awal, pemisahan SRS vs SDD, ADR `DD-01`–`DD-05`, ERD & RLS dasar |
| 1.4 | 20–26 Des 2026 | Tim INTERCORP | Baseline Sprint 3 (`v1.0.0`), cloud opsional (`v1.1.0`), integrasi `/admin` (`v1.2.0`), `59 FR`, `42 NFR`, `15 UC`, `DD-01`–`DD-08` |
| **2.0** | **26 Des 2026** | **Tim INTERCORP (System Architect)** | **Pembaruan menyeluruh Blueprint `v2.0`:** (1) mengoreksi ketidaksesuaian `v1.4` (*jumlah tabel aktual 7 → 13 tabel pada rancangan `v2.0`*, dokumentasi trigger kuota `periksa_kuota_dokumen`, penyelarasan `1000` char `chatSubmissionSchema`, & kompleksitas kata sandi `BR-19`); (2) merancang skema + RLS untuk `periode_semester`, `mata_kuliah`, `agenda_akademik`, `tugas_dokumen`, `notifikasi_pengguna`, `riwayat_aktivitas`, evolusi kolom `tugas` (`status_tugas`, `selesai_pada`, `estimasi_menit`, `prasyarat_tugas_id` anti-siklus, `aturan_ulang`) & `dokumen` (`kategori`, `diarsipkan`, `versi`, `embed_provider`, `embed_model`); (3) merancang ***Optimistic Locking*** (`BR-21` / `DD-09`), state guard konkurensi & gagal permanen vs sementara PDF (`DD-10`), endpoint AI baru (`extract-tasks`, `tasks/parse`, `tasks/confirm`, `tasks/recommend`) + rate limit `/summary` (`DD-11`), dan prosedur hapus akun mandiri (`DD-12`); serta (4) memetakan **`87/87 FR`**, **`54/54 NFR`**, dan **`22/22 UC`**. |

> **Sumber Kebenaran & Arsitektur Inti:** Kebutuhan dan aturan bisnis berada di [SKPL v2.0](../spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md). DPPL ini tetap mematuhi batas arsitektur PahaMIn: **Next.js langsung ke Supabase (`@supabase/ssr` + RLS)** untuk seluruh CRUD tugas, akademik, profil, preferensi, notifikasi, & metadata dokumen; **FastAPI (Python)** khusus untuk pemrosesan PDF (`PyMuPDF`), embedding, pencarian vektor orkestrasi RAG, ringkasan, ekstraksi jadwal/tugas dari PDF, & rekomendasi prioritas AI (`Ollama` lokal / `Gemini` cloud).

## Daftar Isi

1. [Pendahuluan & ADR (`DD-01`–`DD-12`)](#1-pendahuluan)
2. [Perancangan Arsitektur Sistem](#2-perancangan-arsitektur-sistem)
3. [Perancangan Deployment (Profil Lokal vs Cloud)](#3-perancangan-deployment-profil-lokal-vs-cloud-nfr-prv-06)
4. [Perancangan Data, Skema SQL & RLS (`13 Tabel`)](#4-perancangan-data-13-tabel--storage--edge-functions)
5. [Perancangan API & Gateway](#5-perancangan-api--gateway)
6. [Perancangan Interaksi, Sequence, & Pipeline AI](#6-perancangan-interaksi-sequence--pipeline-ai)
7. [Perancangan Keamanan & Privasi](#7-perancangan-keamanan--privasi)
8. [Perancangan Jaringan & Degradasi](#8-perancangan-jaringan--degradasi)
9. [Perancangan Antarmuka & Kontrol State](#9-perancangan-antarmuka--kontrol-state)
10. [Traceability SKPL v2.0 – DPPL v2.0 (`87 FR` & `54 NFR`)](#10-traceability-skpl-v20--dppl-v20-87-fr--54-nfr)

---

## 1. Pendahuluan

### 1.1 Tujuan & Ruang Lingkup

DPPL `v2.0` menerjemahkan seluruh kebutuhan **`Target v2.0 (P0/P1)`** dan **`Planned (P2)`** beserta **`BR-01` s.d. `BR-21`** dari [SKPL v2.0](../spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md) menjadi desain teknis yang siap diimplementasikan dan diuji. Kebutuhan yang telah tersedia pada rilis `v1.2.0` dipertahankan dan disempurnakan tanpa merusak kontrak kerja yang sudah lulus UAT.

### 1.2 Parameter Konfigurasi Terpusat (`api/core/config.py` & Konstanta `web/`)

| Parameter | Nilai | Sumber SKPL | Dipakai oleh |
|---|---|---|---|
| `MAX_UPLOAD_BYTES` | `5242880` (5 MB) | `BAT-01` | Bucket Storage, Zod, `pdf_service.py` |
| `MAX_PAGES` | `20` | `BAT-02` | Ekstraksi PyMuPDF |
| `CHUNK_TOKENS` / `CHUNK_OVERLAP` | `500` / `50` | `BAT-03` | `split_pages_into_chunks()` |
| `TOP_K` | `5` | `BAT-04` | `cari_potongan()` & `rag_service.py` |
| `MAX_ACTIVE_DOCS_PER_USER` | `10` | `BAT-09`, `FR-DOC-12`, `14` | Trigger `periksa_kuota_dokumen()` (`not diarsipkan`) & UI |
| `MAX_ARCHIVED_DOCS_PER_USER` | `30` | `BAT-09`, `BR-17` | Trigger `periksa_kuota_dokumen()` |
| `MAX_QUESTION_CHARS` | `1000` | `BAT-08`, `FR-CHAT-02`, `FR-TASK-13` | `chatSubmissionSchema`, `chatRequestSchema`, Pydantic `StrictModel` |
| `RATE_LIMIT_CHAT_PER_MIN` | `20` | `NFR-SEC-06`, `BR-17` | `require_chat_user` |
| `RATE_LIMIT_AI_GEN_PER_MIN` | `5` | `NFR-SEC-06`, `NFR-SEC-18` | `require_process_user`, `require_summary_user`, `require_extract_user` |
| `SIMILARITY_THRESHOLD` | `0.65` | `Kalibrasi QA-S3-03` | `RagChatService` |
| `LOCK_STUCK_MINUTES` | `10` (batas SKPL `≤ 15`) | `NFR-REL-03`, `BR-13` | Job `pg_cron` `bersihkan-dokumen-macet` |
| `DEFAULT_OVERLOAD_THRESHOLD` | `3` tugas aktif / hari ujian | `FR-ACAD-04`, `BR-18` | Kalkulator kepadatan kalender (`web/`) |
| `AI_PROVIDER` / `PROCESS_PDF_SYNC` | `ollama` (atau `gemini`) / `false` (`true` serverless) | `BAT-05`, `DD-07` | `create_ai_client()` & `documents.py` |

### 1.3 Architecture Decision Records (`DD-01` s.d. `DD-12`)

`DD-01` s.d. `DD-08` dari [DPPL v1.4](DPPL_PahaMIn_INTERCORP_v1.4.md#16-keputusan-desain-dan-architecture-decision-records-adr) dipertahankan penuh (`DD-01` gateway SSR `/api/ai/*` & `/api/tasks/*`, `DD-02` penerusan JWT pengguna tanpa `SERVICE_ROLE_KEY` di `web/`/`api/`, `DD-03` validasi biner server, `DD-04` penyamaran `404`, `DD-05` pemrosesan PDF asinkron, `DD-06` store Zustand + cookie SSR, `DD-07` `AiClient` Protocol, dan `DD-08` isolasi `/admin`), dilengkapi dengan **`DD-09` s.d. `DD-12`** untuk `v2.0`:

| ID | Konteks & Keputusan Arsitektur | Alternatif Ditolak & Alasan | Bagian Terkait |
|---|---|---|---|
| **DD-09** *(Accepted)* | **Optimistic Locking via `diperbarui_pada` & Anti-Siklus Prasyarat di PostgreSQL:** Mutasi `tugas` dari klien Next.js menyertakan filter `.eq("diperbarui_pada", expectedUpdatedAt)` dan memverifikasi baris terpengaruh; bila 0 baris terupdate padahal tugas ada, `useMatrixStore` mengembalikan `409 Conflict` logis, melakukan rollback, dan memicu refresh state terbaru (`KD-17`, `BR-21`). Cek graf asiklik `prasyarat_tugas_id` (`BR-08`) ditegakkan dengan fungsi rekursif SQL `BEFORE INSERT OR UPDATE`. | *Alternatif ditolak:* *Last-write-wins* diam-diam atau validasi siklus hanya di browser. *Alasan:* *Last-write-wins* berisiko menimpa pemindahan kuadran dari sesi lain; validasi siklus di DB menjamin integritas dari klien mana pun. | `4.1`, `4.2`, `4.3`, `6.1` |
| **DD-10** *(Accepted)* | **Kunci Transisi Pemrosesan PDF & Metadata Provider Embedding:** `POST /documents/process` hanya menerima status `PENDING` atau `FAILED` dengan `kode_error` kategori *retryable* (`TIMEOUT`, `UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`), menggunakan pembaruan atomik `WHERE status_proses IN (...)` agar proses ganda paralel tertolak `409`. Setiap indeksasi menyimpan `embed_provider` dan `embed_model` pada tabel `dokumen`. | *Alternatif ditolak:* Mengizinkan `/process` pada status apa pun atau mengasumsikan `vector(768)` kompatibel lintas provider. *Alasan:* Mencegah race condition dan kegagalan pencarian cosine diam-diam antara `nomic-embed-text` dan `gemini-embedding-001` (`BR-13`, `BR-16`). | `4.2`, `5.1`, `6.3` |
| **DD-11** *(Accepted)* | **Realisasi Penuh `/tasks/*` & `/documents/{id}/extract-tasks` dengan *Human-in-the-Loop* & Verifikasi Sitasi:** Backend FastAPI mengimplementasikan parsing tugas natural, ekstraksi jadwal/tugas PDF, & rekomendasi prioritas dengan rate limit `5/menit` (termasuk pada `/summary` saat `regenerate=true`), sementara seluruh output tetap berupa DTO draf hingga dikonfirmasi pengguna via Next.js → Supabase. `RagChatService` menyaring `sources[]` deterministik dan menghapus frasa/prompt kuis dari `rag_retrieval.py` & `active-document-bar.tsx`. | *Alternatif ditolak:* Menjalankan ekstraksi PDF langsung di browser atau menulis hasil LLM langsung ke tabel `tugas`. *Alasan:* Mematuhi pemisahan CRUD vs AI dan melindungi Matriks dari halusinasi AI (`BR-15`). | `5.1`, `5.2`, `6.2`, `6.3` |
| **DD-12** *(Accepted)* | **Hapus Akun Mandiri via Edge Function Terisolasi & Pemicu Notifikasi Idempoten:** Menambahkan Edge Function `hapus-akun-mandiri` (atau aksi self-service pada Edge Function terisolasi) yang memvalidasi JWT + verifikasi ulang pengguna, mengosongkan objek `dokumen-pdf/{user_id}/*` lewat Storage API sebelum `auth.admin.deleteUser()`, agar `SUPABASE_SERVICE_ROLE_KEY` tetap tidak pernah menyentuh `web/`/`api/`. Notifikasi pengingat dievaluasi lewat RPC/layanan terdedup berdasarkan kunci unik `(user_id, entitas_target, jenis, tanggal_lokal)`. | *Alternatif ditolak:* Mengharuskan mahasiswa menghapus manual 10 PDF sebelum hapus akun, atau menaruh kunci admin di route handler Next.js. *Alasan:* Memenuhi `NFR-PRV-05` & `NFR-SEC-09` secara simultan. | `4.2`, `5.2`, `7` |

---

## 2. Perancangan Arsitektur Sistem

### 2.1 Arsitektur Terintegrasi `v2.0`

```mermaid
flowchart LR
    U["Browser (Next.js UI + Zustand + Zod)"]
    SB_CRUD["Supabase PostgreSQL + RLS (13 Tabel) & Storage (dokumen-pdf)"]
    GW["Next.js SSR Gateway (/api/ai/*, /api/tasks/*, /admin)"]
    API["FastAPI AI Engine (PyMuPDF, RAG, Extract, Recommend, RateLimit)"]
    AI["AiClient Protocol (Ollama Lokal / Gemini Cloud)"]
    EDGE["Supabase Edge Functions (admin-pengguna, hapus-akun-mandiri)"]

    U <-->|"HTTPS + JWT (CRUD Tugas, Akademik, Profil, Notif, Upload PDF)"| SB_CRUD
    U <-->|"HTTPS + Session Cookie + CSRF"| GW
    GW <-->|"Bearer JWT + X-Request-ID"| API
    GW <-->|"JWT + Admin/Self-Delete"| EDGE
    API <-->|"JWT + RLS (Download PDF, Simpan Chunk/Chat, Cek Provider)"| SB_CRUD
    API <-->|"Embedding 768d & Generasi JSON/Teks"| AI
    EDGE <-->|"Service Role Terisolasi (Kosongkan Bucket & Delete User)"| SB_CRUD
```

### 2.2 Perluasan Struktur Modul Backend (`api/`) dan Frontend (`web/`)

- **Backend FastAPI (`api/`):**
  - `routers/documents.py`: tambah `POST /documents/{document_id}/extract-tasks` & pasang `Depends(require_summary_user)` pada `/summary` (pengecualian rate-limit saat cache dibaca ditangani di *guard* agar cache tetap instan).
  - `routers/tasks.py` *(Baru)*: `POST /tasks/parse`, `POST /tasks/confirm` (validasi jadwal/prasyarat sebelum konfirmasi), & `POST /tasks/recommend`.
  - `services/extraction_service.py` *(Baru)* & `services/task_ai_service.py` *(Baru)*: orkestrasi ekstraksi jadwal silabus/lembar tugas dan rekomendasi prioritas.
  - `services/pdf_service.py` & `services/rag_service.py`: tambah *atomic status transition guard*, metadata `embed_provider`/`embed_model`, filter sitasi deterministik, serta penghapusan `OVERVIEW_PHRASES` terkait kuis/soal latihan.
- **Frontend Next.js (`web/`):**
  - **Rute Baru (`app/`):** `/kalender` (Kalender Akademik & deteksi bentrok), `/mata-kuliah` (Kelola Semester & Mata Kuliah), `/produktivitas` (Rekap tepat waktu & beban belajar), serta modal/tab **Privasi & Akun** (Persetujuan Cloud AI, Riwayat Aktivitas, Ekspor JSON/CSV, Hapus Akun Mandiri) pada `/profile` atau `/settings`.
  - **Store & Schema (`lib/schemas/`, `lib/stores/`):** samakan `MAX_QUESTION_LENGTH = 1000` di `ruang-paham.ts`, perketat `registerSchema` (`auth.ts`) dengan `isPasswordValid` (`BR-19`), tambah `useAcademicStore` & `useProductivityStore`, perluas `useMatrixStore` dengan *Optimistic Locking* (`expectedUpdatedAt`) & siklus status, serta sinkronkan `useNotificationStore` dan `activeStyle` ke Supabase DB.

---

## 3. Perancangan Deployment (Profil Lokal vs Cloud `NFR-PRV-06`)

Untuk mengakhiri kontradiksi kebutuhan jaringan antara demo lokal dan hosting cloud 24/7 (`SKPL v1.4` vs `v1.2.0`), deployment dipisahkan resmi menjadi dua profil verifikasi:

| Aspek | Profil Lokal (`AI_PROVIDER=ollama`) | Profil Cloud 24/7 (`AI_PROVIDER=gemini`) |
|---|---|---|
| **Bind & Topologi** | `127.0.0.1:3000` (`web`), `127.0.0.1:8000` (`api`), `127.0.0.1:11434` (`Ollama`). `0` port terbuka ke LAN (`NFR-NET-01..03`). | `web/` pada Vercel HTTPS, `api/` pada Vercel Python (`PROCESS_PDF_SYNC=true`) atau Render Free HTTPS (`NFR-NET-05`). |
| **Privasi Data AI** | `0` transmisi teks PDF/pertanyaan ke penyedia LLM luar (`NFR-PRV-01`). | Potongan teks dikirim terenkripsi TLS ke Gemini API; UI wajib menampilkan status & persetujuan pengguna pertama (`BR-20`, `FR-PRIV-03`). |
| **Kompatibilitas Vektor** | `embed_provider='ollama'`, `embed_model='nomic-embed-text'`. | `embed_provider='gemini'`, `embed_model='gemini-embedding-001'` (`768d` L2-normalized). Perpindahan antar-profil terdeteksi oleh `BR-16` (`EMBED_MISMATCH`). |

---

## 4. Perancangan Data (`13 Tabel` + Storage + Edge Functions)

### 4.1 Entity Relationship Diagram (`v2.0`)

```mermaid
erDiagram
    AUTH_USERS ||--o| PROFIL_PENGGUNA : "1 : 0..1"
    AUTH_USERS ||--o| ADMIN_PAHAMIN : "1 : 0..1"
    AUTH_USERS ||--o{ PERIODE_SEMESTER : "1 : N"
    AUTH_USERS ||--o{ MATA_KULIAH : "1 : N"
    AUTH_USERS ||--o{ AGENDA_AKADEMIK : "1 : N"
    AUTH_USERS ||--o{ TUGAS : "1 : N"
    AUTH_USERS ||--o{ DOKUMEN : "1 : N"
    AUTH_USERS ||--o{ NOTIFIKASI_PENGGUNA : "1 : N"
    AUTH_USERS ||--o{ RIWAYAT_AKTIVITAS : "1 : N"
    AUTH_USERS ||--o{ UMPAN_BALIK : "1 : N"

    PERIODE_SEMESTER ||--o{ MATA_KULIAH : "1 : N (SET NULL)"
    MATA_KULIAH ||--o{ AGENDA_AKADEMIK : "1 : N (SET NULL)"
    MATA_KULIAH ||--o{ TUGAS : "1 : N (SET NULL)"
    MATA_KULIAH ||--o{ DOKUMEN : "1 : N (SET NULL)"

    TUGAS ||--o{ TUGAS : "prasyarat (0..1 : N, SET NULL)"
    TUGAS ||--o{ TUGAS_DOKUMEN : "1 : N"
    DOKUMEN ||--o{ TUGAS_DOKUMEN : "1 : N"
    DOKUMEN ||--o{ POTONGAN_DOKUMEN : "1 : N (CASCADE)"
    DOKUMEN ||--o{ PESAN_CHAT : "1 : N (CASCADE)"

    PERIODE_SEMESTER {
        uuid semester_id PK
        uuid user_id FK
        varchar nama
        date tanggal_mulai
        date tanggal_selesai
        boolean aktif
    }
    MATA_KULIAH {
        uuid matkul_id PK
        uuid user_id FK
        uuid semester_id FK
        varchar kode
        varchar nama
        varchar warna
        varchar ikon
    }
    AGENDA_AKADEMIK {
        uuid agenda_id PK
        uuid user_id FK
        uuid matkul_id FK
        varchar judul
        varchar jenis
        timestamptz mulai_pada
        timestamptz selesai_pada
    }
    TUGAS {
        uuid tugas_id PK
        uuid user_id FK
        uuid matkul_id FK
        uuid prasyarat_tugas_id FK
        varchar judul
        boolean mendesak
        boolean penting
        varchar status_tugas
        boolean selesai
        timestamptz selesai_pada
        date tenggat
        int estimasi_menit
        jsonb aturan_ulang
        int posisi
        timestamptz dibuat_pada
        timestamptz diperbarui_pada
    }
    DOKUMEN {
        uuid dokumen_id PK
        uuid user_id FK
        uuid matkul_id FK
        varchar nama_file
        varchar lokasi_file
        varchar kategori
        bigint ukuran_file
        int jumlah_halaman
        varchar status_proses
        varchar kode_error
        boolean diarsipkan
        int versi
        varchar embed_provider
        varchar embed_model
        text ringkasan
        timestamptz ringkasan_dibuat_pada
        timestamptz diproses_pada
        timestamptz dibuat_pada
    }
    TUGAS_DOKUMEN {
        uuid tugas_id PK,FK
        uuid dokumen_id PK,FK
        timestamptz dibuat_pada
    }
    POTONGAN_DOKUMEN {
        uuid potongan_id PK
        uuid dokumen_id FK
        int urutan
        int halaman
        text isi
        vector embedding
    }
    PESAN_CHAT {
        uuid pesan_id PK
        uuid dokumen_id FK
        uuid user_id FK
        varchar peran
        text isi
        jsonb sumber
        int versi_dokumen
        int urutan
        timestamptz dibuat_pada
    }
    NOTIFIKASI_PENGGUNA {
        uuid notifikasi_id PK
        uuid user_id FK
        varchar jenis
        uuid target_id
        date tanggal_pemicu
        varchar judul
        text pesan
        boolean dibaca
        timestamptz dibuat_pada
    }
    RIWAYAT_AKTIVITAS {
        uuid aktivitas_id PK
        uuid user_id FK
        varchar aksi
        varchar entitas_jenis
        uuid entitas_id
        text ringkasan
        timestamptz dibuat_pada
    }
```

*(Tabel `profil_pengguna`, `umpan_balik`, dan `admin_pahamin` tetap sama dengan tambahan properti JSONB `preferensi` untuk `chatStyle`, `ambangPengingatHari`, dan `persetujuanCloudAiPada`.)*

### 4.2 Kamus Data Tabel Baru & Evolusi Kolom (`v2.0`)

1. **`periode_semester`**: `semester_id` (PK), `user_id` (FK CASCADE), `nama` (`varchar(60)` non-kosong), `tanggal_mulai` (`date`), `tanggal_selesai` (`date`, `CHECK (tanggal_selesai > tanggal_mulai)`), `aktif` (`boolean`, default `true`), `dibuat_pada`.
2. **`mata_kuliah`**: `matkul_id` (PK), `user_id` (FK CASCADE), `semester_id` (`uuid` FK → `periode_semester` `ON DELETE SET NULL`), `kode` (`varchar(20)` nullable), `nama` (`varchar(100)` non-kosong, `UNIQUE (user_id, semester_id, lower(nama))`), `warna` (`varchar(20)`), `ikon` (`varchar(30)`), `dibuat_pada`.
3. **`agenda_akademik`**: `agenda_id` (PK), `user_id` (FK CASCADE), `matkul_id` (FK `ON DELETE SET NULL`), `judul` (`varchar(150)`), `jenis` (`CHECK IN ('kuliah', 'uts', 'uas', 'kegiatan')`), `mulai_pada` (`timestamptz`), `selesai_pada` (`timestamptz`, `CHECK (selesai_pada >= mulai_pada)`).
4. **Perluasan `tugas`**:
   - `status_tugas` (`varchar(15)`, default `'TODO'`, `CHECK IN ('TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED')`) — disinkronkan dengan `selesai` (`selesai = (status_tugas = 'DONE')` atau flag kompatibilitas transisi).
   - `selesai_pada` (`timestamptz`, `CHECK ((status_tugas = 'DONE') OR (selesai_pada IS NULL))` bila `selesai_pada >= dibuat_pada`).
   - `estimasi_menit` (`int` nullable, `CHECK (estimasi_menit BETWEEN 5 AND 1440)`).
   - `matkul_id` (`uuid` FK `ON DELETE SET NULL`), `prasyarat_tugas_id` (`uuid` self-FK `ON DELETE SET NULL`, `CHECK (prasyarat_tugas_id <> tugas_id)`).
   - `aturan_ulang` (`jsonb` nullable, mis. `{"frekuensi":"mingguan","interval":1}`).
5. **Perluasan `dokumen`**:
   - `kategori` (`varchar(20)`, default `'materi'`, `CHECK IN ('silabus', 'materi', 'referensi', 'tugas')`).
   - `matkul_id` (`uuid` FK `ON DELETE SET NULL`).
   - `diarsipkan` (`boolean`, default `false`).
   - `versi` (`int`, default `1`, `CHECK (versi >= 1)`).
   - `embed_provider` (`varchar(20)` nullable), `embed_model` (`varchar(60)` nullable).
   - `kode_error`: tambah klasifikasi kategori permanen (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`, `FILE_TOO_LARGE`) vs sementara (`TIMEOUT`, `UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`).
6. **`tugas_dokumen`**: `tugas_id` (FK → `tugas` `ON DELETE CASCADE`), `dokumen_id` (FK → `dokumen` `ON DELETE CASCADE`), `PRIMARY KEY (tugas_id, dokumen_id)` — memastikan hapus dokumen melepaskan tautan tanpa menghapus tugas dan sebaliknya (`BR-09`).
7. **Perluasan `pesan_chat`**: `versi_dokumen` (`int`, default `1`) untuk menandai pesan lama saat dokumen diperbarui versinya (`BR-09`, `FR-DOC-15`).
8. **`notifikasi_pengguna`**: `notifikasi_id` (PK), `user_id` (FK CASCADE), `jenis` (`task_due`, `task_overdue`, `streak`, `system`), `target_id` (`uuid` nullable), `tanggal_pemicu` (`date`), `judul` (`varchar(120)`), `pesan` (`text`), `dibaca` (`boolean`, default `false`), `dibuat_pada` (`timestamptz`), `UNIQUE (user_id, jenis, target_id, tanggal_pemicu)` *(mencegah spam notifikasi `BR-12`)*.
9. **`riwayat_aktivitas`**: `aktivitas_id` (PK), `user_id` (FK CASCADE), `aksi` (`varchar(40)`), `entitas_jenis` (`varchar(30)`), `entitas_id` (`uuid` nullable), `ringkasan` (`varchar(255)`), `dibuat_pada` (`timestamptz`).

### 4.3 Penegakan RLS, Trigger Kuota, Anti-Siklus, & Concurrency

1. **RLS Konsisten (Semua 13 Tabel):** Seluruh tabel baru mengaktifkan `ENABLE ROW LEVEL SECURITY`, mencabut akses `anon`, dan memakai kebijakan `auth.uid() = user_id AND public.sesi_aktif()` seperti pola `DPPL 4.6`. `tugas_dokumen` memverifikasi kepemilikan baik `tugas` maupun `dokumen` milik `auth.uid()`.
2. **Perbaikan Dokumentasi & Evolusi Trigger `periksa_kuota_dokumen()`:**
   - Pada `v1.2.0` aktual ([202611180001_forms.sql](file:///c:/Users/Lenov/pahamin/backend/supabase/migrations/202611180001_forms.sql#L78-L89)), kuota ditegakkan via trigger `BEFORE INSERT` `periksa_kuota_dokumen()` (bukan RLS `dokumen_insert` sebagaimana sempat ditulis pada DPPL v1.4 Bab 4.6).
   - Pada `v2.0`, trigger diperbarui menghitung hanya `WHERE user_id = new.user_id AND diarsipkan = false` untuk batas `10` dokumen aktif, serta total `WHERE user_id = new.user_id` untuk batas `30` dokumen total, plus trigger `BEFORE UPDATE OF diarsipkan` agar memulihkan arsip saat kuota aktif `= 10` ikut ditolak `QUOTA_EXCEEDED` (`FR-DOC-14`).
3. **Trigger Anti-Siklus Prasyarat (`BR-08`):** `BEFORE INSERT OR UPDATE OF prasyarat_tugas_id ON public.tugas` melakukan traversal CTE rekursif `WITH RECURSIVE rantai` memastikan `prasyarat_tugas_id` milik `user_id` yang sama dan tidak kembali ke `new.tugas_id` (`raise exception 'CYCLIC_DEPENDENCY'`).
4. **Optimistic Locking Tugas (`BR-21`, `DD-09`):** Klien Next.js mengirim `.update(payload).eq("tugas_id", id).eq("diperbarui_pada", expectedUpdatedAt).select("tugas_id, diperbarui_pada")` — bila 0 baris kembali namun `SELECT` menunjukkan tugas masih ada, klien mendeteksi `CONFLICT_STALE_TASK`, memulihkan state, memicu muat ulang baris terbaru, dan menampilkan toast peringatan.

---

## 5. Perancangan API & Gateway

### 5.1 Daftar Endpoint FastAPI (`v2.0`)

| Method | Endpoint | Rate Limit | Fungsi & Aturan Utama |
|---|---|---|---|
| `GET` | `/health` | — | Cek kesehatan layanan AI aktif & status `provider` (`ollama` / `gemini`) tanpa bocorkan rahasia |
| `GET` | `/llm/limits` | JWT | Mengembalikan provider, model, batas konteks, kuota, & status privasi aktif (`FR-ADM-02`, `FR-PRIV-03`) |
| `POST` | `/documents/process` | `5/menit` | Validasi PDF, *state guard* konkurensi (`PENDING`/`FAILED_RETRYABLE`), ekstrak & embed + catat `embed_provider` (`DD-10`) |
| `POST` | `/documents/{document_id}/summary` | `5/menit` *(khusus generasi/regen)* | Mengembalikan cache `≤ 2s` tanpa rate limit atau membangkitkan/meregenerasi ringkasan aman injeksi |
| `POST` | `/documents/{document_id}/extract-tasks` | `5/menit` | *(Baru `FR-AI-01`)* Ekstrak draf tugas, tenggat, & jadwal ujian dari PDF `READY` untuk ditinjau HITL |
| `POST` | `/chat` | `20/menit` | Cek `READY` & `embed_provider == active` (`BR-16`), retrieval + verifikasi sitasi deterministik `sources[]` |
| `POST` | `/tasks/parse` | `20/menit` | *(Realisasi Penuh `FR-TASK-13`)* Memilah kalimat natural menjadi draf tugas + tanggal |
| `POST` | `/tasks/confirm` | JWT | Validasi batch draf (`judul`, tanggal `BR-05`, prasyarat `BR-08`) sebelum klien menyimpan atau return `needs_changes` |
| `POST` | `/tasks/recommend` | `5/menit` | *(Baru `FR-AI-02`)* Memberi rekomendasi kuadran/urutan pengerjaan harian berdasarkan daftar tugas aktif & ujian |

### 5.2 Gateway Next.js & Edge Functions (`DD-01`, `DD-12`)

- Menambahkan route handler server `/api/ai/extract-tasks/[document_id]/route.ts` dan `/api/tasks/recommend/route.ts` melalui pola CSRF + `getUser()` + `X-Request-ID` (`gateway.ts` / `task-gateway.ts`).
- Menambahkan Supabase Edge Function **`hapus-akun-mandiri`** (`DD-12`): memvalidasi JWT mahasiswa pemanggil, mengonfirmasi maksud penghapusan, mendaftar & menghapus seluruh objek bucket `dokumen-pdf/{user.id}/*`, lalu memanggil `admin.auth.admin.deleteUser(user.id)` (`ON DELETE CASCADE` membersihkan seluruh tabel).
- Penambahan kode error standar (`5.7` DPPL):
  - `409 DOCUMENT_ALREADY_PROCESSING` — permintaan `/process` saat `PROCESSING` atau `READY` (`BR-13`).
  - `409 EMBED_PROVIDER_MISMATCH` — provider/model indeksasi dokumen berbeda dengan runtime aktif (`BR-16`).
  - `409 FILE_REUPLOAD_REQUIRED` — percobaan `retry` pada `FAILED` permanen yang berkasnya telah dihapus (`FR-DOC-16`).
  - `409 TASK_CONFLICT` — kegagalan *Optimistic Locking* mutasi tugas paralel (`BR-21`).

---

## 6. Perancangan Interaksi, Sequence, & Pipeline AI

### 6.1 Sequence Konkurensi Optimistic Locking Tugas (`BR-21`, `NFR-REL-07`)

```mermaid
sequenceDiagram
    actor U as Mahasiswa (Tab A & Tab B)
    participant A as Tab A (Browser)
    participant B as Tab B (Browser)
    participant DB as Supabase PostgreSQL (tugas)

    Note over A,DB: Keduanya memuat Tugas T1 (diperbarui_pada = t0)
    U->>A: Seret T1 dari Decide ke Do
    A->>DB: UPDATE tugas SET mendesak=true, penting=true WHERE tugas_id=T1 AND diperbarui_pada=t0 RETURNING diperbarui_pada
    DB-->>A: Sukses (1 baris, diperbarui_pada = t1)
    U->>B: Edit judul T1 sebelum Realtime sync tiba
    B->>B: Optimistic UI ubah judul sementara
    B->>DB: UPDATE tugas SET judul="Baru" WHERE tugas_id=T1 AND diperbarui_pada=t0 RETURNING diperbarui_pada
    DB-->>B: 0 baris terupdate
    B->>DB: SELECT * FROM tugas WHERE tugas_id=T1
    DB-->>B: Data T1 ada dengan diperbarui_pada = t1
    B->>B: Rollback edit, sinkronkan state ke data server (Do, t1)
    B-->>U: Toast peringatan konflik ("Tugas baru saja diubah di sesi lain")
```

### 6.2 Sequence Ekstraksi Jadwal & Tugas dari PDF (`FR-AI-01`, `BR-15`)

```mermaid
sequenceDiagram
    actor M as Mahasiswa
    participant UI as Workspace / Ruang Paham
    participant GW as Next.js /api/ai/extract-tasks
    participant API as FastAPI ExtractionService
    participant LLM as AiClient (Ollama/Gemini)
    participant DB as Supabase (dokumen, potongan, tugas)

    M->>UI: Klik "Ekstrak Tugas & Jadwal" pada PDF READY
    UI->>GW: POST /api/ai/extract-tasks/{doc_id} (CSRF + Cookie)
    GW->>API: POST /documents/{doc_id}/extract-tasks (JWT + X-Request-ID)
    API->>API: Cek rate limit 5/mnt + get_owned_document + status READY
    API->>DB: list_document_chunks(doc_id)
    API->>LLM: Generate JSON terstruktur dalam <konteks> (judul, kuadran, tenggat, jenis, halaman_sumber)
    LLM-->>API: JSON draf + validasi Pydantic
    API-->>UI: 200 OK (DraftItems[], tidak ada penulisan ke tabel tugas)
    UI-->>M: Tampilkan TaskReviewCard (editable, tampilkan halaman_sumber)
    M->>UI: Koreksi tenggat/kuadran & klik "Simpan semua"
    UI->>DB: INSERT ke public.tugas / agenda_akademik (RLS auth.uid())
```

### 6.3 Penguatan Pipeline RAG (`BR-04`, `BR-15`, `BR-16`)

1. **Verifikasi Provider (`BR-16`):** `RagChatService` memeriksa `doc_row["embed_provider"] == config.AI_PROVIDER` dan `doc_row["embed_model"] == active_embed_model`. Jika tidak cocok, langsung mengembalikan `409 EMBED_PROVIDER_MISMATCH` tanpa memanggil `cari_potongan`.
2. **Pembersihan Jalur Kuis (`FR-CHAT-09`):** Menghapus frasa `"soal latihan"`, `"latihan soal"`, `"contoh soal"`, `"buatkan soal"`, `"buat soal"`, dan `"kuis"` dari `OVERVIEW_PHRASES` di `rag_retrieval.py` serta menghapus quick prompt ke-3 di `active-document-bar.tsx`.
3. **Verifikasi Sitasi Deterministik (`FR-CHAT-09`):** `sources[]` dibangun ketat dari `potongan_id` dan `halaman` potongan yang benar-benar lolos retrieval (bukan parsed dari teks bebas LLM), dan instruksi prompt membatasi LLM agar hanya merujuk halaman di dalam tag `[Halaman X]` pada `<konteks>`.

---

## 7. Perancangan Keamanan & Privasi

1. **Keseragaman Kebijakan Kata Sandi (`BR-19`, `NFR-SEC-17`):** Menambahkan validasi kompleksitas (`8..72` char, `[A-Z]`, `[a-z]`, `[0-9]`) langsung ke dalam `registerSchema` (`web/lib/schemas/auth.ts`), `ResetPasswordForm`, dan mempertahankan konsistensi pada `adminUserSchema` & Edge Function `admin-pengguna`.
2. **Kewenangan Admin & Privasi (`BR-10`):** Memastikan tidak ada RPC `SECURITY DEFINER` pada panel `/admin` yang memilih kolom isi `tugas`, `dokumen.nama_file`/`ringkasan`, `potongan_dokumen`, atau `pesan_chat`.
3. **Persetujuan Mode Cloud (`BR-20`, `FR-PRIV-03`):** Saat `GET /llm/limits` melaporkan `provider === "gemini"`, UI memeriksa `profil_pengguna.preferensi.persetujuanCloudAiPada`; jika kosong, menampilkan modal persetujuan pengiriman teks terenkripsi ke Google Gemini API sebelum proses unggah/ekstraksi PDF pertama dijalankan.

---

## 8. Perancangan Jaringan & Degradasi

- **Profil Lokal vs Profil Cloud:** Mengacu pada Tabel Bab 3 (`NFR-PRV-06`).
- **Degradasi Layanan (`NFR-NET-08`, `BR-14`):** Jika Ollama/Gemini gagal atau timeout (`65s` gateway), Matriks Tugas, Kalender Akademik, Manajemen Mata Kuliah, Profil, Pusat Notifikasi tersimpan, dan pembacaan riwayat chat/ringkasan tetap berjalan normal via koneksi langsung Next.js ↔ Supabase.

---

## 9. Perancangan Antarmuka & Kontrol State

1. **Konsistensi Batas Input Chat (`BR-17`):** Menyamakan `MAX_QUESTION_LENGTH` dan `MAX_QUESTION_CHARS` menjadi `1000` pada `web/lib/schemas/ruang-paham.ts` agar pertanyaan > 1000 karakter bersama PDF tertolak sebelum proses upload Storage dimulai.
2. **Pembedaan Tombol Gagal Dokumen (`FR-DOC-16`):** `DocumentStatusBanner` memeriksa kategori `errorCode`: kode permanen (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`, `FILE_TOO_LARGE`) merender tombol **`Unggah ulang PDF valid`** (membuka pemilih file pengganti), sedangkan kode sementara (`TIMEOUT`, `UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`) merender **`Coba lagi`**.
3. **Acuan Visual Fitur Baru (`Design Brief` & `.cursorrules` Pasal 14):** Seluruh tampilan rute/panel baru (`/kalender`, `/mata-kuliah`, `/produktivitas`, pusat notifikasi dinamis, modal hapus akun mandiri) wajib memakai `WorkspaceShell`, token `#2563EB`/`#F3F4F6`/`#FFFFFF`, komponen `shadcn/ui`, serta disetujui mockup/wireframe-nya terhadap Figma sebelum penulisan kode UI.

---

## 10. Traceability SKPL v2.0 – DPPL v2.0 (`87 FR` & `54 NFR`)

### 10.1 Pemetaan Kebutuhan Fungsional (`87/87 FR-*`)

| Kelompok FR | ID SKPL v2.0 | Bagian DPPL v2.0 |
|---|---|---|
| `AUTH` (`7`) | `FR-AUTH-01`–`07` | `7.1`, `9.2` (termasuk `BR-19` pada `registerSchema`, `ResetPasswordForm`, `proxy.ts`) |
| `TASK` (`20`) | `FR-TASK-01`–`12` | `4.1`–`4.3`, `9.3` (sama dengan `v1.4`, ditambah `Optimistic Locking` `DD-09` pada `06`, `09`, `10` dan lepas relasi `11`) |
| `TASK` Baru (`8`) | `FR-TASK-13`–`20` | `5.1`, `5.2` (`/tasks/parse`, `/confirm`), `9.2` (filter Matriks), `4.1`–`4.3` (`status_tugas`, `selesai_pada`, `tenggat`, `tugas_dokumen`, `prasyarat_tugas_id` + trigger anti-siklus, `estimasi_menit`, `aturan_ulang`), `6.1` |
| `ACAD` Baru (`4`) | `FR-ACAD-01`–`04` | `4.1`–`4.3` (`periode_semester`, `mata_kuliah`, `agenda_akademik`, RLS pemilik), `2.2`, `9.3` (`/kalender`, `/mata-kuliah`) |
| `DOC` (`17`) | `FR-DOC-01`–`12` | `4.1`–`4.3`, `5.1`, `6.4` (`v1.4`), plus trigger kuota non-arsip (`4.3`) & `embed_provider` (`DD-10`) |
| `DOC` Baru (`5`) | `FR-DOC-13`–`17` | `4.2` (`kategori`, `matkul_id`, `diarsipkan`, `versi`, `embed_provider`), `5.1`–`5.2` (`DD-10`), `9.2` (banner unggah ulang vs retry) |
| `SUM` (`5`) | `FR-SUM-01`–`05` | `5.1` (`require_summary_user` `5/mnt` pada `regenerate`), `6.3`, `DPPL v1.4 6.4.7` (cache aman tidak tertimpa saat gagal) |
| `CHAT` (`9`) | `FR-CHAT-01`–`09` | `5.1`, `6.3`, `9.1` (`1000` char seragam, `activeStyle` sinkron ke `profil_pengguna.preferensi`, verifikasi deterministik `sources[]`, hapus prompt kuis) |
| `AI` Baru (`2`) | `FR-AI-01`–`02` | `2.2`, `5.1`–`5.2`, `6.2` (`/documents/{id}/extract-tasks`, `/tasks/recommend`, alur tinjauan HITL) |
| `PROF` & `PROD` (`6`) | `FR-PROF-01`–`04`, `FR-PROD-01`–`02` | `4.1`–`4.2` (`profil_pengguna`, agregasi `tugas`/`dokumen`/`pesan_chat`, `estimasi_menit`), `2.2` (`/produktivitas`), `DPPL v1.4 9.3` (`ProfileView`) |
| `SET` & `UI` (`10`) | `FR-SET-01`–`08`, `FR-UI-01`–`02` | `4.2` (`notifikasi_pengguna` + `UNIQUE` dedup harian `BR-12`), `7.3` (transparansi FAQ), `9.2`–`9.3` (`SettingsView`, lokalisasi i18n `P2`) |
| `PRIV` Baru (`3`) | `FR-PRIV-01`–`03` | `4.2` (`riwayat_aktivitas`), `5.2` (Edge Function `hapus-akun-mandiri` `DD-12`), `7.3` (persetujuan mode cloud `BR-20`) |
| `ADM` (`4`) | `FR-ADM-01`–`04` | `1.3` (`DD-08`), `4.2` (`admin_pahamin`, `umpan_balik.status`), `5.1` (`/llm/limits`), `7.2`, `DPPL v1.4 7.5` |

### 10.2 Pemetaan Kebutuhan Nonfungsional (`54/54 NFR-*`)

| Kelompok NFR | ID SKPL v2.0 | Bagian DPPL v2.0 |
|---|---|---|
| `PERF` (`7`) | `NFR-PERF-01`–`07` | `DPPL v1.4 6.6` (`01`–`05`), `1.2`, `4.2` (indeks query tugas & agenda), `6.2` (`extract-tasks ≤ 15s/30s`) |
| `SEC` (`19`) | `NFR-SEC-01`–`19` | `4.3` (RLS 13 tabel), `5.1` (`require_summary_user` `5/mnt`), `6.3` (sanitasi ringkasan & ekstraksi), `7.1` (`BR-19` di seluruh form & Edge Function) |
| `NET` (`9`) | `NFR-NET-01`–`09` | `3` (pemisahan Profil Lokal loopback vs Profil Cloud TLS), `8` (timeout & degradasi mandiri non-AI) |
| `UX` (`6`) | `NFR-UX-01`–`06` | `9.3` (`DPPL v1.4 9.4`–`9.5` + uji `axe-core` otomatis pada halaman `v2.0`) |
| `REL` (`7`) | `NFR-REL-01`–`07` | `4.2` (`notifikasi_pengguna UNIQUE`, `embed_provider`), `4.3` (`Optimistic Locking` `DD-09`), `5.2` (`409`), `6.1`–`6.3`, `DPPL v1.4 6.5` (`pg_cron` `10` mnt) |
| `PRV` (`6`) | `NFR-PRV-01`–`06` | `3` (Profil Lokal vs Cloud `BR-20`), `5.2` (`hapus-akun-mandiri` `DD-12`), `7.2`–`7.3` |

### 10.3 Pemetaan Use Case (`22/22 UC-*`)

`UC-01` s.d. `UC-15` tetap mengacu pada bagian perancangan `DPPL v1.4 11.3` (dengan penguatan `BR-19`, `BR-21`, & `DD-10`), sedangkan `UC-16` s.d. `UC-22` dipetakan langsung ke rancangan `4.1`–`4.3`, `5.1`–`5.2`, `6.1`–`6.3`, `7.1`–`7.3`, dan `9.1`–`9.3` di dokumen ini.
