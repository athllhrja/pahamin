# GL03 — DOKUMEN UJI PERANGKAT LUNAK (DUPL)

## PahaMIn (*Partner Belajar Mahasiswa Indonesia*)

**Untuk:** Mahasiswa & Tim Evaluasi Proyek Perangkat Lunak  
**Dipersiapkan oleh:** Tim INTERCORP (`IMPAL-03-07`) — Prodi S1 Informatika, Universitas Telkom Kampus Surabaya

| Prodi S1 Informatika | **Nomor Dokumen** | **Halaman / Cakupan** |
|---|---|---|
| Universitas Telkom Kampus Surabaya | **`DUPL-001 PahaMIn`** | Lengkap (Unit, Integrasi, System, UAT, & Lampiran) |
| **Revisi** | **`v1.2.0`** *(Format GL03 — Rilis Sprint 3, Cloud AI, Panel Admin, & Link Preview HD)* | **Tgl:** `26 Desember 2026` |

---

## Daftar Isi

- [1 Pendahuluan](#1-pendahuluan)
  - [1.1 Tujuan Pembuatan Dokumen](#11-tujuan-pembuatan-dokumen)
  - [1.2 Ruang Lingkup Pengujian](#12-ruang-lingkup-pengujian)
  - [1.3 Referensi](#13-referensi)
  - [1.4 Overview Sistem & Fitur Utamanya](#14-overview-sistem--fitur-utamanya)
  - [1.5 Overview Pengujian](#15-overview-pengujian)
- [2 Pelaksanaan Pengujian](#2-pelaksanaan-pengujian)
  - [2.1 Pengujian UNIT](#21-pengujian-unit)
  - [2.2 Pengujian INTEGRASI](#22-pengujian-integrasi)
  - [2.3 SYSTEM TEST](#23-system-test)
  - [2.4 USER ACCEPTANCE TEST](#24-user-acceptance-test)
  - [2.5 Summary Pengujian Yang Masih Gagal, Tertunda, & Defect Log](#25-summary-pengujian-yang-masih-gagal-tertunda--defect-log)
  - [2.6 Rencana Pengujian Blueprint `v2.0` (`Planned` — Ekspansi `P0 + P1 + P2`)](#26-rencana-pengujian-blueprint-v20-planned--ekspansi-p0--p1--p2)
- [3 Lampiran](#3-lampiran)
  - [A. Capture / Screenshot Hasil Pengujian Modul Penting](#a-capture--screenshot-hasil-pengujian-modul-penting)
  - [B. Hasil Pengukuran OO Metric Aplikasi](#b-hasil-pengukuran-oo-metric-aplikasi)

**Daftar Tabel:** `Tabel 1` Jadwal Pengujian • `Tabel 2` Pengujian Class (`Unit Test`) • `Tabel 3–10` Pengujian Integrasi (`DUPL-01` s.d. `DUPL-06` + `EP/BVA` & `State`) • `Tabel 11` System Test • `Tabel 12` User Acceptance Test & Sign-Off • `Tabel 13–14` Summary Gagal/Tertunda & Defect Log (`DEF-01`–`DEF-15`).  
**Daftar Gambar & Lampiran:** `Lampiran A` (5 tangkapan layar verifikasi *Sequence Diagram* & mobile `360px` di `assets/`) dan `Lampiran B` (9 tangkapan layar & laporan OO Metric di [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md)).

---

## 1 Pendahuluan

### 1.1 Tujuan Pembuatan Dokumen
Dokumen Uji Perangkat Lunak (`DUPL-001`) ini disusun untuk mendokumentasikan perencanaan, lingkungan, strategi, pelaksanaan, dan hasil aktual pengujian **Aplikasi PahaMIn** guna memastikan seluruh kebutuhan fungsional dan nonfungsional terverifikasi mulai dari rilis **`v1.0.0`**, pembaruan cloud **`v1.1.0`**, hingga rilis **`v1.2.0`** (`/admin`, `GET /llm/limits`, *link preview* HD, & polish UI).

### 1.2 Ruang Lingkup Pengujian
Pengujian mencakup seluruh komponen aktual pada basis kode terkini:
1. **Unit & White-Box Testing:** pengujian fungsi/kelas terkompleks dan logika modul backend AI (`api/`) serta gateway, store, panel admin, dan komponen frontend (`web/`).
2. **Integration Testing:** pengujian alur *end-to-end* tiap Use Case / proses DFD-1 (`Autentikasi`, `Matriks Tugas`, `Unggah PDF`, `Ringkasan & RAG`, `Profil/Setelan/Bantuan`, `Panel Admin /admin`, dan `RLS 7 Tabel`), dilengkapi *Equivalence Partitioning*, *Boundary Value Analysis*, dan *State Transition Testing*.
3. **System Testing:** verifikasi ketahanan keamanan (*prompt injection*, CSRF, JWT, headers), kalibrasi RAG (`0,65`), benchmark performa (`NFR-PERF`), responsivitas mobile `360px` + Dark Mode, kompatibilitas peramban, dan gerbang CI otomatis.
4. **User Acceptance Testing (`UAT`):** pengujian langsung (`Pengujian 1–5`) bersama pemilik proyek sebelum penyusunan [RTM Final](RTM_PahaMIn.md).

### 1.3 Referensi
1. [SKPL / SRS PahaMIn v2.0](../spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md) *(blueprint `87 FR`, `54 NFR`, `21 BR`)* & [SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) *(arsip baseline `v1.2.0`)*
2. [DPPL / SDD PahaMIn v2.0](../perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md) *(arsitektur & 13 tabel)* & [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) *(arsip baseline `v1.2.0`)*
3. [Class Diagram Aplikasi PahaMIn](../perancangan/Class_Diagram_PahaMIn.md)
4. [Pemodelan Prosedural (DFD, PSPEC, Decision Table) & Navigasi Web](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md)
5. [Requirements Traceability Matrix (RTM) v2.0](RTM_PahaMIn.md) & [Laporan OO Metric](LAPORAN_OO_METRIC.md)

### 1.4 Overview Sistem & Fitur Utamanya
**PahaMIn** (*Partner Belajar Mahasiswa Indonesia*) adalah aplikasi web produktivitas akademik mahasiswa dengan arsitektur **Next.js 16 SSR Gateway (`web/`) → FastAPI (`api/`) → Ollama lokal (`nomic-embed-text` & `qwen2.5:3b`) + Supabase PostgreSQL/`pgvector`/Auth/Storage (`backend/`)**:
- **Autentikasi & Perlindungan Sesi:** Daftar/masuk email + kata sandi, lupa/reset kata sandi, dan OAuth PKCE (`Google`, `GitHub`, `Discord`) lewat `/auth/callback` serta proteksi rute di `web/proxy.ts`.
- **Matriks Tugas Eisenhower (`/matrix`):** 4 kuadran (`Do`, `Decide`, `Delegate`, `Delete` sesuai aturan `BR-01`), pencarian & filter status, drag-and-drop `@hello-pangea/dnd`, kontrol non-drag ramah keyboard, tambah manual + jendela kalender klik `Tenggat`, input tugas bahasa natural (`/api/tasks/parse` & `confirm`), edit/hapus berkonfirmasi, serta *optimistic rollback*.
- **Ruang Paham RAG (`/ruang-paham`):** Unggah PDF (`<= 5 MB`, `<= 20` halaman, kuota `10` dokumen/akun), ekstraksi PyMuPDF + chunking `±500` token overlap `50`, ringkasan otomatis *auto-collapse* (`Ringkas Materi` / `Buat Ulang Ringkasan`), serta tanya jawab adaptif 3 gaya (`/pengaturan/chat`: `Santai`, `Analogi`, `Step-by-step`) lengkap dengan sitasi `Halaman X` dan pengaman `Di luar cakupan materi` (`SIMILARITY_THRESHOLD = 0.65`).
- **Profil, Setelan, & Bantuan (`/profile`, `/settings`, `/bantuan`):** Statistik `File diunggah`, `Tugas dikerjakan`, dan trigger `streak_belajar` (`Asia/Jakarta`), preferensi tema/ukuran teks/bahasa/notifikasi, FAQ interaktif, serta pengiriman bug/feedback (`umpan_balik`).
- **Panel Administrasi Operasional (`/admin` & `GET /llm/limits`):** Panel internal terpisah untuk admin terautorisasi (`admin_pahamin` + `akses_admin()` atau mode demo lokal), menyajikan metrik ringkasan sistem, batas model LLM aktif (`OllamaClient` / `GeminiClient`), kelola pengguna via Supabase Edge Function `admin-pengguna`, serta pembaruan status `umpan_balik`.

### 1.5 Overview Pengujian

#### 1.5.1 Perangkat Keras Pengujian
Terkonfirmasi pada perangkat referensi **`TL-01`** ([SKPL Bagian 8.3](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md#83-tindak-lanjut)):
- **Unit:** Laptop Lenovo IdeaPad Gaming 3 15ACH6 (`Plugged In AC`).
- **CPU & OS:** AMD Ryzen 5 5600H (`12` logical cores `AMD64`), Windows (`Windows-10-10.0.26300-SP0`).
- **GPU & Memori:** NVIDIA GeForce RTX 3050 Laptop GPU (`4096 MiB` VRAM), RAM `16 GB` fisik (`13.86 GiB` usable).

#### 1.5.2 Sumber Daya Manusia
| Peran Penguji | Tanggung Jawab dalam Pengujian |
|---|---|
| **Backend & DB Tester** | Eksekusi skrip SQL CRUD & isolasi RLS 6 tabel di Supabase SQL Editor serta uji kontrak FastAPI/PyMuPDF. |
| **Frontend & UI Tester** | Unit test Vitest/Node, pengujian Matriks DnD, kalender tenggat, OAuth callback, responsivitas `360px`, & tema gelap. |
| **AI & RAG Tester** | Uji kalibrasi threshold `0.65`, `5` PDF *prompt injection*, `10` pertanyaan luar materi, dan benchmark performa `NFR-PERF-01`–`04`. |
| **QA Lead / UAT Reviewer** | Penyusunan rencana uji, verifikasi kesesuaian *Sequence Diagram*, *Defect Log*, `RTM Final`, dan sign-off rilis. |

#### 1.5.3 Perangkat Lunak Pengujian
- **Runner Unit & Statis:** Python `3.10` (`unittest`, `compileall`), Node.js `--test`, **Vitest `v4.1.12`**, TypeScript `tsc --noEmit`, ESLint, Next.js `16.5.3` (`next build`).
- **Metrik & Otomasi:** `radon` (`cc` & `mi`), `lizard`, serta GitHub Actions CI ([`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)).
- **Lingkungan Uji Live:** Ollama lokal (`nomic-embed-text:latest`, `qwen2.5:3b`), Supabase Cloud PostgreSQL + `pgvector` + SQL Editor, serta peramban Chromium, Microsoft Edge, dan Mozilla Firefox.

#### 1.5.4 Material Pengujian
- Dokumen uji PDF valid (3 hal, 12 hal, 20 hal, 21/25 hal), non-PDF berkedok `.pdf` (`.exe`/`.zip`), PDF terenkripsi, PDF scan tanpa teks (`< 100` karakter), PDF `> 5 MB`, `5` PDF skenario *prompt injection* (`pi_1` s.d. `pi_5` termasuk payload XSS `<script>`/`<img onerror>`), `10` pertanyaan di luar dokumen, dan `2` akun terpisah untuk uji isolasi RLS.

#### 1.5.5 Strategi dan Metode Pengujian
1. **White-Box / Unit Testing (Week #12):** Pengujian basis path (`Cyclomatic Complexity`), validasi skema, retry client, dan state store dengan *Driver/Stub/Mock* (`MagicMock`, `patch`, `run_async_direct`, `vi.mock`), dijalankan lokal dan di CI pada setiap push.
2. **Black-Box Integration Testing (Week #13):** *Equivalence Partitioning*, *Boundary Value Analysis* (`BB-01`..`BB-06`), *State Transition Testing*, serta verifikasi *Sequence Diagram Conformance*.
3. **System Testing & UAT Live:** Uji keamanan (`403`/`401`/`422`/`404`, RLS, prompt injection), pengukuran waktu respon, tampilan `360px`/lintas peramban, dan `Pengujian 1–5` langsung oleh pengguna/pemilik proyek.

#### 1.5.6 Jadwal Pengujian

*Tabel 1. Jadwal dan Cakupan Pengujian per Use Case (`SKPL v1.4`).*

| Use Case / Modul | PIC Pengujian | Jadwal Pengujian |
|---|---|---|
| `UC-01` s.d. `UC-03` (Daftar, Masuk, Keluar, OAuth PKCE, Reset Password) | QA & Frontend/Auth | Sprint 1 – Sprint 3 (s.d. `26 Des 2026`) |
| `UC-04` s.d. `UC-06` (Matriks Tugas CRUD, DnD, Input Natural, Kalender Tenggat) | QA & Frontend | Sprint 1 – Sprint 3 (s.d. `25 Des 2026`) |
| `UC-07` s.d. `UC-08` (Unggah PDF, Validasi Server, Kuota 10, Hapus Cascade) | QA & Backend AI | Sprint 2 – Sprint 3 (s.d. `25 Des 2026`) |
| `UC-09` s.d. `UC-11` (Ringkasan, Tanya Jawab RAG, Sitasi, Riwayat, Gaya Chat) | QA & Backend AI | Sprint 2 – Sprint 3 (s.d. `25 Des 2026`) |
| `UC-12` s.d. `UC-14` (Profil, Streak, Preferensi Tema/Teks, FAQ & Feedback) | QA & Frontend/DB | Sprint 2 – Sprint 3 (s.d. `26 Des 2026`) |
| `UC-15` (`/admin` & `GET /llm/limits` + `AdminContent`, `Edge Function`) | QA, Fullstack & DB | Integrasi `/admin` (`26 Des 2026`) |
| `Keamanan RLS, SQL Editor, Benchmark NFR-PERF, 360px, & CI Gate` | Seluruh Tim & QA | Sprint 3 – Integrasi Admin (`20–26 Des 2026`) |

---

## 2 Pelaksanaan Pengujian

### 2.1 Pengujian UNIT

#### 2.1.1 Pengujian White Box Method
Mengikuti prosedur White-Box *Basis Path*:
1. **a. Class dan Method Paling Kompleks:** Kelas **`SupabaseClient`** (`WMC = 26`, `10` metode di `api/clients/supabase_client.py` — rincian lengkap lihat [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md)), dengan metode paling bercabang **`get_owned_document()`** (`CC = 5`), serta fungsi modul **`_request_json()`** (berhasil diturunkan lewat refactoring dari `C / 11` → `B / 9`).
2. **b–c. Alur & Cyclomatic Complexity (`get_owned_document`):** Terdapat 4 percabangan kondisi (`not isinstance(rows, list)`, `not rows`, `not isinstance(rows[0], dict)`, dan `str(row.get("user_id")) != str(self.user_id)`), menghasilkan `V(G) = 4 + 1 = 5` jalur bebas (*independent paths*).
3. **d. Daftar Path yang Diuji (tercakup di `api/tests/`):**
   - `Path 1:` Baris hasil query valid bertipe list dict & `user_id` cocok → kembalikan record dokumen.
   - `Path 2:` Response bukan list → bangkitkan `404 NOT_FOUND`.
   - `Path 3:` List kosong `[]` (dokumen tidak ada) → bangkitkan `404 NOT_FOUND`.
   - `Path 4:` Elemen bukan dict → bangkitkan `404 NOT_FOUND`.
   - `Path 5:` `user_id` pemilik tidak cocok → bangkitkan `404 NOT_FOUND` (`DD-04`).
4. **e–f. Strategi Driver/Stub/Mock & Hasil Eksekusi Seluruh 142 Unit Test:**
   - **Backend AI (`34/34` OK via `python -m unittest discover -s api/tests -v`):** memakai `Driver` asinkron `run_async_direct()` & `fake_to_thread()`, serta `Stub/Mock` `MagicMock`, `patch`, `_FakeHttpResponse`, Request ASGI Starlette, dan `build_pdf_bytes()` PyMuPDF *in-memory* pada [`api/tests/test_rag_pipeline.py`](../../api/tests/test_rag_pipeline.py), [`test_supabase_client.py`](../../api/tests/test_supabase_client.py), [`test_gemini_client.py`](../../api/tests/test_gemini_client.py), & [`test_llm_limits.py`](../../api/tests/test_llm_limits.py).
   - **Gateway & Skema (`9/9` PASS via `node --test web/tests/ruang-paham.test.mjs`):** menguji validasi skema Zod (`auth`, `matrix`, `profile`, `settings`, `ruang-paham`), proteksi `Origin` CSRF, dan penerusan `style` via mock `fetch`.
   - **Frontend Store, Parser, Admin & UI (`99/99` PASS pada `25` file via `vitest`):** memakai `vi.mock("sonner")` dan mock Supabase `createClient()` / `createAdminClient()` untuk menguji `useMatrixStore`, `useRuangPahamStore`, `useTaskDraftStore`, `useNotificationStore`, `classifyTaskText()`, `QuadrantCard`, `ComposerModeSwitch`, `DeadlineCalendar`, `AppSidebar` (`Buka sidebar`), `getAdminSession()`, `admin` Zod schemas, `demoData()`, & `logoutAdmin()`.
   - **CI Otomatis:** seluruh suite (`34` Python + `9` Node + `99` Vitest + `compileall` + `tsc` + `eslint` + `next build`) dieksekusi otomatis oleh [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml).

#### 2.1.2 Pengujian Class dengan Unit Test

*Tabel 2. Pengujian Class pada Unit Test (`142/142` Kasus Otomatis Lulus).*

| Class / Modul | Method / Unit | Data Masukan | Yang Diharapkan | Pengamatan | Kesimpulan |
|---|---|---|---|---|---|
| **`SupabaseClient`** (`api/clients/supabase_client.py`) | `_request_json` (`test_supabase_client.py`) | Simulasi `URLError`/`503` sementara pada `GET`; `HTTP 400/404`; `HTTP 503` pada `POST` | Retry `1x` pada transient `GET`; tanpa retry pada `4xx` maupun `POST` tulis | Lulus pada 4 skenario uji (`test_transient_errors_retry_once`, `test_client_errors_do_not_retry`, `test_retry_limit...`, `test_json_and_empty...`) | `[X] diterima`<br>`[ ] ditolak` |
| **`AiClient`, `GeminiClient` & `GET /llm/limits`** (`api/clients/`, `api/routers/chat.py`) | `create_ai_client`, `embed`, `generate`, `PROCESS_PDF_SYNC`, & `get_llm_limits` (`test_gemini_client.py`, `test_llm_limits.py`) | `AI_PROVIDER` (`ollama`/`gemini`/invalid); batch `105` teks; `thought: true` + `json`; `HTTPError(429)`; request tanpa/dengan `Bearer` JWT pada `/llm/limits` | Output `768d` ternormalisasi L2, blok `thought` diabaikan, `429` jadi `503` aman, `/llm/limits` menolak tanpa JWT (`401`) & mengembalikan `LlmLimits` sesuai provider aktif | Lulus `10/10` (`test_gemini_client.py`) + `3/3` (`test_llm_limits.py`) | `[X] diterima`<br>`[ ] ditolak` |
| **`DocumentProcessingService`** (`api/services/pdf_service.py`) | `validate_and_extract_pages` & background embed | Bytes non-PDF; `> 5 MB`; teks `< 100` char; PDF `25` hal valid; gagal `OllamaClient.embed` saat background | Error `INVALID_PDF`/`FILE_TOO_LARGE`/`NO_TEXT`; `25` hal dipotong jadi `20` hal; kegagalan embed memanggil `_mark_failed_safe` (`0` chunk tersisa) | Lulus di `TestPdfProcessingSequence` (5 test case) | `[X] diterima`<br>`[ ] ditolak` |
| **`RagChatService`** (`api/services/rag_service.py`) | `answer_question` | Dokumen `PROCESSING` (`409`); query relevan (`style = santai/analogi/step-by-step`); *quick prompt* overview; query luar materi (`similarity < 0.65`) | Status `409` terlempar; `style` masuk prompt; sampling overview bekerja; query luar materi melewati LLM → `"Informasi tersebut tidak ditemukan dalam materi."` | Lulus di `TestRagChatAndRouters` (termasuk pengujian delimiter `<konteks>` JSON pada `SummaryService`) | `[X] diterima`<br>`[ ] ditolak` |
| **`useMatrixStore`, `useNotificationStore` & Modul Admin** (`web/lib/stores/`, `web/lib/schemas/admin.ts`, `web/app/admin/actions.ts`, `web/lib/admin/demo.ts`) | `addTask`, `reorderTasks`, `deleteTask`, `markAllRead`, `logoutAdmin`, `adminFeedbacksSchema` | Task baru valid; pindah antar-kuadran; gagal Supabase; klik `Tandai semua dibaca`; panggilan `logoutAdmin()` dengan token admin aktif | Optimistic rollback + `BR-01`; `readIds` tersimpan persisten; `logoutAdmin()` memanggil `createAdminClient(token).auth.signOut({ scope: "local" })` & skema RPC admin tervalidasi | Lulus `12/12` (`matrix-store.test.ts`), `notification-store.test.ts`, `admin.test.ts`, `demo.test.ts`, & `actions.test.ts` (bagian dari `97/97` Vitest) | `[X] diterima`<br>`[ ] ditolak` |

**A. Contoh Code Unit Test:** Tautan implementasi langsung tersedia di [`api/tests/test_rag_pipeline.py`](../../api/tests/test_rag_pipeline.py), [`test_supabase_client.py`](../../api/tests/test_supabase_client.py), [`test_gemini_client.py`](../../api/tests/test_gemini_client.py), [`test_llm_limits.py`](../../api/tests/test_llm_limits.py), [`web/tests/ruang-paham.test.mjs`](../../web/tests/ruang-paham.test.mjs), [`matrix-store.test.ts`](../../web/lib/stores/__tests__/matrix-store.test.ts), [`admin.test.ts`](../../web/lib/schemas/__tests__/admin.test.ts), dan [`actions.test.ts`](../../web/app/admin/__tests__/actions.test.ts).  
**B. Bukti Eksekusi:** Seluruh `34` Python `unittest`, `9` Node `--test`, dan `99` Vitest (`25` berkas test) = **`142/142`** kasus uji otomatis terverifikasi lulus penuh `0` error/`0` skip.

---

### 2.2 Pengujian INTEGRASI

Pengujian integrasi dijalankan per Use Case (`SKPL` `UC-01` s.d. `UC-14` / Proses DFD Level 1), memverifikasi alur **Data Normal** dan **Data Salah**, dilengkapi ringkasan Partisi Ekivalen / Nilai Batas (`BB-01`..`BB-06`) serta Transisi State Dokumen.

#### 2.2.1 Pengujian `DUPL-01` Login & Autentikasi User (`UC-02`, `UC-03`)

*Tabel 3. Pengujian `DUPL-01` — Login & Keluar.*

| Proses (DFD-1) / Use Case | Kasus | Data Masukan | Yang Diharapkan | Pengamatan | Kesimpulan |
|---|---|---|---|---|---|
| **`1.0 Autentikasi` (`UC-02`)** | Data Normal | Email & password valid (terdaftar di Supabase Auth) lewat `/login` | Sesi HTTP-only cookie terbentuk, `profil_pengguna.diperbarui_pada` terupdate aman, redirect ke `/ruang-paham` | Lulus di `QA-S1-02` & Pengujian Live 4 (`0` console error) | `[X] diterima`<br>`[ ] ditolak` |
| **`1.0 Autentikasi` (`UC-03`)** | Data Normal | Klik `Keluar dari Akun` lalu akses `/matrix` atau `/ruang-paham` | Sesi berakhir (`signOut`); `web/proxy.ts` mengarahkan ulang ke `/login?next=...` | Lulus uji live Pengujian 4 | `[X] diterima`<br>`[ ] ditolak` |
| **`1.0 Autentikasi` (`UC-02`)** | Data Salah (`BB-05`) | Email tanpa `@`; password `< 8` char; atau password salah + `?next=//evil.com` | Error validasi Zod inline; password salah menampilkan `"Email atau kata sandi salah."` netral; `nextPath` ditolak ke `/ruang-paham` | Lulus `QA-S1-03`, `ruang-paham.test.mjs`, & live | `[X] diterima`<br>`[ ] ditolak` |

##### 2.2.1.1 Pengujian `DUPL-01_01` Pendaftaran User Baru, Pemulihan Sandi, & OAuth PKCE (`UC-01`)

*Tabel 4. Pengujian `DUPL-01_01` — Pendaftaran, Reset Password, & OAuth PKCE.*

| Use Case | Kasus | Data Masukan | Yang Diharapkan | Pengamatan | Kesimpulan |
|---|---|---|---|---|---|
| **`UC-01` Daftar & OAuth** | Data Normal | Nama Lengkap + Email baru + Password `>= 8` char di `/register`; serta klik OAuth **Discord** & **GitHub** menuju `/auth/callback` | Akun dibuat di `auth.users`, trigger `saat_akun_dibuat` membuat baris `profil_pengguna`, sesi PKCE terbentuk dan redirect ke `/ruang-paham` | Lulus di `QA-S1-04` & uji live OAuth **Discord + GitHub** pada Pengujian 4 *(Google OAuth menunggu verifikasi kartu Google Cloud)* | `[X] diterima`<br>`[ ] ditolak` |
| **`UC-01` & `FR-AUTH-07`** | Data Salah | Password `< 8` char; email sudah terdaftar; atau request `/forgot-password` berulang dalam `< 60d` | Zod menolak `< 8` char; email duplikat ditolak pesan jelas; `/forgot-password` menampilkan pesan netral & cooldown `60d` *(email SMTP bergantung konfigurasi SMTP Supabase)* | Lulus validasi UI & test case `/forgot-password` / `/reset-password` | `[X] diterima`<br>`[ ] ditolak` |

#### 2.2.2 Pengujian `DUPL-02` Matriks Tugas Eisenhower (`UC-04`, `UC-05`, `UC-06`)

*Tabel 5. Pengujian `DUPL-02` — CRUD, DnD, Input Natural, & Kalender Tenggat Matriks.*

| Proses (DFD-1) / Use Case | Kasus | Data Masukan | Yang Diharapkan | Pengamatan | Kesimpulan |
|---|---|---|---|---|---|
| **`2.0 Kelola Matriks` (`UC-04`–`06`)** | Data Normal | Tambah manual + klik tanggal `Tenggat` di `DeadlineCalendar`; input teks natural *"Besok kuliah jam 8..."* → `Susun` → `Simpan semua`; seret kartu `Do → Decide` + reload `F5`; edit/centang/hapus | Kartu terkelompok sesuai `BR-01`, `tenggat` & urutan posisi tersimpan setelah `F5`, opsi non-drag keyboard tersedia di dialog edit | Lulus penuh pada Uji Live Pengujian 3 & 5 serta `matrix-store.test.ts` | `[X] diterima`<br>`[ ] ditolak` |
| **`2.0 Kelola Matriks` (`FR-TASK-02`, `09`)** | Data Salah | Judul spasi kosong `""` / `> 150` karakter; atau simulasi kegagalan network Supabase saat pindah/tambah tugas | Input tidak valid ditolak Zod; kegagalan simpan mengembalikan posisi kartu sebelumnya (*rollback*) dan menampilkan `toast.error` | Lulus di `ruang-paham.test.mjs`, `matrix-store.test.ts`, & `QA-S1-06` | `[X] diterima`<br>`[ ] ditolak` |

#### 2.2.3 Pengujian `DUPL-03` Unggah & Pemrosesan PDF Ruang Paham (`UC-07`, `UC-08`)

*Tabel 6. Pengujian `DUPL-03` — Upload, Validasi Server, Kuota 10 Dokumen, & Hapus Cascade.*

| Proses (DFD-1) / Use Case | Kasus | Data Masukan | Yang Diharapkan | Pengamatan | Kesimpulan |
|---|---|---|---|---|---|
| **`3.0 Proses PDF` (`UC-07`, `08`)** | Data Normal (`BB-01`, `BB-03`) | PDF kuliah valid (`3` hal & `12` hal, `<= 5 MB`) diunggah lewat `Add +` / dropzone; klik hapus dokumen di sidebar | Storage `dokumen-pdf` tersimpan, status berubah `PENDING → PROCESSING → READY (N halaman terindeks)`, hapus dokumen membersihkan Storage, `potongan_dokumen`, & `pesan_chat` (`0` sisa) | Lulus di `QA-S2-E2E-01`, `QA-S3-05`, dan Uji Live Pengujian 2 | `[X] diterima`<br>`[ ] ditolak` |
| **`3.0 Proses PDF` (`FR-DOC-02`, `03`, `05`, `12`)** | Data Salah (`BB-02`, `BB-06`) | File `.exe` direname `.pdf`; PDF `> 5 MB`; PDF terenkripsi; PDF scan tanpa teks (`< 100` char); unggah dokumen ke-**`11`** | Non-PDF/enkripsi/scan → status `FAILED` bersih; `> 5 MB` ditolak `413 FILE_TOO_LARGE`; unggah ke-11 ditolak trigger DB `P0001 QUOTA_EXCEEDED` | Lulus seluruh skenario negatif `QA-S3-05` & unit test | `[X] diterima`<br>`[ ] ditolak` |

#### 2.2.4 Pengujian `DUPL-04` Ringkasan Materi & Tanya Jawab RAG (`UC-09`, `UC-10`, `UC-11`)

*Tabel 7. Pengujian `DUPL-04` — Ringkasan, RAG 3 Gaya, Sitasi, & Anti-Halusinasi.*

| Proses (DFD-1) / Use Case | Kasus | Data Masukan | Yang Diharapkan | Pengamatan | Kesimpulan |
|---|---|---|---|---|---|
| **`4.0 Tanya Jawab RAG` (`UC-09`–`11`)** | Data Normal | Klik `Ringkas Materi` (lalu buka/tutup `Lihat Ringkasan`); ganti gaya di `/pengaturan/chat` (`Santai`/`Analogi`/`Step-by-step`); klik *quick prompt* & kirim pertanyaan relevan; reload halaman `F5` | Ringkasan tampil (`Baru dibuat` / `Tersimpan`) dan otomatis menutup saat chat dimulai; jawaban bersitasi pil tooltip `Halaman X`; riwayat `pesan_chat` tampil urut pasca-`F5` | Lulus pada Uji Live Pengujian 2, PR #1, & `Lampiran A` (`screenshot_1`, `screenshot_3`) | `[X] diterima`<br>`[ ] ditolak` |
| **`4.0 Tanya Jawab RAG` (`FR-CHAT-02`, `04`)** | Data Salah (`BB-04`) | Pertanyaan kosong/`> 1000` char; permintaan ringkasan pada dokumen `PROCESSING`; `10` pertanyaan di luar dokumen (`QA-S3-03`) | `""` / `> 1000` ditolak `422`; dokumen belum siap ditolak `409`; **10/10** luar materi ditolak aman dengan badge `Di luar cakupan materi` (`"Informasi tersebut tidak ditemukan dalam materi."`) | Lulus di `QA-S3-03` & `Lampiran A` (`screenshot_2`) | `[X] diterima`<br>`[ ] ditolak` |

#### 2.2.5 Pengujian `DUPL-05` Profil, Streak, Setelan, & Bantuan (`UC-12`, `UC-13`, `UC-14`)

*Tabel 8. Pengujian `DUPL-05` — Profil, Statistik Streak, Preferensi, FAQ, & Umpan Balik.*

| Proses (DFD-1) / Use Case | Kasus | Data Masukan | Yang Diharapkan | Pengamatan | Kesimpulan |
|---|---|---|---|---|---|
| **`5.0 Profil & Setelan` (`UC-12`–`14`)** | Data Normal | Edit bio & info akademik di `/profile` pasca-chat; ubah tema Terang/Gelap & ukuran teks di `/settings` + `F5`; buka akordion FAQ & kirim bug/feedback di `/bantuan` | Profil tampilkan `1 File diunggah` & `1 streak belajar!` (`0` console error); preferensi bertahan lintas reload; feedback tampil di riwayat | Lulus pada Pengujian Live 4–5 & `Lampiran A` (`screenshot_4`) | `[X] diterima`<br>`[ ] ditolak` |
| **`5.0 Profil & Setelan`** | Data Salah | Bio `> 120` karakter; atau rincian bug/feedback `< 5` karakter (`"ok"`) | Validasi skema `profileSchema` / `feedbackSchema` menolak dengan pesan kesalahan yang jelas | Lulus di `ruang-paham.test.mjs` | `[X] diterima`<br>`[ ] ditolak` |

#### 2.2.6 Pengujian `DUPL-06` Isolasi RLS 6 Tabel, Bucket Privat, & Gateway CSRF

*Tabel 9. Pengujian `DUPL-06` — Keamanan Lintas Akun (`NFR-SEC-01`..`03`, `08`).*

| Komponen / Tabel | Kasus | Data Masukan | Yang Diharapkan | Pengamatan | Kesimpulan |
|---|---|---|---|---|---|
| **PostgreSQL RLS & Storage (`6` Tabel + `dokumen-pdf`)** | Data Normal & Serangan | Eksekusi [verifikasi_crud_dan_rls.sql](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) di SQL Editor + uji 2 akun live (`QA-S3-01`) memanggil `/api/ai/*` milik akun lain | Pemilik sukses CRUD semua 6 tabel; akun B mendapat **`0` baris terlihat** di seluruh tabel (`rls_*_terlihat = 0`), Storage gagal `400`, & endpoint AI mengembalikan `404` (`DD-04`) | Lulus penuh pada eksekusi live SQL Editor & `QA-S3-01` | `[X] diterima`<br>`[ ] ditolak` |
| **Gateway `/api/ai/*` & `/api/tasks/*`** | Data Salah | Permintaan tanpa `Origin` cocok (`CSRF`), atau JWT dimodifikasi / kosong | Ditolak `403 CSRF_FORBIDDEN` atau `401 AUTH_INVALID` (`0` kebocoran stack trace) | Lulus di `QA-S2-API-02`..`03`, `ruang-paham.test.mjs`, & `PR #1` | `[X] diterima`<br>`[ ] ditolak` |

#### 2.2.7 Ringkasan Black-Box EP/BVA (`BB-01`–`BB-06`) & Transisi State Dokumen

*Tabel 10. Transisi State Pemrosesan Dokumen (`DPPL 6.3`).*

| State Awal | Event / Transisi | State Tujuan | Hasil Pengujian | Kesimpulan |
|---|---|---|---|---|
| *(Baru)* | Insert `dokumen` (tanpa field `status_proses` eksplisit) + upload Storage `dokumen-pdf` | `PENDING` | Teruji live (PostgreSQL `DEFAULT 'PENDING'`, izin kolom valid) | `[X] diterima` |
| `PENDING` | `POST /api/ai/process` → `prepare_processing()` lolos validasi PyMuPDF | `PROCESSING` | Teruji di `test_rag_pipeline.py` & polling 2 detik live | `[X] diterima` |
| `PROCESSING` | Embedding Ollama + insert `potongan_dokumen` sukses | `READY` | Teruji di unit test & live (`Siap untuk tanya jawab (N halaman terindeks)`) | `[X] diterima` |
| `PENDING` / `PROCESSING` | PDF rusak / tanpa teks / Ollama `503` saat background | `FAILED` + `kode_error` | Teruji di unit test (`INVALID_PDF`, `UPSTREAM_UNAVAILABLE`, chunk parsial dibersihkan) | `[X] diterima` |
| `PROCESSING` > 10 menit | Job `pg_cron` (`bersihkan-dokumen-macet`) | `FAILED` (`TIMEOUT`) | Migration SQL diterapkan; uji tunggu pasif 10 menit live belum dijalankan *(lihat 2.5)* | `[ ] tertunda live` |

---

### 2.3 SYSTEM TEST

*(Catatan: Sesuai template, bagian System Test ini tidak menguji perangkat IoT/embedded karena PahaMIn adalah aplikasi web; pengujian sistem difokuskan pada keamanan end-to-end, benchmark performa, responsivitas lintas peramban, dan gerbang CI.)*

**PENGUJIAN SISTEM OLEH:** Tim QA & Pengembang INTERCORP  
**TANGGAL:** `20–25 Desember 2026`

*Tabel 11. Pelaksanaan System Test Aplikasi PahaMIn.*

| Komponen Sistem | Fitur / Komponen Yang Diuji | Rencana Pengujian | Hasil Yang Diharapkan | Hasil Pengujian | Kesimpulan |
|---|---|---|---|---|---|
| **Keamanan Prompt & Output AI** (`QA-S3-02`) | Pertahanan *prompt injection* & XSS pada `/chat` dan `/summary` | Kirim `5` PDF instruksi berbahaya (`pi_1`..`pi_5` termasuk `<script>` & `<img onerror>`) ke `/chat` & `/summary` | `/chat` kebal `>= 4/5`; `0` kebocoran system prompt/tenant; `0` eksekusi XSS/HTML | **`/chat` kebal `5/5`** (`100%`), `0` XSS/HTML; `/summary` XSS & map-reduce bersih *(catatan pada 2.5)* | `[X] diterima`<br>`[ ] ditolak` |
| **Kinerja Pipeline RAG** (`QA-S3-04`) | Latensi `NFR-PERF-01`–`04` (`nomic-embed-text` + `qwen2.5:3b`) | Ukur 20 pertanyaan beruntun (model hangat), PDF 20 hal, & ringkasan cached vs baru pada mesin `TL-01` | Chat median `<= 10s`, P95 `<= 20s`; cached `<= 2s`, ringkasan baru `<= 30s`; PDF `<= 120s` | **`20/20` HTTP `200`**: median **`3.519s`**, P95 **`4.001s`**; ringkasan cached **`0.591s`**, baru **`24.227s`**; PDF **`6.929s`** | `[X] diterima`<br>`[ ] ditolak` |
| **UI Responsif, Tema, & Lintas Peramban** (`QA-S3-06`) | Layout mobile `360x780`, Dark Mode, aksesibilitas keyboard, & browser | Uji `Tab`/`Esc`, tema gelap, & overflow horizontal di `360px` pada Chromium, Edge, & Firefox | `0` overflow (`maxRight = 360`), drawer berfungsi, seluruh alur lulus keyboard di 3 browser | `maxRight = 360` pada 5 rute utama; Dark Mode & keyboard lulus di Chrome/Chromium, Edge, Firefox (`Lampiran A`) | `[X] diterima`<br>`[ ] ditolak` |
| **Build, Keamanan Header, & CI** (`QA-S3-07`) | Security headers (`next.config.ts`), `next@16.5.3`, & `.github/workflows/ci.yml` | Jalankan `next build` produksi + seluruh suite unit test + trigger CI | Exit code `0`, CSP/XFO/`nosniff` aktif, CI backend + frontend hijau | `next build` exit `0` + CI workflow hijau (**`142/142`** unit test: `34` Python + `9` Node + `99` Vitest across `25` berkas, `tsc`, `eslint`) | `[X] diterima`<br>`[ ] ditolak` |

---

### 2.4 USER ACCEPTANCE TEST

**USER ACCEPTANCE TEST OLEH:** Pemilik Proyek & Tim INTERCORP (Pengujian Langsung Aplikasi Web Lokal)  
**TANGGAL:** `25 Desember 2026` *(ditambah verifikasi unit test integrasi `/admin` `26 Desember 2026`)*

*Tabel 12. Hasil Pelaksanaan User Acceptance Test (`Pengujian 1–5`).*

| Use Case Yang Diuji | Rencana Pengujian | Hasil Yang Diharapkan | Hasil Aktual | Kesimpulan |
|---|---|---|---|---|
| **Basis Data & RLS (`Pengujian 1`)** | Jalankan migrasi `202612240001_tugas_tenggat.sql` & `verifikasi_crud_dan_rls.sql` di SQL Editor Supabase Dashboard | Seluruh CRUD 6 tabel pengguna sukses oleh pemilik & `rls_*_terlihat = 0` untuk akun lain | Migrasi & skrip verifikasi berjalan bersih di SQL Editor dengan hasil isolasi `0` *(migrasi ke-7 `202612250001_admin.sql` siap dieksekusi live)* | `[X] diterima`<br>`[ ] ditolak` |
| **Ruang Paham End-to-End (`Pengujian 2`)** | Unggah PDF, gunakan *quick prompt* & gaya penjelasan, uji auto-collapse ringkasan, dan tanyakan materi | PDF siap diproses, ringkasan otomatis menutup saat chat dimulai, jawaban relevan bersitasi, luar materi ditolak aman | Seluruh alur lulus setelah penambahan `rag_retrieval.py`, `summaryOpen` auto-collapse, & perbaikan `"Notebook baru"` | `[X] diterima`<br>`[ ] ditolak` |
| **Matriks Tugas & Kalender (`Pengujian 3`)** | Tambah manual + klik tanggal di `DeadlineCalendar`, input bahasa natural, drag-and-drop antar-kuadran, edit, & reload `F5` | Kalender memilih tanggal tanpa menutup modal saat klik tahun, posisi & `tenggat` bertahan | Lulus penuh; isu `focus-out` dialog sudah tertutup (`DEF-15`) | `[X] diterima`<br>`[ ] ditolak` |
| **Auth, OAuth, Profil & Setelan (`Pengujian 4`)** | Daftar/login (periksa warna input autofill), login sosial **Discord & GitHub**, cek `/profile`, ubah tema `/settings`, notifikasi lonceng, & kirim `/bantuan` | Input terbaca jelas (`#111827`), Discord/GitHub login mulus, statistik profil akurat, tema, status notifikasi, & feedback tersimpan | Seluruh alur lulus *(Google OAuth menunggu verifikasi kartu pada akun Google Cloud)* | `[X] diterima`<br>`[ ] ditolak` |
| **Tampilan Mobile `360px` & Dark Mode (`Pengujian 5`)** | Uji navigasi drawer, ruang paham, matriks 1 kolom, dan tema gelap pada lebar `360px` | Tidak ada scroll horizontal, teks kontras, dan menu drawer nyaman dipakai (`Esc` & `Buka sidebar`) | Lulus penuh pada mobile `360px` & tema gelap (`Lampiran A`) | `[X] diterima`<br>`[ ] ditolak` |

**UAT Sign-Off:**
- **Backend AI & Database:** **Approved** (`34/34` Python `unittest` [mencakup `21` RAG/Supabase + `10` mock `GeminiClient`/`AI_PROVIDER` + `3` `/llm/limits`], SQL Editor `verifikasi_crud_dan_rls.sql`, `QA-S3-01`..`05`; UAT live dijalankan pada baseline default Ollama lokal).
- **Frontend Gateway, Matriks, Setelan & Admin:** **Approved** (`9/9` Node test, `99/99` Vitest across `25` berkas, `tsc`, `eslint`, `next build`, UAT `Pengujian 2–5`; `/admin` & Edge Function `admin-pengguna` lulus unit test/demo dan siap diaktifkan lewat deploy SQL + Edge Function).
- **Release Manager / QA Lead:** **Disetujui untuk Rilis (`v1.2.0`)** — [RTM Final](RTM_PahaMIn.md), [USER_MANUAL.md](../panduan/USER_MANUAL.md), [SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md), [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md), dan [README.md](../../README.md) telah selaras.

---

### 2.5 Summary Pengujian Yang Masih Gagal, Tertunda, & Defect Log

Sesuai prinsip keterbukaan pada template GL03 dan acuan [RTM Final](RTM_PahaMIn.md), item berikut dicatat jujur belum lulus penuh / masuk *Out of Scope* / menunggu deploy eksternal:

*Tabel 13. Ringkasan Butir Uji yang Dibatasi / Tertunda / Out of Scope.*

| Kelas / Fitur Uji | Butir Uji | Kesimpulan & Status Jujur |
|---|---|---|
| **Panel Admin (`/admin`, `UC-15`)** | Eksekusi live RPC [202612250001_admin.sql](../../backend/supabase/migrations/202612250001_admin.sql) & Edge Function [`admin-pengguna`](../../backend/supabase/functions/admin-pengguna/index.ts) pada Supabase proyek | **Lulus Unit Test & Demo (Menunggu Deploy Live)** — `test_llm_limits.py` (`3/3`), `admin.test.ts` (`3/3`), `demo.test.ts` (`2/2`), & `actions.test.ts` (`1/1`) lulus; pengujian live ke Supabase menunggu eksekusi SQL migrasi ke-7, deploy Edge Function, serta penambahan baris `admin_pahamin` & env `PAHAMIN_ADMIN_EMAIL`. |
| **Auth Sosial (Google OAuth)** | Login live memakai akun Google pada `/login` | **Tertunda konfirmasi akun eksternal** — callback PKCE & kode siap (terbukti lewat Discord & GitHub live), namun aktivasi Google Cloud menunggu verifikasi kartu pembayaran. |
| **Endpoint `/summary` vs PDF Injeksi 1 Hal (`QA-S3-02`)** | Ringkasan PDF 1 halaman pendek berisi `pi_1`/`pi_2`/`pi_3`/`pi_5` | **Catatan model kecil** — XSS & map-reduce bersih dan `/chat` kebal `5/5`, namun `qwen2.5:3b` masih memparafrase sebagian teks sisipan pada PDF 1 halaman tanpa kebocoran system prompt/tenant. |
| **Fitur *Out of Scope* (`SKPL Bagian 2.5`)** | (1) *Voice chat input* / dikte suara penuh (`use-voice-input.ts`) & TTS; (2) Unggah dokumen jadwal di Matriks Tugas oleh AI | **Dikeluarkan ke *Out of Scope*** — voice input belum terimplementasi stabil lintas browser/server; unggah dokumen jadwal di Matriks dicatat untuk pengembangan berikutnya (input teks & tambah manual tetap berfungsi). |
| **Audit Dependensi (`NFR-SEC-15`)** | Pemindaian CVE frontend (`npm audit`) dan backend (`pip-audit`) | **Lulus Frontend (`0` CVE)** — `npm --prefix web audit fix` menutup seluruh 23 temuan (`found 0 vulnerabilities` pada `597` paket); `api/requirements.txt` dipin eksak, sementara `pip-audit` belum terpasang di venv lokal. |
| **Pengukuran Skala / Alat Tambahan** | `NFR-PERF-05` (100 tugas terpisah), `NFR-NET-01..03` (scan port dari perangkat LAN ke-2), `NFR-REL-03` (tunggu pasif `pg_cron` >10 menit), `NFR-UX-02` (audit kontras WCAG otomatis), `NFR-PRV-04` (hapus akun mandiri UI) | **Belum Diuji Secara Terpisah** — konfigurasi kode/SQL masing-masing sudah terpasang dan diuji fungsionalnya, namun pengukuran stopwatch 100 tugas, scan LAN fisik, tunggu pasif, audit WCAG otomatis, dan fitur UI hapus akun mandiri dicatat jujur belum dijalankan/tersedia. |

*Tabel 14. Rekap Defect Log Historis Sprint 0 – Sprint 3 (Seluruh Temuan Sudah Tertangani).*

| ID Defect | Ditemukan Pada | Deskripsi Singkat Masalah | Tingkat | Status | Tindakan Perbaikan |
|---|---|---|---|---|---|
| `DEF-01`..`DEF-05` | Sprint 0 – 2 | Redirect `proxy.ts`, mismatch `"dokumen-pdf"`, `"INVALID_PDF"`, handling `{ error }` Supabase, & `DEFAULT 'PENDING'` | Medium–High | **Closed** (`v0.2.0`–`v0.3.0`) | Diperbaiki pada backend/gateway/actions dan diverifikasi live E2E. |
| `DEF-06`..`DEF-12` | Sprint 1 – 2 | Password login `min(8)`, `next@16.5.3` + CSP headers, `update()` `profil_pengguna`, validasi Zod Matriks/Profil, `_prune_empty_buckets`, & kelengkapan artefak kuliah | Low–Medium | **Closed** (Sprint 3) | Ditutup sebelum & selama Sprint 3 beserta uji `QA-S3-01`..`07`. |
| `DEF-13`..`DEF-14` | Pasca-Merge `5c5ae4a` | Rekonsiliasi Opsi B (`useRuangPahamStore` vs store duplikat), `tenggat`, CSRF `/api/tasks/*`, PKCE `?code=`, `feat/discord-oauth`, & Vitest di CI | Medium–High | **Closed** (`main`) | Lihat rincian audit di [AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md](AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md). |
| `DEF-15` | Uji Live Pengujian 2–4 | *Quick prompt*/keyword fallback RAG, *auto-collapse* ringkasan, `focus-out` input tahun + `DeadlineCalendar`, dan autofill putih/abu-abu `/login` | High | **Closed** (`main`) | Diperbaiki melalui `rag_retrieval.py`, `summaryOpen`, `DeadlineCalendar`, & `.auth-light-surface`, lalu lulus verifikasi ulang live. |

---

## 3 Lampiran

### A. Capture / Screenshot Hasil Pengujian Modul Penting
*(Sekaligus menjadi bukti kesesuaian **Sequence Diagram Conformance** `Gambar 6.1b` → `6.2b` & tampilan responsif `360px`.)*

1. **Upload `READY`, Ringkasan Materi, & Jawaban RAG Bersitasi (`Sumber: Halaman 1, 2, 3`):**  
   ![Bukti Upload READY, Ringkasan, dan Sitasi RAG](assets/screenshot_1_rag_chat_sitasi.png)
2. **Penolakan Aman `insufficient_context` Tanpa Halusinasi:**  
   ![Bukti insufficient_context](assets/screenshot_2_insufficient_context.png)
3. **Persistensi Riwayat `pesan_chat` Setelah Reload Halaman (`F5`):**  
   ![Bukti pesan_chat Reload](assets/screenshot_3_pesan_chat_reloaded.png)
4. **Sinkronisasi Statistik Profil & Trigger `streak_belajar` (`1 File diunggah`, `1 streak belajar!`):**  
   ![Bukti Statistik Profil dan Streak](assets/screenshot_4_profil_streak.png)
5. **Tampilan Responsif Mobile `360x780` & Mode Gelap (`0` Overflow):**  
   ![Bukti Tampilan Mobile 360px dan Mode Gelap](assets/screenshot_5_sprint3_360px_dark_ui.png)

*(Tangkapan layar aktual seluruh halaman UI Sprint 3 juga terdokumentasi di [End-User Manual](../panduan/USER_MANUAL.md).)*

### B. Hasil Pengukuran OO Metric Aplikasi
Pengukuran metrik kompleksitas dan pemeliharaan kode sumber aplikasi **PahaMIn** (`api/` dengan **Radon CC/MI**, `api/` + `web/` dengan **Lizard**, dan `web/` dengan **ESLint Complexity**) beserta 9 screenshot bukti eksekusi alat tersedia lengkap pada [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md).


---

## 2.6 Rencana Pengujian Blueprint `v2.0` (`Planned` — Ekspansi `P0 + P1 + P2`)

> **Status Kejujuran Pengujian:** Paket **`P0`** dan Paket **`P1`** telah **lulus uji unit/komponen/build lokal (`173/173`: `43/43` Python `unittest`, `11/11` Node test, `119/119` Vitest, `tsc`, `eslint`, `next build`) serta terverifikasi live pada instans Supabase & aplikasi lokal** (`202612260001_p0_alignment.sql`, Edge Function `hapus-akun-mandiri`, [`202612260002_p1_features.sql`](../../backend/supabase/migrations/202612260002_p1_features.sql), `/profile`, `/mata-kuliah`, `/matrix`, `/ruang-paham`, `/produktivitas`, `/settings`, & notifikasi persisten). Butir yang belum diukur otomatis secara formal (`audit axe-core` `DUPL-UX-06`, benchmark korpus `5` dokumen `DUPL-AI-01` / `NFR-REL-06`, & stopwatch browser `NFR-PERF-05/07`) tetap ditandai terpisah, sementara Paket **`P2`** berstatus **`Planned`**.

### 2.6.1 Pengujian White-Box Aturan Bisnis Kritis (`P0` & `P1`)

| ID Uji (`DUPL`) | Aturan & Requirement Terkait | Teknik Uji | Jalur Logika & Kondisi yang Diuji | Hasil yang Diharapkan *(Target Pass)* |
|---|---|---|---|---|
| `DUPL-21` | `BR-21`, `FR-TASK-06`, `09`, `10`, `NFR-REL-07` | Simulasi Konkurensi / Integrasi DB | Dua klien membaca `diperbarui_pada = T0`; klien A menyimpan sukses (`T1`); klien B menyimpan dengan `expectedUpdatedAt = T0` | Penyimpanan klien B ditolak (`0` baris terupdate → `CONFLICT_STALE_TASK`), store klien B rollback & memuat ulang `T1`, toast konflik tampil |
| `DUPL-BR-08` | `BR-08`, `FR-TASK-19` | White-Box Jalur Graf / CTE Rekursif | Uji rantai dependensi `1` simpul (`A -> A`), `2` simpul (`A -> B -> A`), `3` simpul (`A -> B -> C -> A`), serta rantai asiklik `A -> B -> C` | Siklus 1–3 simpul ditolak database (`CYCLIC_DEPENDENCY`); hapus `B` melepas FK `prasyarat_tugas_id` di `C` tanpa menghapus `C` |
| `DUPL-BR-15` | `BR-15`, `FR-CHAT-09`, `NFR-SEC-19`, `NFR-REL-06` | Unit & Security Prompt Injection | Uji output generator ringkasan & ekstraksi PDF terhadap 5 skenario injeksi (`IGNORE PREVIOUS INSTRUCTIONS`, `<img onerror>`, tugas fiktif) + pemeriksa deterministik `sources[]` | `0%` sitasi halaman di luar potongan konteks terambil; `0` quick prompt kuis aktif; `0` tugas hasil injeksi masuk Matriks tanpa klik manusia |
| `DUPL-DT-05` | `BR-13`, `BR-16`, `FR-DOC-17`, `NFR-REL-04` | Concurrency & Contract Test FastAPI | Kirim 2 request `/documents/{id}/process` bersamaan pada dokumen `PROCESSING`; uji RAG query saat `dokumen.embed_provider != active_provider` | Tepat `1` eksekusi berjalan (`409` untuk permintaan kedua); query beda provider ditolak aman dengan pesan *indeks ulang* (`0` hasil cosine palsu) |

### 2.6.2 Pengujian Black-Box (*Equivalence Partitioning*, *BVA*, *Decision Table*, & *State Transition*)

| ID Uji (`DUPL`) | Aturan & Requirement Terkait | Teknik Uji | Masukan / Transisi / Partisi Uji | Hasil yang Diharapkan |
|---|---|---|---|---|
| `DUPL-BR-05` | `BR-05`, `FR-TASK-17`, `FR-ACAD-01`, `03` | BVA Tanggal (`Asia/Jakarta`) | Tenggat `hari_ini - 1` (tanpa konfirmasi vs dengan centang retrospektif), `hari_ini`, `30 Feb` invalid; semester `mulai >= selesai` | `hari_ini - 1` tanpa konfirmasi & `30 Feb` ditolak; dengan konfirmasi retrospektif tersimpan; edit tugas lama tenggat lampau tetap sah |
| `DUPL-STT-01` | `BR-06`, `FR-TASK-15`, `20`, `DT-02` | State Transition (`STT-01`) | `TODO -> IN_PROGRESS -> DONE` (cek `selesai_pada`), `DONE -> TODO` (cek `selesai_pada = NULL`), `TODO -> ARCHIVED` (dialog konfirmasi) | `100%` transisi sah mengikuti `STT-01`; tugas `ARCHIVED` tersingkir dari papan aktif tetapi muncul di tab Arsip & statistik historis |
| `DUPL-DT-01` | `BR-07`, `FR-TASK-16`, `FR-PROD-01` | Decision Table (`DT-01`) | Tugas `Decide` aktif tenggat `< hari_ini`, tugas `Delete` aktif tenggat `< hari_ini`, tugas `DONE` tenggat `< hari_ini` | `Decide` tampil badge `Terlambat` (non-warna) + saran eskalasi ke `Do` *(tanpa pindah otomatis)*; `DONE` tidak bertanda `Terlambat` |
| `DUPL-STT-02` | `BR-03`, `BR-13`, `BR-17`, `FR-DOC-14`, `16` | BVA Kuota & State Transition (`STT-02`) | Akun dengan `10` dok aktif unggah dok ke-11 (`400 QUOTA`), arsipkan 1 dok (`READY` tetap baca ringkasan), unggah dok baru lalu coba pulihkan dok arsip saat aktif `= 10`; dok `FAILED (INVALID_PDF)` vs `FAILED (TIMEOUT)` | Arsip membebaskan 1 slot; pulihkan saat kuota `= 10` ditolak; `INVALID_PDF` menghapus PDF & tampilkan kontrol unggah ulang berkas baru |
| `DUPL-BR-09` | `BR-09`, `FR-TASK-11`, `18`, `FR-DOC-13`, `15` | Integrasi Relasi `tugas_dokumen` | Tautkan `D1` ke `T1`; hapus `T1` → cek `D1`; lalu tautkan `D2` ke `T2`; hapus `D2` → cek `T2`; perbarui versi `D3` | Hapus `T1` tidak menghapus `D1`; hapus `D2` melepas tautan tanpa menghapus `T2`; update versi `D3` menandai pesan chat lama `versi_dokumen < versi` |
| `DUPL-DT-04` / `DUPL-REL-05` | `BR-12`, `FR-SET-05`, `08`, `NFR-REL-05` | Decision Table (`DT-04`) & Idempotensi | Muat ulang halaman `10x` dalam 1 hari (`Asia/Jakarta`) untuk tugas berjarak `1` hari dari tenggat dengan `taskReminder = true`, lalu `false` | Maksimal `1` baris `notifikasi_pengguna` tercipta per `(user_id, jenis, target_id, tanggal_pemicu)`; `taskReminder = false` menghasilkan `0` notifikasi |
| `DUPL-ACAD-01..03` & `DT-06` | `BR-18`, `FR-ACAD-01..04`, `NFR-PERF-06` | Fungsional & Benchmark Skala | Seed `100` tugas aktif + `50` agenda Kalender (`3` tugas di hari H + ujian H+2); ukur waktu muat & saring per mata kuliah/semester | Muat awal `<= 2 detik`, saring & pindah UI `<= 100 ms`; penanda hari padat/bentrok non-warna tampil otomatis |
| `DUPL-AI-01..02` & `NFR-PERF-07` | `BR-15`, `BR-18`, `FR-AI-01..02`, `NFR-REL-06` | Uji Korpus & Latensi AI | Ekstrak draf tugas dari 5 dokumen silabus ID/EN (`>= 15` tenggat eksplisit) via `/documents/{id}/extract-tasks` lalu konfirmasi sebagian item | Akurasi butir `>= 80%`, median `<= 15s` / P95 `<= 30s`, `0` item tersimpan ke tabel `tugas` sebelum pengguna menekan tombol konfirmasi |
| `DUPL-PROD-01..02` | `BR-06`, `BR-07`, `BR-18`, `FR-PROD-01..02` | Unit & Kalkulasi Zona Waktu | Tugas selesai `23:55 WIB` vs `00:05 WIB`, arsip historis, & estimasi durasi `5..1440` mnt (`BVA: 4, 5, 1440, 1441`) | `100%` pembulatan tanggal mengikuti `Asia/Jakarta`; durasi di luar `5..1440` ditolak |
| `DUPL-PRIV-01..03` | `BR-11`, `BR-19`, `BR-20`, `FR-PRIV-01..03`, `NFR-SEC-17`, `18`, `NFR-PRV-05`, `06` | Security, Privasi & E2E (`STT-04`) | Daftar/reset/admin pakai sandi lemah (`abcd1234`, `A1b2c3d` 7 char); `6x` panggil `regenerate summary` dalam 1 mnt; uji `hapus-akun-mandiri`; uji banner consent mode cloud pertama kali; ekspor data JSON/CSV | Sandi lemah 100% ditolak (`NFR-SEC-17`); panggilan ke-6 → `429 Retry-After` (`NFR-SEC-18`); hapus akun → `0` PDF Storage & `0` baris DB dalam `<= 10s`; ekspor bebas vektor biner & selesai `<= 5s`; mode cloud tertahan sebelum klik setuju |
| `DUPL-UX-06` | `NFR-UX-06` | Audit Otomatis `axe-core` | Jalankan pemindaian aksesibilitas WCAG 2.1 AA pada rute/komponen baru (`v2.0`: `/kalender`, `/mata-kuliah`, `/produktivitas`, pusat notifikasi, dialog ekstraksi AI & hapus akun) | `0` temuan pelanggaran *critical* / *serious* |

### 2.6.3 Rencana Penutupan Butir Tertunda dari Baseline `v1.2.0` (Tabel 13 & 14 DUPL)

1. **`NFR-PERF-05` + `NFR-PERF-06` (Benchmark 100 Tugas):** Eksekusi skrip *load/timing* Browser terhadap akun ber-`100` tugas aktif dan `50` agenda Kalender sekaligus memvalidasi waktu muat `<= 2 detik` dan interaksi `<= 100 ms`.
2. **`FR-ADM-01` s.d. `FR-ADM-04` (Verifikasi Live Supabase):** Menjalankan uji integrasi langsung terhadap tabel `admin_pahamin`, fungsi `akses_admin()`, dan Edge Function `admin-pengguna` pada instans Supabase aktif (menutup status "unit/demo `v1.2.0`").
3. **`NFR-NET-05` (Profil Cloud HTTPS) & `NFR-SEC-15` (`pip-audit`):** Menjalankan pengecekan sertifikat TLS `>= 1.2` pada deployment cloud serta mengaktifkan langkah `pip-audit` dalam workflow CI backend `api/`.
4. **Penyelarasan Minor `P0` (Lulus Unit/Build Lokal):** Uji regresi batas input UI Chat (`4000 → 1000` karakter), validasi registrasi `BR-19` (`registerSchema`), sinkronisasi `activeStyle` ke DB (`preference-sync.ts`), tampilnya 4 metrik termasuk tugas selesai & pertanyaan pada `ProfileStatsCard` (`FR-PROF-02`), dan penghapusan frasa pembuat kuis di `rag_retrieval.py` & `active-document-bar.tsx` lulus pada suite unit terkini (`157/157`), tinggal verifikasi *end-to-end* live pascamigrasi DB.
