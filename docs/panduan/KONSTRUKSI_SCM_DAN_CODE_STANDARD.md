# Perencanaan Konstruksi, Manajemen Konfigurasi (SCM), Pemrograman Defensif, dan Standar Kode — PahaMIn

Dokumen ini disusun untuk memudahkan **pembaca umum, mahasiswa pengembang, maupun penilai mata kuliah** memahami bagaimana PahaMIn direncanakan, dikelola perubahannya, diamankan secara defensif, dan distandarisasi penulisan kodenya sejak Sprint 0 hingga kesiapan rilis `v1.0.0`.

> [!NOTE]
> **Acuan Dokumentasi Terkini (`Post-Audit Standardisasi`):** Catatan pada dokumen ini mencerminkan catatan historis fase Sprint 0–Sprint 3 (`99` unit test, 6 migrasi awal, `SKPL/DPPL v1.4`). Untuk baseline spesifikasi, arsitektur, pengujian (`191` unit test lokal), dan tata kelola terbaru setelah standardisasi dokumentasi, rujuk [`docs/requirements/SKPL.md`](../requirements/SKPL.md), [`docs/design/DPPL.md`](../design/DPPL.md), [`docs/testing/DUPL.md`](../testing/DUPL.md), [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md), dan [`docs/governance/RELEASE_BASELINE.md`](../governance/RELEASE_BASELINE.md).

> **Cakupan Materi Kuliah yang Terpenuhi di Dokumen Ini:**  
> **Week #1** (*Software Construction Planning* dan tabel *Controlling Works*), **Week #2** (*Managing Software Construction* / SCM), **Week #9** (*Defensive Programming*), serta **Week #10 Bagian 1** (*Code Standard and Comment*). Adapun **Week #10 Bagian 2** (*User Manual* 5 komponen) tersedia pada [USER_MANUAL.md](USER_MANUAL.md) dan [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md).

---

## 1. Perencanaan Konstruksi Perangkat Lunak (Week #1)

### 1.1 Pemilihan Teknologi (*DBMS, Perkakas UI, dan Bahasa Pemrograman*)
Mengacu pada kriteria pemilihan perangkat konstruksi (kesesuaian arsitektur web, kebutuhan penyimpanan vektor semantik, kemudahan pemeliharaan tim, dan eksekusi lokal gratis tanpa ketergantungan API AI berbayar):

| Area Konstruksi | Pilihan Teknologi | Alternatif yang Dipertimbangkan | Alasan Pemilihan untuk PahaMIn |
|---|---|---|---|
| **Basis Data dan Penyimpanan (DBMS)** | **Supabase PostgreSQL + `pgvector` + Supabase Storage** | MySQL, Oracle DB, SQLite | Mendukung tabel relasional sekaligus pencarian kemiripan vektor (`768` dimensi HNSW cosine), autentikasi terintegrasi (`auth.users`), dan isolasi data langsung di tingkat baris (*Row-Level Security* / RLS). |
| **Antarmuka Pengguna (UI Tool)** | **Figma + Next.js App Router + Tailwind CSS v4 + shadcn/ui** | JavaFX, Tkinter, template HTML statis | Proyek sudah memiliki 31 ekspor desain Figma (`docs/design-reference/figma-exports/`), membutuhkan *Server-Side Rendering* untuk proteksi rute privat (`web/proxy.ts`), serta dukungan *drag-and-drop* (`@hello-pangea/dnd`) dan responsivitas mobile `360px`. |
| **Bahasa Pemrograman Frontend dan Gateway** | **TypeScript (`strict: true`) dan React 19** | JavaScript polos | Menangkap kesalahan tipe data sebelum runtime, terintegrasi dengan validasi skema **Zod**, dan menyediakan Route Handler sisi server (`/api/ai/*`, `/api/tasks/*`) untuk menyembunyikan endpoint AI lokal. |
| **Bahasa Pemrograman Backend AI** | **Python 3.10 + FastAPI + PyMuPDF + Ollama** | Java Spring Boot, Node.js | Ekosistem Python unggul untuk ekstraksi teks PDF cepat (**PyMuPDF**), validasi kontrak JSON ketat (**Pydantic**), dan komunikasi langsung ke model lokal **Ollama** (`nomic-embed-text` dan `qwen2.5:3b`). |

