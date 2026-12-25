# Pemodelan Prosedural (DFD, PSPEC, Decision Table) & Peta Navigasi Web — PahaMIn

Dokumen ini melengkapi [DPPL PahaMIn v1.4](DPPL_PahaMIn_INTERCORP_v1.4.md) dan [SKPL PahaMIn v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) untuk memenuhi pemodelan desain prosedural (**#3 Implementation of Procedural Design**) serta peta navigasi situs (**#4 User Interface Implementation**).

---

## 1. Data Flow Diagram (DFD)

### 1.1 DFD Level 0 (Diagram Konteks)

```mermaid
flowchart LR
    M["Mahasiswa (Pengguna)"]
    ADM["Administrator Operasional"]
    AUTH["Supabase Auth (Sesi & JWT)"]
    DB["PostgreSQL + pgvector + Storage"]
    EDGE["Edge Function (admin-pengguna)"]
    AI["AiClient (Ollama Lokal / Gemini Cloud)"]

    S(("0.0 Sistem PahaMIn (Next.js + FastAPI)"))

    M -->|"Kredensial, Tugas, PDF, Pertanyaan, Preferensi, Feedback"| S
    S -->|"Matriks Tugas, Ringkasan, Jawaban RAG + Sitasi, Profil & Status"| M
    ADM -->|"Login Admin, Filter, Status Umpan Balik, Kelola Akun"| S
    S -->|"Ringkasan Agregat, Batas LLM (/llm/limits), Data Pengguna & Laporan"| ADM
    S <-->|"SignUp / SignIn / Verifikasi JWT"| AUTH
    S <-->|"Query CRUD 7 Tabel (RLS + RPC Admin) + Vektor + Objek PDF"| DB
    S <-->|"Create/Delete Akun Terkontrol"| EDGE
    S <-->|"Permintaan Embedding 768d & Generasi JSON/Teks"| AI
```

### 1.2 DFD Level 1 (Dekomposisi Proses Utama)

```mermaid
flowchart TD
    M["Mahasiswa"]
    ADM["Administrator"]
    AUTH["Supabase Auth"]
    OLLAMA["AiClient (Ollama / Gemini)"]
    EDGE["Edge Function admin-pengguna"]

    P1(("1.0 Autentikasi & Proteksi Sesi"))
    P2(("2.0 Kelola Matriks Tugas"))
    P3(("3.0 Proses PDF & Ringkasan"))
    P4(("4.0 Tanya Jawab RAG"))
    P5(("5.0 Profil, Setelan & Bantuan"))
    P6(("6.0 Panel Admin Operasional"))

    D1[("D1: profil_pengguna")]
    D2[("D2: tugas")]
    D3[("D3: dokumen")]
    D4[("D4: potongan_dokumen")]
    D5[("D5: pesan_chat")]
    D6[("D6: umpan_balik")]
    D7[("D7: admin_pahamin")]
    ST[("Storage: dokumen-pdf")]

    M -->|"Email, password"| P1
    P1 <-->|"JWT & sesi"| AUTH
    P1 -->|"Trigger profil & update diperbarui_pada"| D1

    M -->|"Judul, urgensi, kepentingan, aksi drag/edit/hapus"| P2
    P2 <-->|"CRUD terfilter RLS"| D2
    P2 -->|"Tampilan 4 kuadran"| M

    M -->|"Unggah PDF & klik ringkas"| P3
    P3 -->|"Simpan biner PDF"| ST
    P3 -->|"Ekstraksi & chunk"| OLLAMA
    P3 <-->|"Status PENDING/PROCESSING/READY/FAILED & ringkasan"| D3
    P3 -->|"Simpan chunk & vector(768)"| D4

    M -->|"Pertanyaan materi"| P4
    P4 <-->|"Embed query & generasi jawaban"| OLLAMA
    P4 -->|"cari_potongan top-5"| D4
    P4 <-->|"Simpan user/assistant & sitasi"| D5
    D5 -->|"Trigger streak_setelah_chat"| D1
    P4 -->|"Jawaban bersitasi / insufficient_context"| M

    M -->|"Biodata, tema/teks, bug/feedback"| P5
    P5 <-->|"Update preferensi & baca statistik"| D1
    P5 <-->|"Insert/Select laporan"| D6

    ADM -->|"Login admin, filter, status laporan, form pengguna"| P6
    P6 <-->|"Cek akses_admin() & ringkasan/pengguna/umpan balik"| D7
    P6 <-->|"Ubah status baru/diproses/selesai"| D6
    P6 <-->|"Create/Delete user"| EDGE
    P6 <-->|"Ambil GET /llm/limits"| OLLAMA
```

### 1.3 Pemetaan Proses DFD ke Modul Kode & Kamus Data (*Data Dictionary* — Week #3)

Mengacu pada materi *Implementation of Procedural Design* (aturan pemetaan **DFD → kode**: proses menjadi fungsi/layanan, aliran data menjadi skema DTO/Validasi, data store menjadi tabel PostgreSQL, dan pemeriksaan **Data Dictionary**):

| Proses DFD | Deskripsi Singkat | Fungsi / Modul Kode Aktual | Kamus Data Aliran Utama (*Input → Output*) | Data Store |
|---|---|---|---|---|
| **1.0 Autentikasi & Sesi** | Daftar, masuk, lupa/reset sandi, OAuth PKCE, & penjagaan rute | `registerUser()`, `loginWithEmail()`, `requestForgotPassword()`, `resetPasswordWithToken()`, `GET /auth/callback`, `web/proxy.ts` | `loginSchema` (`email`, `password` min 8, `rememberMe`) & PKCE `?code=` → HTTP-only Session Cookie + `profil_pengguna.diperbarui_pada` | `auth.users`, `D1: profil_pengguna` |
| **2.0 Kelola Matriks Tugas** | CRUD tugas 4 kuadran, pemilahan teks natural, & kalender tenggat | `useMatrixStore`, `moveTaskInList()`, `classifyTaskText()`, `parseTasksHandler()`, `confirmTasksHandler()` | `MatrixTaskItem` (`id`, `user_id`, `judul` ≤ 150, `mendesak`, `penting`, `tenggat?`, `selesai`, `posisi`) + `DraftTask` | `D2: tugas` |
| **3.0 Proses PDF & Ringkasan** | Validasi server, ekstraksi ≤ 20 hal, embedding 768d, & ringkasan | `DocumentProcessingService`, `validate_and_extract_pages()`, `split_pages_into_chunks()`, `SummaryService.get_summary()` | Biner PDF (`<= 5 MB`, `%PDF-`) → `ChunkPayload` (500 token, overlap 50, `vector(768)`) → `SummaryResult` (`ringkasan`, `poin_kunci`, `cached`) | `dokumen-pdf`, `D3: dokumen`, `D4: potongan_dokumen` |
| **4.0 Tanya Jawab RAG** | Pencarian vektor/keyword & generasi jawaban bersitasi + gaya bahasa | `RagChatService.answer_question()`, `retrieve_context_chunks()`, `forwardAiRequest()`, `cari_potongan()` | `ChatRequest` (`document_id` UUID, `question` 1..1000, `style`: `santai`/`analogi`/`step-by-step`) → `ChatResponse` (`status`, `answer`, `sources[]`) | `D4: potongan_dokumen`, `D5: pesan_chat`, `D1` |
| **5.0 Profil, Setelan & Bantuan** | Biodata akademik, preferensi UI, statistik streak, FAQ, & bug/feedback | `persistProfileChanges()`, `chat-settings-view.tsx`, `settings-view.tsx`, `help-view.tsx` | `profileSchema` (`nama_lengkap`, `bio` ≤ 120, akademik), `preferencesSchema` (`theme`, `textSize`, `language`), `feedbackSchema` (`tipe`, `isi` 5..2000) | `D1: profil_pengguna`, `D6: umpan_balik` |
| **6.0 Panel Admin Operasional** | Login terpisah admin, statistik agregat, batas LLM, kelola akun & moderasi laporan | `loginAdmin()`, `logoutAdmin()`, `updateFeedbackStatus()`, `createUser()`, `deleteUser()`, `AdminContent`, `LlmLimits`, `GET /llm/limits` | `adminLoginSchema`, `adminFilterSchema`, `adminStatusSchema` (`baru`/`diproses`/`selesai`), `adminUserSchema`, & `llmLimitsSchema` (`provider`, `model`, `context_tokens`) | `D7: admin_pahamin`, `D6: umpan_balik`, Edge Function `admin-pengguna` |

---

## 2. Process Specification (PSPEC) & Decision Table

### 2.1 Decision Table `BR-01` — Penentuan Kuadran Eisenhower

Diimplementasikan di [`resolveQuadrantFromFlags` & `getTaskQuadrant`](../../web/lib/schemas/matrix.ts) serta [`QUADRANT_CONFIG`](../../web/components/matrix/quadrant-config.ts).

| Kondisi / Aksi | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| **Kondisi 1:** `mendesak == true` | Ya | Tidak | Ya | Tidak |
| **Kondisi 2:** `penting == true` | Ya | Ya | Tidak | Tidak |
| **Aksi:** Kuadran `DO` (*Urgent & Important*) | **X** | — | — | — |
| **Aksi:** Kuadran `DECIDE` (*Important, Not Urgent*) | — | **X** | — | — |
| **Aksi:** Kuadran `DELEGATE` (*Urgent, Not Important*) | — | — | **X** | — |
| **Aksi:** Kuadran `DELETE` (*Neither*) | — | — | — | **X** |

### 2.2 PSPEC 3.0 — `validate_and_extract_pages(pdf_bytes)` ([pdf_service.py](../../api/services/pdf_service.py))

- **Pre-condition:** `pdf_bytes` bertipe `bytes` yang diunduh dari bucket privat `dokumen-pdf`.
- **Post-condition:** Mengembalikan `(extracted_pages, processed_page_count)` dengan `1 <= processed_page_count <= 20` dan total karakter terekstrak `>= 100`, atau membangkitkan `AppError` terstruktur.
- **Structured English:**
  1. `IF` panjang `pdf_bytes > 5.242.880` byte `THEN RAISE AppError(413, "FILE_TOO_LARGE")`.
  2. `IF NOT` `pdf_bytes` diawali magic header `%PDF-` `THEN RAISE AppError(400, "INVALID_PDF")`.
  3. Buka stream PDF dengan PyMuPDF (`fitz`); `IF` gagal buka `THEN RAISE AppError(400, "INVALID_PDF")`.
  4. `IF` dokumen terenkripsi (`is_encrypted`) `THEN RAISE AppError(400, "ENCRYPTED")`.
  5. `IF` `page_count == 0` `THEN RAISE AppError(400, "EMPTY")`.
  6. Tetapkan `limit_pages = min(page_count, 20)`.
  7. `FOR` tiap halaman `0 .. limit_pages - 1`: ekstrak teks; bila non-kosong simpan ke `extracted` dan akumulasi `total_chars`.
  8. `IF` `total_chars < 100` `THEN RAISE AppError(400, "NO_TEXT")`.
  9. `RETURN (extracted, limit_pages)`.

### 2.3 PSPEC 4.0 — `RagChatService.answer_question(document_id, question)` ([rag_service.py](../../api/services/rag_service.py))

- **Pre-condition:** Pengguna terautentikasi (JWT valid), `question` berpanjang `1..1000` karakter non-spasi, dan `document_id` valid.
- **Post-condition:** Mengembalikan `ChatResponse` (`status="success"` bersitasi `Sumber` atau `status="insufficient_context"` dengan pesan baku) dan menyimpan 2 baris (`user`, `assistant`) ke `pesan_chat`.
- **Structured English:**
  1. Ambil dokumen via `get_owned_document(document_id)`; `IF` tidak ada / bukan milik user `THEN RAISE AppError(404, "NOT_FOUND")`.
  2. `IF` `status_proses != "READY"` `THEN RAISE AppError(409, "DOCUMENT_NOT_READY")`.
  3. Hitung vektor query `768d` lewat `AiClient.embed([question], is_query=True)` (`OllamaClient` default / `GeminiClient` opsional).
  4. Panggil RPC `cari_potongan` (`limit = 5`); saring potongan dengan `similarity >= 0.65` (`SIMILARITY_THRESHOLD`).
  5. `IF` hasil relevan kosong `THEN` simpan pesan + jawaban baku `"Informasi tersebut tidak ditemukan dalam materi."` ke `pesan_chat` dan `RETURN status="insufficient_context"`.
  6. Bungkus potongan relevan dalam delimiter `<konteks>...</konteks>` (pertahanan *prompt injection*), lalu panggil `AiClient.generate(...)`.
  7. `IF` keluaran model mengandung kalimat penolakan baku `THEN` simpan sebagai `insufficient_context` tanpa sitasi; `ELSE` simpan jawaban bersama daftar `SourceItem(potongan_id, halaman)` dan `RETURN status="success"`.

### 2.4 PSPEC 2.0 — `moveTaskInList(tasks, taskId, targetQuadrant, targetIndex)` ([matrix.ts](../../web/lib/schemas/matrix.ts))

- **Pre-condition:** `tasks` array `MatrixTaskItem`, `targetQuadrant` anggota `{"DO", "DECIDE", "DELEGATE", "DELETE"}`.
- **Post-condition:** Mengembalikan tugas yang dipindah dengan atribut `(mendesak, penting)` selaras `BR-01` dan indeks `posisi >= 0` terurut ulang pada kuadran tujuan, atau `null` bila `taskId` tidak ditemukan.

### 2.5 PSPEC 2.1 — `parseTasksFromText` & `DeadlineCalendar` ([parse-tasks.ts](../../web/lib/tasks/parse-tasks.ts), [classify-task.ts](../../web/lib/utils/classify-task.ts))

- **Pre-condition:** Masukan teks natural non-kosong (`1..1000` karakter) dari mode composer `Tugas` atau kolom *Susun* `/matrix`, maupun pilihan tanggal opsional (`YYYY-MM-DD`) pada `DeadlineCalendar`.
- **Post-condition:** Mengembalikan daftar draf tugas terklasifikasi ke kuadran awal (`DO`..`DELETE`) beserta tenggat opsional (dengan pengecualian angka non-tanggal seperti *bab*, *jam*, *halaman*, *sesi*) untuk ditinjau sebelum disimpan melalui `/api/tasks/confirm` atau langsung via `ManualTaskForm`.

---

## 3. Webpage Navigation Map Aktual (`web/app/`)

```mermaid
flowchart TD
    ROOT["/ (Landing Page / Entry)"]
    LOGIN["/login (Masuk)"]
    REG["/register (Daftar Akun)"]
    FORGOT["/forgot-password (Lupa Password)"]
    RESET["/reset-password (Atur Ulang Password)"]
    RP["/ruang-paham (Ruang Paham AI & Composer Tugas)"]
    MTX["/matrix (Matriks Eisenhower + Draft Review)"]
    PROF["/profile (Profil Pengguna)"]
    CHATSET["/pengaturan/chat (Gaya Penjelasan AI)"]
    SET["/settings (Setelan Tema, Teks, Bahasa, Notif)"]
    BANT["/bantuan (FAQ, Laporkan Bug, Feedback)"]
    ADMIN["/admin (Panel Admin Operasional)"]
    PRX{{"web/proxy.ts (Cek Sesi SSR)"}}

    ROOT -->|"Belum Login"| LOGIN
    ROOT -->|"Sudah Login"| RP
    ROOT -.->|"Klik ikon logo 5x cepat (<1,2d)"| ADMIN
    LOGIN <-->|"Daftar / Masuk"| REG
    LOGIN -->|"Lupa password?"| FORGOT
    FORGOT -.->|"Email Recovery Link"| RESET
    RESET -->|"Sukses Ubah"| LOGIN
    LOGIN -->|"Sukses + nextPath aman"| RP

    PRX -.->|"Tanpa Sesi -> Redirect 307 + ?next="| LOGIN
    RP <-->|"Sidebar Navigasi / Konfirmasi Draft"| MTX
    RP <-->|"Header Dropdown / Sidebar"| PROF
    RP <-->|"Sidebar Konfigurasi / ActiveDocBar"| CHATSET
    RP <-->|"Sidebar Setelan & bantuan"| SET
    MTX <-->|"Sidebar"| PROF
    MTX <-->|"Sidebar"| SET
    PROF <-->|"Header Dropdown"| SET
    SET <-->|"Tautan Gaya Penjelasan AI"| CHATSET
    SET <-->|"Tab / Tautan Pusat Bantuan"| BANT
```

| Rute Aktual | Jenis & Proteksi (`web/proxy.ts`) | Alias Redirect | Komponen Utama |
|---|---|---|---|
| `/` | Server entry (Landing Page publik; redirect ke `/ruang-paham` bila sudah login) | — | [page.tsx](../../web/app/page.tsx) |
| `/login` | Publik (redirect ke `/ruang-paham` bila sudah login) | `/masuk` → `/login` | [login-form.tsx](../../web/components/auth/login-form.tsx) |
| `/register` | Publik (redirect ke `/ruang-paham` bila sudah login) | `/daftar` → `/register` | [register-form.tsx](../../web/components/auth/register-form.tsx) |
| `/forgot-password` & `/reset-password` | Publik / Recovery token (`?code=` / `?token_hash=` / sesi recovery) | — | [forgot-password-form.tsx](../../web/components/auth/forgot-password-form.tsx), [reset-password-form.tsx](../../web/components/auth/reset-password-form.tsx) |
| `/auth/callback` | Publik (PKCE `exchangeCodeForSession` OAuth Google, GitHub, Discord) | — | [route.ts](../../web/app/auth/callback/route.ts) |
| `/ruang-paham` | Dilindungi JWT SSR | — | [ruang-paham-view.tsx](../../web/components/ruang-paham/ruang-paham-view.tsx) |
| `/matrix` | Dilindungi JWT SSR | `/tugas` | [matrix-view.tsx](../../web/components/matrix/matrix-view.tsx) |
| `/pengaturan/chat` | Dilindungi JWT SSR | — | [chat-settings-view.tsx](../../web/components/pengaturan/chat-settings-view.tsx) |
| `/profile` | Dilindungi JWT SSR | `/profil` | [profile-view.tsx](../../web/components/profile/profile-view.tsx) |
| `/settings` | Dilindungi JWT SSR | `/pengaturan` → `/settings` | [settings-view.tsx](../../web/components/settings/settings-view.tsx) |
| `/bantuan` | Dilindungi JWT SSR | — | [help-view.tsx](../../web/components/settings/help-view.tsx) |
| `/admin` | Panel Admin (Cookie `pahamin-admin` + `akses_admin()` / demo lokal) | `?menu=ringkasan\|pengguna\|umpan-balik` | [page.tsx](../../web/app/admin/page.tsx), [AdminContent.tsx](../../web/components/admin/AdminContent.tsx), [LlmLimits.tsx](../../web/components/admin/LlmLimits.tsx) |
| `/api/ai/*` | Server Route Handlers (CSRF + JWT Bearer) | — | `process`, `summary/[document_id]`, `chat` |
| `/api/tasks/*` | Server Route Handlers (CSRF + `getUser()` + fallback lokal) | — | `parse`, `confirm` |

### 3.1 Pemetaan Kontrol Antarmuka & Media Input/Output (Week #4)

Mengacu pada materi *User Interface Implementation* (klasifikasi media input, media output informasi, dan komponen kontrol GUI web):

| Halaman / Modul | Kontrol GUI & Media Input | Media Output Informasi | Kontrol Ramah Aksesibilitas |
|---|---|---|---|
| **Autentikasi (`/login`, `/register`, `/forgot-password`)** | *Text box* email, input kata sandi + toggle tampilkan sandi, *checkbox* `Ingat saya`, tombol submit (`Masuk`/`Daftar`), tombol OAuth PKCE (`Google`, `GitHub`, `Discord`), tautan `Lupa password?`. | Indikator kekuatan kata sandi (*checklist* syarat muncul setelah mengetik sandi), pesan validasi inline per field, pesan error netral. | Label `aria-*`, kontras teks `#111827` pada mode autofill, operasi `Tab`/`Enter` penuh. |
| **Ruang Paham (`/ruang-paham`)** | *File upload / drag-and-drop dropzone* PDF, tombol switch mode **`Chat \| Tugas`**, tombol `Notebook baru` (selalu membuka sesi baru), input teks/suara (*Web Speech microphone* eksperimental), tombol `Ringkas Materi` & `Buat Ulang Ringkasan`, *quick prompt* siap klik. | Banner status proses (`PENDING`/`PROCESSING`/`READY`/`FAILED`), kartu ringkasan *auto-collapse*, balon chat Markdown + sitasi tooltip `Halaman X`, lencana `Di luar cakupan materi`. | Shortcut keyboard komposer, indikator non-warna (ikon + teks status), panel drawer mobile `< 768px` (`Escape` + `useMobileDrawerFocus`), tombol `Buka sidebar`. |
| **Matriks Eisenhower (`/matrix`)** | Input teks pencarian, tab filter (`Semua`/`Aktif`/`Selesai`), composer bahasa natural, modal `Tambah Tugas Manual`, **jendela kalender klik** (`DeadlineCalendar` dengan pintasan `Hari ini`/`Besok`/`+7 Hari`), pegangan *drag-and-drop*, *checkbox* selesai. | Papan 4 kuadran (`Do`, `Decide`, `Delegate`, `Delete`) ber-*scroll internal*, penghitung `X/Y selesai`, lencana tanggal tenggat, toast konfirmasi & rollback error. | Pemilih kuadran (*dropdown picker*) non-drag di edit dialog untuk keyboard dan layar `360px`, `line-through` non-warna. |
| **Profil, Gaya Chat, Setelan, Notifikasi & Bantuan** | Input teks & info akademik, *radio cards* gaya AI (`Santai`/`Analogi`/`Step-by-step`), tombol tema/ukuran teks/bahasa, *toggle switch* notifikasi, tombol lonceng + `Tandai semua dibaca` (`useNotificationStore`), akordion FAQ, & form laporan bug/feedback. | Kartu metrik statistik (`File diunggah`, `Tugas dikerjakan`, `streak belajar`), lencana merah lonceng tersinkron persisten lintas rute, riwayat kiriman `umpan_balik`. | Penutupan dialog/drawer via `Esc`, focus ring `focus-visible:ring-2`, 0 overflow horizontal di `360px`. |
| **Panel Admin (`/admin`)** | Form login admin, tab menu (`Ringkasan`, `Pengguna`, `Umpan Balik`), pencarian & filter jenis/tanggal, dialog tambah/hapus pengguna, pemilih status laporan (`Baru`, `Diproses`, `Selesai`). | Kartu metrik agregat sistem, kartu batas model LLM aktif (`provider`, `model`, `context_tokens`, kuota/menit dari `GET /llm/limits`), tabel paginasi pengguna & laporan. | Navigasi tab & paginasi standar HTML `<nav aria-label="Halaman">`, alert `role="alert"`, dialog konfirmasi hapus aman. |
