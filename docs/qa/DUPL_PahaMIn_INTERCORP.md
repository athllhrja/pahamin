# Dokumen Uji Perangkat Lunak (DUPL) — Aplikasi PahaMIn

| Informasi | Nilai |
|---|---|
| **Nama Proyek** | PahaMIn (Asisten Produktivitas & Belajar Mahasiswa) |
| **Tim Pengembang** | INTERCORP (S1 Informatika, Universitas Telkom Kampus Surabaya) |
| **Versi Baseline** | Sprint 3 (`v0.3.0` → Lulus **89/89 Unit Test** & Uji Live 1–5; [RTM_PahaMIn.md](RTM_PahaMIn.md) final & siap tag `v1.0.0`) |
| **Acuan Spesifikasi** | `SKPL v1.4`, `DPPL v1.4`, `docs/perancangan/Class_Diagram_PahaMIn.md` |
| **Status Pengujian** | **PASS (Sprint 3 / UAT Live 1–5):** seluruh alur Autentikasi (termasuk Discord & GitHub OAuth live; Google OAuth siap di kode sambil menunggu verifikasi kartu Google Cloud), Matriks DnD/CRUD + kalender tenggat, RAG (`6.1b` & `6.2b` + quick prompt/keyword fallback & auto-collapse ringkasan), Profil, Setelan/Bantuan, isolasi RLS 2 akun + [verifikasi_crud_dan_rls.sql](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) di SQL Editor Supabase, prompt injection, kalibrasi `0.65`, benchmark `NFR-PERF-01`, `360px` + Dark Mode, dan lintas browser lulus (`QA-S3-01` s.d. `QA-S3-07`). |

---

## 1. Tujuan & Ruang Lingkup Pengujian

Dokumen ini mengompilasi hasil perancangan dan eksekusi pengujian perangkat lunak PahaMIn hingga penutupan pengujian Sprint 3 (berdasar `v0.3.0`), mencakup:
1. Pengujian **White-Box / Unit & Contract** pada backend FastAPI (`unittest`) dan frontend/gateway Next.js (`node --test`, `tsc`, `eslint`).
2. Pengujian **Black-Box** (Equivalence Partitioning, Boundary Value Analysis, State Transition, dan Requirements-Based Testing terhadap `SKPL v1.4`).
3. Verifikasi **Sequence Diagram Conformance** untuk alur utama (`Gambar 6.1b`, `Gambar 6.2b`, dan `Bab 8.1`).
4. **Defect Log** dan **UAT Sign-off**.

---

## 2. Pengujian Unit/White-Box (Week #12) & Black-Box (Week #13)

### 2.0 Strategi Pengujian Unit & White-Box (Week #12)