### 1.2 Matriks Kontrol Pekerjaan (*Controlling Works* — Mengacu Slide #7 Week #1)
Setiap perubahan kode ditautkan langsung pada artefak perancangan (`PSPEC` di [Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md), [Class_Diagram_PahaMIn.md](../perancangan/Class_Diagram_PahaMIn.md), dan [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md)):

| No | Aktivitas Konstruksi | Cakupan Deliverable | Sprint / Waktu | Status |
|---|---|---|---|---|
| **1** | **Basis Data (`Create Database`)** | — | — | — |
| `1a` | Pemilihan DBMS dan aktivasi `pgvector` | Proyek Supabase, ekstensi `vector`, bucket privat `dokumen-pdf` | Sprint 0 – Sprint 1 | **Selesai** |
| `1b` | Pembuatan tabel, trigger, RPC, dan RLS (`CREATE TABLE`) | 6 berkas SQL di `backend/supabase/migrations/` (`202611180001` s.d. `202612240001_tugas_tenggat.sql`) | Sprint 1 – Sprint 3 | **Selesai** |
| `1c` | Data uji dan verifikasi transaksi SQL (`INSERT`/`SELECT`/RLS) | Skrip [verifikasi_crud_dan_rls.sql](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) di SQL Editor (`rls_*_terlihat = 0`) | Sprint 3 | **Lulus Live** |
| **2** | **Antarmuka Pengguna (`Create UI`)** | — | — | — |
| `2a` | Penetapan perkakas UI dan token desain | Figma exports (`31` PNG), [UI_DESIGN_REFERENCE.md](UI_DESIGN_REFERENCE.md), Tailwind v4 + shadcn/ui | Sprint 0 | **Selesai** |
| `2b` | Implementasi halaman dan komponen interaktif | `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/ruang-paham`, `/matrix`, `/profile`, `/settings`, `/pengaturan/chat`, `/bantuan` | Sprint 1 – Sprint 3 | **Selesai dan Lulus UAT** |
| **3** | **Kode Aplikasi dan Layanan AI (`Create Codes`)** | — | — | — |
| `3a` | Penetapan bahasa dan konvensi | TypeScript strict (`web/`) + Python 3.10 type-annotated (`api/`) | Sprint 0 | **Selesai** |
| `3b` | Koneksi Form–Autentikasi–Basis Data (Auth, Matriks, Profil, Setelan) | `authApi.ts`, `proxy.ts`, `/auth/callback`, `useMatrixStore`, `/api/tasks/*`, `profile-actions.ts` | Sprint 1 – Sprint 3 | **Selesai dan Lulus Live** |
| `3c` | Pipeline FastAPI AI dan Next.js Gateway (`DD-01`..`DD-05`) | `/api/ai/*`, `pdf_service.py`, `rag_service.py`, `rag_retrieval.py`, `ollama_client.py`, `supabase_client.py` | Sprint 2 – Sprint 3 | **Selesai dan Lulus E2E** |
| **4** | **Pengujian dan Dokumentasi (`V&V dan Docs`)** | `99` unit test + CI GitHub Actions, [DUPL](../qa/DUPL_PahaMIn_INTERCORP.md), [OO Metric](../qa/LAPORAN_OO_METRIC.md), [RTM Final](../qa/RTM_PahaMIn.md), dan [User Manual](USER_MANUAL.md) | Sprint 2 – Sprint 3 | **Selesai dan Lulus** |

---

## 2. Manajemen Konstruksi dan Konfigurasi Perangkat Lunak / SCM (Week #2)

### 2.1 Lingkungan Pengembangan (IDE dan Perkakas)
Tim menggunakan **VS Code** bersama perkakas otomasi terintegrasi: TypeScript language server (`tsc`), **ESLint** (`eslint.config.mjs`), formatter/lint aturan proyek, Python virtual environment (`.venv`), **Vitest**, **Node test runner**, serta **Radon** / **Lizard** untuk analisis kompleksitas.

### 2.2 Identifikasi Item Konfigurasi (*Software Configuration Items* / SCI)
Mengacu pada pengelompokan objek konfigurasi pada Week #2:
- **Basic Objects:** Satu bab spesifikasi kebutuhan ([SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md)), satu berkas modul komponen/layanan (`api/services/rag_service.py`, `web/lib/stores/matrix-store.ts`), satu berkas migrasi SQL (`202612240001_tugas_tenggat.sql`), atau satu rangkaian unit test (`api/tests/test_rag_pipeline.py`).
- **Aggregate Objects:** Seluruh paket aplikasi `web/` + `api/` + `backend/`, kumpulan dokumen perancangan (`docs/spesifikasi/`, `docs/perancangan/`), serta kumpulan artefak jaminan mutu (`docs/qa/`, `RTM`, `DUPL`).
- **Kontrol Lingkungan Rahasia:** Konfigurasi lokal (`.env`, `web/.env.local`, `api/.env`) dikecualikan melalui `.gitignore`; hanya templat `.env.example` yang dilacak di repositori.

### 2.3 Pengendalian Versi, Perubahan, dan Audit Konfigurasi (*Version Control, Change Control, and Configuration Audit*)
1. **Pengendalian Versi (Git, GitHub, dan SemVer):**
   - Cabang utama `main` menjadi sumber kebenaran rilis; pengembangan fitur/perbaikan dikerjakan pada cabang terpisah (seperti `feat/integrasi-rag-ai`, `feat/discord-oauth`, `feat/backend-finalization`) sebelum digabung ke `main`.
   - Penandaan versi menggunakan *Semantic Versioning* dan dicatat kronologis di [CHANGELOG.md](../../CHANGELOG.md) (`v0.1.0` Sprint 0 → `v0.2.0` Sprint 1 → `v0.3.0` Sprint 2 → Sprint 3 siap tag `v1.0.0`).
2. **Pengendalian Perubahan dan Manajemen Dampak (*Change Control and Impact Management*):**
   - Perubahan lingkup (seperti aktivasi kembali tenggat tugas `FR-TASK-12` atau penyelarasan Opsi B) dievaluasi dampaknya lintas lapisan (*Database SQL → API Gateway → Zustand Store → UI → Unit Test → SKPL/DPPL/RTM*) dan didokumentasikan pada [AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md](../qa/AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md) serta [CODE_REVIEW_DAN_REFACTORING.md](../qa/CODE_REVIEW_DAN_REFACTORING.md).
3. **Audit Konfigurasi dan Gerbang CI:**
   - Workflow [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) menjalankan audit otomatis (`compileall`, `unittest`, `node --test`, `vitest`, `next typegen`, `tsc --noEmit`, `eslint`, dan `next build`) pada setiap `push`/`pull_request` ke `main`.

---

## 3. Ringkasan Pemrograman Defensif (Week #9)

Mengacu pada prinsip *Defensive Programming* (validasi seluruh masukan eksternal, *fail-safely*, perlindungan terhadap serangan injeksi, dan inspeksi checklist):

| Pilar Defensif | Implementasi Nyata di PahaMIn | Lapisan dan Acuan |
|---|---|---|
| **Validasi Input Ketat (*Zero Trust Input*)** | Frontend memvalidasi seluruh form dengan **Zod** (`auth.ts`, `matrix.ts`, `profile.ts`, `settings.ts`, `ruang-paham.ts`); backend FastAPI memakai **`StrictModel` (`extra="forbid"`)** sehingga field liar atau melebihi batas selalu ditolak `422`. | Klien dan API (`NFR-SEC-10`) |
| **Validasi Unggahan Server-Side** | Tidak memercayai ekstensi atau MIME dari browser: server memeriksa ukuran (`<= 5 MB`), *magic bytes* `%PDF-`, enkripsi, jumlah halaman (`1..20`), dan panjang teks terekstrak (`>= 100` karakter) via PyMuPDF. | `api/services/pdf_service.py` (`NFR-SEC-07`) |
| **Pertahanan SQL Injection, XSS, dan Prompt Injection** | Kueri ke PostgreSQL memakai parameter RPC/SDK Supabase + **RLS** (`auth.uid()`); keluaran LLM dirender via **`react-markdown`** tanpa HTML mentah (`0` eksekusi `<script>`); konteks RAG/ringkasan dibungkus delimiter `<konteks>` + escaping JSON `\u003c`/`\u003e` (`SUMMARY_CONTEXT_POLICY`). | Basis Data, UI, dan RAG (`NFR-SEC-01`, `11`, `12`) |
| **Batas Kepercayaan dan Perlindungan Rahasia** | Klien peramban tidak pernah memanggil Ollama secara langsung (`DD-01`); seluruh permintaan AI melalui Next.js Route Handler dengan validasi CSRF (`Origin` + `Content-Type`) dan penerusan JWT pengguna (`DD-02`, tanpa `SERVICE_ROLE_KEY`). | `web/lib/ai/gateway.ts`, `web/lib/tasks/task-gateway.ts` |
| **Degradasi Terkendali, Timeout, dan Rate Limit** | Timeout eksplisit (`30s` embed, `60s` generasi, `10s` basis data, `65s` gateway), pembatasan laju (`20` chat/menit, `5` proses PDF/menit → `429`), serta *optimistic rollback* Matriks + pembersihan chunk parsial (`_mark_failed_safe`) saat gagal. | `security.py`, `config.py`, `matrix-store.ts` (`NFR-NET-07`, `NFR-REL-02`) |
| **Penanganan Error Bebas Kebocoran (*Safe Error Handling*)** | Handler error global (`errors.py`) mencatat ID korelasi `X-Request-ID` tanpa mencetak stack trace, path internal, atau token ke respons pengguna; larangan `catch {}` kosong di seluruh frontend/backend. | `api/core/errors.py` (`NFR-SEC-13`, `14`) |