Mengacu pada materi *Pengantar Pengujian & Unit Testing* (pengujian berbasis struktur kode oleh pengembang/*shift-left*, piramida pengujian, *Driver/Stub/Mock*, cakupan kondisi/batas terparameterisasi, acuan *expected output* dari `SKPL`, dan gerbang **CI otomatis**):

| Suite Pengujian | Berkas Test & Runner | Teknik White-Box & Isolasi (*Driver / Stub / Mock*) | Cakupan Jalur Kritis & Hasil Terakhir |
|---|---|---|---|
| **Backend AI (`21` test)** | [`api/tests/test_rag_pipeline.py`](../../api/tests/test_rag_pipeline.py), [`test_supabase_client.py`](../../api/tests/test_supabase_client.py) (`python -m unittest discover -s api/tests -v`) | **`Driver`:** `run_async_direct()` & `fake_to_thread()` untuk eksekusi router asinkron tanpa server uvicorn.<br>**`Stub/Mock`:** `unittest.mock.MagicMock`, `patch`, & `build_pdf_bytes()` (PyMuPDF in-memory) menggantikan Ollama/Supabase HTTP. | Validasi batas 5 MB / 20 hal / non-PDF, retry transient vs client error HTTP, urutan `_mark_failed_safe` (`0` chunk parsial), threshold `0.65` + *overview/keyword fallback*, delimiter `<konteks>` JSON, `style` mode, & pruning `_rate_buckets`. **(`21/21` OK)** |
| **Gateway, Skema & Keamanan (`9` test)** | [`web/tests/ruang-paham.test.mjs`](../../web/tests/ruang-paham.test.mjs) (`node --test`) | Menguji langsung skema Zod (`chatRequestSchema`, `auth`, `profile`, `matrix`, `settings`), validasi header CSRF `Origin`, helper status dokumen, serta penerusan `style` via *mock fetch*. | Menjaga keselarasan batas karakter & `nextPath` aman terhadap `SKPL v1.4`. **(`9/9` PASS)** |
| **Store, Parser & UI Interaktif (`59` test)** | 12 berkas `*.test.ts` / `*.test.tsx` di `web/components/**/__tests__` & `web/lib/**/__tests__` (`npm --prefix web test` / **Vitest**) | **`Mock`:** `vi.mock("sonner")` & mock `createClient()` Supabase (mensimulasikan sukses & gagal tulis untuk memicu cabang *optimistic rollback*). | Menguji state transition `useMatrixStore`, `useRuangPahamStore`, `useTaskDraftStore`, `classifyTaskText()` (pencegahan bug *"bab/jam"* vs tanggal), serta render/interaksi `QuadrantCard`, `ComposerModeSwitch`, & `DeadlineCalendar`. **(`59/59` PASS)** |
| **Gerbang Otomatis CI** | [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) | Dijalankan otomatis pada setiap `git push` dan `pull_request` ke `main`. | Memastikan `compileall`, `21` Python `unittest`, `9` Node test, `59` Vitest, `next typegen`, `tsc --noEmit`, `eslint`, & `next build` selalu hijau sebelum perubahan diterima. |

### 2.1 Equivalence Partitioning & Boundary Value Analysis (BVA)

| ID Uji | Parameter / Input | Teknik | Partisi / Nilai Batas Diuji | Hasil yang Diharapkan | Hasil Aktual & Metode | Status |
|---|---|---|---|---|---|---|
| `BB-01` | Ukuran berkas PDF (`ukuran_file`) | BVA | `0 byte`, `2.688 byte` (valid), `5 MB` (`5.242.880 B`), `5 MB + 1 B` (`5.242.881 B`) | `0 B` dan `> 5 MB` ditolak (`413 FILE_TOO_LARGE` / pesan browser); `1 B..5 MB` diterima | `> 5 MB` teruji di `test_rag_pipeline.py` (`FILE_TOO_LARGE`); `2.688 B` lulus live browser | **PASS** |
| `BB-02` | Magic header & isi PDF | Equivalence | Header non-`%PDF-`, byte rusak, PDF teks `< 100` karakter, PDF valid `>= 100` karakter | Non-PDF/rusak → `400 INVALID_PDF`; teks `< 100` → `400 NO_TEXT`; valid → ekstrak teks | Teruji otomatis di `test_rag_pipeline.py` (`INVALID_PDF`, `NO_TEXT`, valid) & live 3 halaman | **PASS** |
| `BB-03` | Jumlah halaman PDF (`MAX_PAGES = 20`) | BVA | `0` halaman, `3` halaman, `20` halaman, `25` halaman | `0` halaman → `400 EMPTY`; `25` halaman dipotong memproses halaman `1..20` saja | `25` halaman → diproses `20` halaman teruji di `test_rag_pipeline.py`; `3` halaman lulus live | **PASS** |
| `BB-04` | Panjang pertanyaan chat (`MAX_QUESTION_CHARS = 1000`) | BVA | `""` / spasi `"   "`, `"Apa itu RPC?"` (12 char), `1000` char, `1001` char | `""`/spasi & `1001` ditolak Zod & Pydantic (`422 VALIDATION_ERROR`); `1..1000` diterima | Lulus di `ruang-paham.test.mjs`, `test_rag_pipeline.py`, dan live `POST /chat` (`422`) | **PASS** |
| `BB-05` | Kredensial Login & Register | Equivalence | Email kosong, email tanpa `@`, password valid, password salah | Error inline Zod per field; gagal login tampil `"Email atau kata sandi salah."` | Terverifikasi live di `/login` dan `/register` (`FR-AUTH-01`..`03`) | **PASS** |
| `BB-06` | Kuota dokumen per akun (`MAX_DOCS_PER_USER = 10`) | BVA | Dokumen ke-`1` s.d. ke-`10` vs dokumen ke-`11` | Dokumen `1..10` diterima; ke-`11` ditolak trigger DB `QUOTA_EXCEEDED` + ditangani UI | Ditegakkan trigger `periksa_kuota_dokumen` & error handler UI; live `QA-S3-05` menguji dokumen ke-11 ditolak `P0001 QUOTA_EXCEEDED` dan hapus sidebar menyisakan `9` dokumen | **PASS** |

### 2.2 State Transition Testing (Siklus Status Dokumen — DPPL 6.3)

| State Awal | Event / Transisi | State Tujuan | Hasil Pengujian | Status |
|---|---|---|---|---|
| *(Baru)* | Insert `dokumen` + upload Storage `dokumen-pdf` | `PENDING` | Teruji live (PostgreSQL `DEFAULT 'PENDING'`, izin kolom valid) | **PASS** |
| `PENDING` | `POST /api/ai/process` → `prepare_processing()` lolos PyMuPDF | `PROCESSING` | Teruji di `test_rag_pipeline.py` & polling 2 detik live | **PASS** |
| `PROCESSING` | Embedding Ollama & insert `potongan_dokumen` sukses | `READY` | Teruji di unit test & live (`Siap untuk tanya jawab (3 halaman terindeks)`) | **PASS** |
| `PENDING` / `PROCESSING` | File rusak / PDF tanpa teks / Ollama `503` saat background | `FAILED` + `kode_error` | Teruji di unit test (`INVALID_PDF`, `UPSTREAM_UNAVAILABLE`, chunk parsial dibersihkan) | **PASS** |
| `PROCESSING` > 10 menit | Job `pg_cron` (`bersihkan-dokumen-macet`) | `FAILED` (`TIMEOUT`) | Migration SQL diterapkan; tidak dilakukan uji tunggu pasif 10 menit secara live | **TERPASANG (Migration SQL)** |

### 2.3 Requirements-Based Testing (`SKPL v1.4`)

| Kelompok Kebutuhan | Cakupan Sprint 3 | Hasil Ringkas |
|---|---|---|
| **Autentikasi (`FR-AUTH-01`..`05`)** | Terimplementasi & Teruji | Register, Login (`min(8)`), proteksi `nextPath`, sinkronisasi `profil_pengguna` aman tanpa console error, dan redirect sesi `proxy.ts` lulus live. |
| **Matriks Tugas (`FR-TASK-01`..`11`)** | Terimplementasi Penuh & Teruji | Kuadran `BR-01`, tambah, centang, drag-and-drop `@hello-pangea/dnd`, store Zustand, pindah via dropdown, edit, hapus berkonfirmasi, rollback error Supabase, serta uji keyboard/`360px` lulus UAT. |
| **Ruang Paham (`FR-DOC-01`..`12`, `FR-SUM-01`..`05`, `FR-CHAT-01`..`07`)** | Terimplementasi & Teruji E2E | Upload, validasi server PyMuPDF, kuota 10 dokumen (`QA-S3-05`), embedding, `READY` polling, ringkasan tersimpan/regen, RAG chat bersitasi (`threshold 0.65`), `insufficient_context`, dan riwayat `pesan_chat` lulus unit + live E2E. |
| **Profil (`FR-PROF-01`..`03`)** | Terimplementasi & Teruji | Email, identitas, info akademik, hitung dokumen `READY`, dan `streak_belajar` terverifikasi live (`1 File diunggah`, `1 streak belajar!`, `0` console error). |
| **Pengaturan & Bantuan (`FR-SET-01`..`07`)** | Terimplementasi Penuh & Teruji | Halaman `/settings` (`/pengaturan`) dan `/bantuan` aktif beserta tema gelap (`next-themes`), ukuran teks (`data-text-size`), bahasa, notifikasi, akordion FAQ, dan form/riwayat `umpan_balik` lulus UAT live. |
| **Keamanan & Jaringan (`NFR-SEC-*`, `NFR-NET-*`)** | Terimplementasi & Teruji (`QA-S3-01`..`07`) | CSRF `403`, Auth `401`, Validasi `422`, Non-owned `404` (`DD-04`), isolasi RLS 2 akun pada 6 tabel/Storage/RPC/FastAPI, eksekusi live `verifikasi_crud_dan_rls.sql` (`rls_*_terlihat = 0`), 5 PDF prompt injection chat, security headers (`next.config.ts`), `next@16.5.3`, dan Ollama lokal lulus live & CI. |

---

## 3. Verifikasi Sequence Diagram Conformance (Week #13)

Pengujian kesesuaian alur **Gambar 6.1b (Unggah dan Proses PDF)** → **Gambar 6.2b (Tanya Materi Berbasis RAG)** dibuktikan dengan skenario browser live terhadap Supabase Cloud + Ollama lokal (`nomic-embed-text` + `qwen2.5:3b`):

1. **Upload `READY`, Ringkasan Materi, & Jawaban RAG dengan Sitasi (`Sumber: Halaman 1, 2, 3`):**  
   ![Bukti Upload READY, Ringkasan, dan Sitasi RAG](assets/screenshot_1_rag_chat_sitasi.png)

2. **Kasus `insufficient_context` (Pertanyaan di Luar Materi Tanpa Halusinasi):**  
   ![Bukti insufficient_context](assets/screenshot_2_insufficient_context.png)

3. **Persistensi Riwayat `pesan_chat` Setelah Reload Halaman:**  
   ![Bukti pesan_chat Reload](assets/screenshot_3_pesan_chat_reloaded.png)

4. **Sinkronisasi Statistik Profil & Trigger `streak_belajar` (`1 File diunggah`, `1 streak belajar!`):**  
   ![Bukti Statistik Profil dan Streak](assets/screenshot_4_profil_streak.png)

5. **Tampilan Responsif Mobile `360x780` & Tema Gelap Penuh pada `/ruang-paham` (`QA-S3-06`):**  
   ![Bukti Tampilan Mobile 360px dan Mode Gelap](assets/screenshot_5_sprint3_360px_dark_ui.png)

---

## 4. Defect Log (Sprint 0 – Sprint 3)

| ID Defect | Ditemukan Pada | Deskripsi Masalah | Tingkat | Status | Tindakan / Catatan |
|---|---|---|---|---|---|
| `DEF-01` | Sprint 0 (`3abcee7`) | `web/proxy.ts` belum me-redirect rute privat | Medium | **Closed** (`v0.2.0`) | Proteksi redirect ke `/login?next=...` aktif di `web/proxy.ts`. |
| `DEF-02` | Sprint 1 (Responsi) | `STORAGE_BUCKET` di FastAPI default `"dokumen"` (seharusnya `"dokumen-pdf"`) | High | **Closed** (`v0.3.0`) | Disamakan menjadi `"dokumen-pdf"` di `api/core/config.py`. |
| `DEF-03` | Sprint 1 (Responsi) | `kode_error` memetakan `INVALID_PDF` menjadi `"CORRUPT"` (tidak sesuai DPPL 4.2) | Medium | **Closed** (`v0.3.0`) | Diperbaiki di `api/services/pdf_service.py` agar memakai `"INVALID_PDF"`. |
| `DEF-04` | Sprint 1 (Responsi) | `MatrixView` & `RuangPahamView` tidak memeriksa nilai balik `{ error }` dari Supabase | High | **Closed** (`v0.3.0`) | Penanganan `{ error }` eksplisit, rollback, dan hapus Storage sebelum DB ditambahkan. |
| `DEF-05` | Sprint 2 (Live E2E) | `insert` `dokumen` dari browser menyertakan `status_proses: "PENDING"` sehingga ditolak `42501` oleh column-level `GRANT` SQL | High | **Closed** (`v0.3.0`) | Dihapus dari payload `insert` (`ruang-paham-actions.ts`) agar memakai `DEFAULT 'PENDING'`. |
| `DEF-06` | Sprint 1 (Responsi) | `loginSchema` memvalidasi `min(6)` sedangkan `registerSchema` & `NFR-SEC-04` mewajibkan `min(8)` | Low | **Resolved (Branch Sprint 3)** | Diselaraskan ke `min(8)` pada `web/lib/schemas/auth.ts` (`feat/sprint-3-final`, terverifikasi unit test). |
| `DEF-07` | Sprint 0 (`3abcee7`) | `next@16.3.5` terkena advisory `GHSA-vcvr-r3jv-pc5j` & `next.config.ts` belum punya security headers | Medium | **Resolved (Branch Sprint 3)** | Security headers (`NFR-SEC-16`) terpasang di `web/next.config.ts`; `next` & `eslint-config-next` diperbarui ke `16.5.3` di `web/package.json` & `web/package-lock.json`. |
| `DEF-08` | Sprint 1–2 | `npm --prefix web run build` gagal di lingkungan offline karena `next/font/google` | Low | **Resolved (Branch Sprint 3)** | `npm --prefix web run build` (Turbopack `next@16.5.3`) berhasil (`exit 0`, 14 static pages & `Proxy` middleware) pada jaringan aktif. |
| `DEF-09` | Sprint 1–2 | `nextPath` pada `login-form.tsx` belum menahan prefix `//`, label `"Sign In"` & tautan `"Forgot Password?"` masih mengarah ke `/register`, serta `upsert` `profil_pengguna` / blok `catch` di `login-form.tsx`, `register-form.tsx`, dan `profile-view.tsx` belum memeriksa `{ error }` / `console.error` | Medium | **Resolved (Branch Sprint 3)** | Ditutup di `feat/sprint-3-final`; sinkronisasi `profil_pengguna` diganti menjadi `.update({ diperbarui_pada })` sesuai SQL grant (`0` error di UAT browser). |
| `DEF-10` | Sprint 1–2 | Form `MatrixView` (`matrix-view.tsx`) & `ProfileView` (`profile-view.tsx`) belum memakai validasi Zod, serta tombol `Mic` (`matrix-view.tsx`, `chat-composer.tsx`) masih placeholder tanpa handler | Low | **Resolved (Branch Sprint 3)** | Skema Zod (`matrix.ts`, `profile.ts`), `@hello-pangea/dnd`, Zustand, dialog ubah/hapus tugas, mobile drawer `360px`, z-index header, dan mode gelap penuh lulus UAT Chromium. |
| `DEF-11` | Sprint 1–2 | `api/requirements.txt` masih memakai rentang versi (`>=,<`) dan `_rate_buckets` (`api/core/security.py`) belum menghapus key bucket kosong setelah timestamp kedaluwarsa | Low | **Resolved (Branch Sprint 3)** | Versi dependensi Python dipin eksak (`api/requirements.txt`), `_prune_empty_buckets` terverifikasi `unittest`, dan `SIMILARITY_THRESHOLD` dikalibrasi menjadi `0.65`. |
| `DEF-12` | Sprint 0–2 | Artefak tugas kuliah (DFD Level 0/1 + PSPEC/Decision Table `BR-01`, Webpage Navigation Map aktual, skrip SQL `INSERT` & `SELECT` semua 6 tabel di `backend/supabase/queries/`, serta penyelarasan akhir `docs/perancangan/Class_Diagram_PahaMIn.md`) belum dilengkapi | Low | **Closed (Terverifikasi Live)** | Tersedia di `Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`, `verifikasi_crud_dan_rls.sql`, dan `Class_Diagram_PahaMIn.md`; eksekusi `verifikasi_crud_dan_rls.sql` di SQL Editor Supabase Dashboard lulus (`rls_*_terlihat = 0`). |
| `DEF-13` | Pasca-Merge `6c71463` / `5c5ae4a` | Resolusi konflik merge menyisakan arsitektur ganda (~40 modul *orphaned*, `ruang-paham-store.ts` masih placeholder + mengirim `status_proses: 'PENDING'`, `/pengaturan/chat` terputus dari Ruang Paham & sidebar), serta 13 ESLint warning & 4 berkas `.tsx` > 200 baris | High | **Closed (`Opsi B` di `main`)** | Seluruh alur disatukan ke `useRuangPahamStore` (tersambung ke FastAPI RAG `/api/ai/*`), `useMatrixStore`, `useTaskDraftStore`, `SidebarNav`, & `/settings`; modul duplikat dihapus, `<WorkspaceShell>`/`<AuthField>` diekstrak (`0` `.tsx` > 200 baris), `Permissions-Policy` `microphone=(self)` dibuka, serta `202612240001_tugas_tenggat.sql` ditambahkan beserta fallback aman. |
| `DEF-14` | Pasca-Merge `5c5ae4a` | `authApi.ts` memakai `profil_pengguna.upsert()` yang ditolak `42501`, `/reset-password` belum menangani PKCE `?code=`, `/api/tasks/*` belum memeriksa CSRF + `getUser()`, CI belum menjalankan Vitest, dan provider sosial ke-3 diganti menjadi Discord | Medium | **Closed (`main` + `feat/discord-oauth`)** | `authApi.ts` diganti ke `UPDATE(diperbarui_pada)` & PKCE `code` recovery, CSRF + `getUser()` ditambahkan di `task-gateway.ts`, `origin/feat/discord-oauth` digabung, Discord & GitHub OAuth terverifikasi live (`/auth/callback`), dan `npm --prefix web test` (`55/55` → `59/59`) aktif di `.github/workflows/ci.yml`. |
| `DEF-15` | Uji Live Pengujian 2–4 (25 Des 2026) | (1) *Quick prompt* & pertanyaan pendek Bahasa Indonesia di Ruang Paham tertolak `0.65` serta ringkasan tetap terbuka saat chat berjalan; (2) mengetik tahun di `<input type="date">` `DeadlinePicker` menutup modal `Tambah Tugas Manual` akibat `focus-out` portal; (3) input autofill `/login` berwarna abu-abu gelap dengan teks putih | High | **Closed (`main` Pasca-UAT)** | Ditambahkan `rag_retrieval.py` (sampling overview + *keyword fallback*), `summaryOpen` auto-collapse & chat `min-h-0 flex-1`, penolakan `focus-out` pada `dialog.tsx` + kalender klik `DeadlineCalendar`, serta CSS `.auth-light-surface` `:-webkit-autofill` (`#111827`); seluruh poin terverifikasi live ulang oleh pemilik proyek. |

---

## 5. UAT Sign-Off

| Peran / Area | Cakupan Sign-Off | Keputusan | Catatan |
|---|---|---|---|
| **Backend AI & Database** | Pipeline PyMuPDF, Ollama RAG (`SIMILARITY_THRESHOLD = 0.65` + *overview/keyword retrieval*), mode jawaban `style`, penguatan `<konteks>` JSON pada `/summary`, refactoring `_request_json` (`B / 9`), RLS 2 akun (`QA-S3-01`), eksekusi live `202612240001_tugas_tenggat.sql` & `verifikasi_crud_dan_rls.sql`, 5 PDF prompt injection (`QA-S3-02`), 10 luar materi (`QA-S3-03`), benchmark `NFR-PERF-01` median `3.519s` (`QA-S3-04`), negative upload/kuota (`QA-S3-05`), `21/21` unit test (`radon cc` rata-rata `A / 2.94`, `0` blok Grade `C+`), serta uji live 3 item PR #1 | **Approved (`main`)** | Seluruh uji otomatis & verifikasi SQL live (`rls_*_terlihat = 0`) lulus bersih; catatan jujur pada `/summary` PDF 1 halaman (`qwen2.5:3b` masih memparafrase teks injeksi `pi_1`/`pi_2`/`pi_3`/`pi_5`). |
| **Frontend Gateway, Matriks & Setelan** | `/api/ai/*`, penerusan `style` chat Zod (`santai`/`analogi`/`step-by-step`), auto-collapse ringkasan, DnD Matriks + `DeadlineCalendar`, `/settings` + tema gelap, `/bantuan` akordion & `umpan_balik`, autofill `/login`, Discord & GitHub OAuth live, `next@16.5.3`, `next build` exit `0`, keyboard & `360px` (`0` overflow, lulus Chrome/Chromium, Edge, Firefox), workflow CI (`.github/workflows/ci.yml`), `9/9` Node test, `59/59` Vitest, `tsc`, & `lint` | **Approved (`main`)** | Google OAuth siap di kode sambil menunggu verifikasi kartu pada akun Google Cloud; tercatat satu kali dev console error transien `gagal memuat daftar dokumen {}` (`app/ruang-paham/page.tsx:65`) saat transisi login mobile sebelum verifikasi ulang berjalan bersih. |
| **Release Manager / QA Lead** | Baseline rilis penuh `v1.0.0` | **Disetujui untuk Rilis (`v1.0.0`)** | Seluruh pengujian lokal 1–5, SQL Editor, [RTM_PahaMIn.md](RTM_PahaMIn.md), serta pembaruan `USER_MANUAL.md` & `README.md` telah final; siap tag `v1.0.0`. |