---

## 4. Standar Penulisan Kode dan Kebijakan Dokumentasi Kode (Week #10 Bagian 1)

Aturan teknis mendetail bagi pengembang dan agen pemrograman (*coding agent*) tertulis di [`.cursorrules`](.cursorrules). Untuk pembaca umum maupun penilai mata kuliah *Code Standard and User Manual*, standar utama yang diterapkan adalah:

1. **Konvensi Penamaan dan Keterbacaan:**
   - **TypeScript (`web/`):** Komponen React dan Tipe/Interface memakai **`PascalCase`** (`MatrixView`, `DeadlineCalendar`, `MatrixTaskItem`); variabel dan fungsi memakai **`camelCase`** (`moveTaskInList`, `sendChatQuestion`); konstanta global memakai **`UPPER_SNAKE_CASE`** (`MAX_QUESTION_CHARS`).
   - **Python (`api/`):** Mengikuti konvensi **PEP 8** dengan variabel/fungsi **`snake_case`** (`validate_and_extract_pages`, `answer_question`), kelas **`PascalCase`** (`DocumentProcessingService`, `SupabaseClient`), dan konstanta **`UPPER_SNAKE_CASE`** (`SIMILARITY_THRESHOLD`, `MAX_UPLOAD_BYTES`).
   - Dilarang memakai singkatan ambigu (`t`, `dt`, `usr`); nama harus menjelaskan makna domain secara langsung.
2. **Keamanan Tipe (*Strong Typing*):**
   - TypeScript dijalankan dalam mode `strict: true` dengan larangan `any` (wajib `unknown` disertai *type narrowing*).
   - Seluruh fungsi/metode Python wajib menyertakan **type hints lengkap** pada parameter maupun nilai kembaliannya.
3. **Batas Modularitas (*Anti-Spaghetti*) dan Gaya Struktur:**
   - Komponen React `.tsx` dan fungsi Python dijaga ringkas (`<= 200` baris); logika kompleks dipecah menjadi helper bernama deskriptif (terverifikasi melalui *Refactoring* Extract Class/Method di [CODE_REVIEW_DAN_REFACTORING.md](../qa/CODE_REVIEW_DAN_REFACTORING.md) dengan rata-rata kompleksitas backend `A (2.64)`).
   - Penanganan *exception* dipusatkan pada lapisan layanan/gateway agar alur logika utama tetap bersih dan mudah dibaca (selaras prinsip *Exception Handling* Week #10 Slide #15).
4. **Kebijakan Komentar dan Dokumentasi Program:**
   - Proyek PahaMIn memilih pendekatan **Self-Documenting Code** (kode menjelaskan dirinya sendiri melalui penamaan variabel/fungsi/tipe yang jelas dan fungsi pendek, sehingga bebas dari komentar inline yang cepat usang maupun kode mati yang di-*comment-out*).
   - Sebagai padanan dokumentasi formal untuk pemeliharaan dan pengguna, proyek menyediakan: (a) kontrak skema Pydantic/Zod yang mendokumentasikan payload API secara otomatis, (b) dokumentasi desain formal ([SKPL](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md), [DPPL](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md), [Class Diagram](../perancangan/Class_Diagram_PahaMIn.md), [DFD/PSPEC](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md)), serta (c) dokumentasi pengguna lengkap ([USER_MANUAL.md](USER_MANUAL.md) dan [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md)).
