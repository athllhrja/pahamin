# Pemodelan Prosedural (DFD, PSPEC, Decision Table) dan Peta Navigasi Web — PahaMIn

Dokumen ini melengkapi **[DPPL PahaMIn](../design/DPPL.md)** dan **[SKPL PahaMIn](../requirements/SKPL.md)** untuk pemodelan desain prosedural (*DFD, PSPEC, Decision Table*) serta peta navigasi situs (`v1.3.0` dan *Working Tree* `P2`). *(Tabel keputusan `DT-01..06` selengkapnya berada pada [`business-rules.md`](../requirements/business-rules.md).)*

---

## 1. Data Flow Diagram (DFD)

### 1.1 DFD Level 0 (Diagram Konteks)

```mermaid
flowchart LR
    M["Mahasiswa (Pengguna)"]
    ADM["Administrator Operasional"]
    AUTH["Supabase Auth (Sesi, JWT, PKCE)"]
    DB["PostgreSQL + pgvector + Storage (13 Tabel, RLS)"]
    EDGE["Edge Functions (admin-pengguna, hapus-akun-mandiri)"]
    AI["AiClient Protocol (Ollama Lokal / Gemini Cloud)"]

    S(("0.0 Sistem PahaMIn v2.0 (Next.js + FastAPI)"))

    M -->|"Kredensial, Tugas, Akademik, PDF, Pertanyaan, Preferensi, Feedback, Hapus Akun"| S
    S -->|"Matriks, Kalender, Produktivitas, Ringkasan, Jawaban RAG + Sitasi, Draf Ekstraksi AI, Notifikasi"| M
    ADM -->|"Login Admin, Filter, Status Umpan Balik, Kelola Akun"| S
    S -->|"Ringkasan Agregat, Batas LLM (/llm/limits), Data Akun & Laporan"| ADM
    S <-->|"SignUp / SignIn / Recovery / Verifikasi JWT"| AUTH
    S <-->|"CRUD 13 Tabel (RLS + Optimistic Lock + RPC) + Vektor + Objek PDF"| DB
    S <-->|"Create/Delete Akun Admin & Self-Delete Terkontrol"| EDGE
    S <-->|"Embedding 768d & Generasi JSON/Teks"| AI
```

### 1.2 DFD Level 1 (Dekomposisi Proses Utama `1.0` s.d. `8.0`)

```mermaid
flowchart TD
    M["Mahasiswa"]
    ADM["Administrator"]
    AUTH["Supabase Auth"]
    AI["AiClient (Ollama / Gemini)"]
    EDGE["Edge Functions"]

    P1(("1.0 Autentikasi & Kedaulatan Akun"))
    P2(("2.0 Kelola Matriks Tugas & Konkurensi"))
    P3(("3.0 Proses PDF, Arsip, Versi & Ringkasan"))
    P4(("4.0 Tanya Jawab RAG & Ekstraksi AI"))
    P5(("5.0 Profil, Setelan, Notifikasi & Bantuan"))
    P6(("6.0 Panel Admin Operasional"))
    P7(("7.0 Perencanaan Akademik & Kalender"))
    P8(("8.0 Produktivitas & Evaluasi Pengingat"))

    D1[("D1: profil_pengguna")]
    D2[("D2: tugas & tugas_dokumen")]
    D3[("D3: dokumen")]
    D4[("D4: potongan_dokumen")]
    D5[("D5: pesan_chat")]
    D6[("D6: umpan_balik")]
    D7[("D7: admin_pahamin")]
    D8[("D8: periode_semester, mata_kuliah, agenda_akademik")]
    D9[("D9: notifikasi_pengguna & riwayat_aktivitas")]
    ST[("Storage: dokumen-pdf")]

    M -->|"Email, sandi (BR-19), hapus akun"| P1
    P1 <-->|"JWT, PKCE, sesi"| AUTH
    P1 <-->|"Profil & ekspor/log"| D1 & D9
    P1 -->|"Self-delete bersih bucket"| EDGE

    M -->|"Tugas, drag, status, tenggat, prasyarat, expectedUpdatedAt"| P2
    P2 <-->|"CRUD RLS + Optimistic Lock (BR-21) + anti-siklus"| D2
    P2 -->|"Tampilan 4 kuadran"| M

    M -->|"Unggah PDF, arsip, ganti versi, ringkas"| P3
    P3 <-->|"Simpan/hapus biner"| ST
    P3 <-->|"Validasi PyMuPDF & embedding"| AI
    P3 <-->|"Status, kategori, embed_provider, ringkasan"| D3
    P3 -->|"Simpan chunk & vector(768)"| D4

    M -->|"Pertanyaan materi / ekstrak jadwal PDF / rekomendasi"| P4
    P4 <-->|"Cek provider (BR-16), embed, generasi JSON/teks"| AI
    P4 -->|"cari_potongan top-5"| D4
    P4 <-->|"Simpan user/assistant + versi + sitasi"| D5
    D5 -->|"Trigger streak_setelah_chat"| D1
    P4 -->|"Jawaban bersitasi / draf HITL tugas"| M

    M -->|"Semester, mata kuliah, agenda ujian"| P7
    P7 <-->|"CRUD RLS & deteksi bentrok"| D8
    P7 -->|"Filter Matriks/PDF & Kalender Terpadu"| D2 & D3

    P2 & D2 & D3 & D5 & D8 --> P8
    P8 -->|"Metrik tepat waktu, beban & notifikasi idempoten"| D9
    P8 -->|"Dasbor produktivitas & lonceng pengingat"| M

    M -->|"Biodata, tema/teks/bahasa/gaya AI, bug/feedback"| P5
    P5 <-->|"Update preferensi & baca statistik"| D1 & D9
    P5 <-->|"Insert/Select laporan"| D6

    ADM -->|"Login admin, filter, status laporan, form pengguna"| P6
    P6 <-->|"Cek akses_admin() & agregat"| D7
    P6 <-->|"Ubah status laporan"| D6
    P6 <-->|"Create/Delete user"| EDGE
    P6 <-->|"Ambil GET /llm/limits"| AI
```

### 1.3 Pemetaan Proses DFD ke Modul dan Aliran Data (*Kamus Data*)

| Proses DFD | Deskripsi Singkat | Modul / Fungsi Utama | Kamus Data Aliran Utama (*Input → Keluaran*) | Penyimpanan Data |
|---|---|---|---|---|
| **1.0 Autentikasi dan Kedaulatan Akun** | Daftar/masuk (`BR-19`), PKCE OAuth, lupa/atur ulang sandi, ekspor JSON/CSV, dan hapus akun mandiri (`DD-12`). | `authApi.ts`, `web/proxy.ts`, `hapus-akun-mandiri`, `exportAccountData()` | `registerSchema` (`8..72` + kompleksitas) → *Session Cookie* / Ekspor JSON / Pembersihan *Bucket* dan Basis Data | `auth.users`, `D1`, `D9`, `ST` |
| **2.0 Kelola Matriks Tugas dan Konkurensi** | CRUD 4 kuadran, status progres, terlambat, prasyarat asiklik, penguncian optimistis (*optimistic locking*, `BR-21`), dan tautan dokumen. | `useMatrixStore`, `moveTaskInList()`, `parseTasksFromText()`, `confirmTasks()` | `UpdateTaskDetailsPayload` + `expectedUpdatedAt` → `MatrixTaskItem` atau `409 TASK_CONFLICT` | `D2` |
| **3.0 Proses PDF, Arsip, Versi, dan Ringkasan** | Validasi server, penjaga *state* konkurensi, kuota non-arsip `10`, versi PDF, `embed_provider`, dan ringkasan berbatas laju. | `DocumentProcessingService`, `SummaryService`, `require_summary_user` | Biner PDF (`<= 5 MB`) → `ChunkData` (`768d`) + `embed_provider` → `SummaryResponse` | `ST`, `D3`, `D4` |
| **4.0 Tanya Jawab RAG dan Ekstraksi AI** | Cek kompatibilitas penyedia, temu kembali + verifikasi sitasi (`BR-15`), ekstraksi jadwal PDF, dan rekomendasi belajar HITL. | `RagChatService`, `TaskExtractionService`, `recommend_tasks_with_ai()`, `rag_retrieval.py` | `ChatRequest` (`1..1000` char, `style`) / `ExtractTasksRequest` → `ChatResponse` / `DraftTaskItem[]` | `D3`, `D4`, `D5`, `D1` |
| **5.0 Profil, Setelan, Notifikasi, dan Bantuan** | Biodata akademik, preferensi sinkron basis data, persetujuan mode *cloud*, FAQ, dan laporan `umpan_balik`. | `persistProfileChanges()`, `SettingsView`, `HelpView`, `HeaderNotifications` | `profileSchema`, `preferencesSchema`, `feedbackSchema` → `profil_pengguna`, `umpan_balik` | `D1`, `D6`, `D9` |
| **6.0 Panel Admin Operasional** | Masuk admin terpisah, metrik agregat, batas LLM, kelola akun, dan moderasi laporan (`BR-10`). | `loginAdmin()`, `logoutAdmin()`, `AdminContent`, `LlmLimits`, `admin-pengguna` | `adminFilterSchema`, `adminStatusSchema`, `adminUserSchema` → `AdminSummary`, `LlmLimits` | `D7`, `D6`, `EDGE` |
| **7.0 Perencanaan Akademik dan Kalender** | CRUD semester, mata kuliah, agenda kuliah/ujian, dan deteksi kepadatan beban menjelang ujian. | `useAcademicStore`, `useCalendarStore`, `/kalender`, `/mata-kuliah` | `semesterSchema`, `courseSchema`, `agendaSchema` → Kalender Terpadu + penanda bentrok | `D8`, `D2`, `D3` |
| **8.0 Produktivitas dan Evaluasi Pengingat** | Agregasi tepat waktu vs terlambat, analisis beban minggu berjalan, dan pemicu notifikasi idempoten. | `stats.ts`, `computeWeeklyWorkload()`, dan `useNotificationStore` | `tugas`, `pesan_chat`, `preferensi` → Rekap Produktivitas + `notifikasi_pengguna` | `D1`, `D2`, `D5`, `D8`, `D9` |

---

## 2. Spesifikasi Proses (PSPEC) dan Tabel Keputusan (*Decision Table*)

### 2.1 Ringkasan Tabel Keputusan (`DT-01` s.d. `DT-06`)

Definisi formal keenam tabel keputusan berada pada **[`business-rules.md` Bagian 4 (`DT-01` s.d. `DT-06`)](../requirements/business-rules.md#4-decision-tables-dt-01-sd-dt-06)** (terintegrasi melalui [`SKPL.md`](../requirements/SKPL.md)):
- **`DT-01`:** Penentuan Kuadran Eisenhower dan Rekomendasi Eskalasi Keterlambatan (`BR-01`, `BR-07`).
- **`DT-02`:** Klasifikasi Kegagalan Dokumen (`FAILED` Permanen vs Sementara), Retensi Storage, dan Kelayakan Pengulangan (*Retry*) (`BR-13`).
- **`DT-03`:** Pemilihan Jalur Temu Kembali RAG (Ikhtisar, Vektor `>= 0,65`, Cadangan Kata Kunci) dan Penolakan `EMBED_MISMATCH` (`BR-04`, `BR-15`, `BR-16`).
- **`DT-04`:** Evaluasi Pemicuan Pengingat Tugas dan *Streak* Idempoten (`BR-12`).
- **`DT-05`:** Pengendalian Hapus Akun Mandiri Mahasiswa vs Administrator (`BR-10`, `BR-11`).
- **`DT-06`:** Validasi Tanggal Tenggat, Periode Semester, dan Deteksi Kepadatan Ujian (`BR-05`, `BR-18`).

### 2.2 PSPEC Inti (`v1.2.0` dan `v2.0`)

1. **PSPEC 2.0 — `updateTaskWithOptimisticLock(taskId, payload, expectedUpdatedAt)` (`BR-21`):**
   - **Prasyarat:** Pengguna terautentikasi pemilik tugas; `payload.judul` valid `1..150` non-spasi; jika `prasyarat_tugas_id` diisi, bukan `taskId`.
   - **Bahasa Terstruktur (*Structured English*):**
     1. Simpan cuplikan *state* tugas sebelum mutasi dan terapkan *Optimistic UI* di `useMatrixStore`.
     2. Kirim kueri `UPDATE public.tugas SET ... WHERE tugas_id = taskId AND diperbarui_pada = expectedUpdatedAt RETURNING *`.
     3. `IF` galat basis data `CYCLIC_DEPENDENCY` (`BR-08`) `THEN` *rollback* *state*, tampilkan *toast* penolakan siklus.
     4. `IF` 0 baris kembali `THEN` cek `SELECT * FROM public.tugas WHERE tugas_id = taskId`.
     5. `IF` tugas ada dengan `diperbarui_pada != expectedUpdatedAt` `THEN` *rollback* ke data server terbaru, perbarui *store* dengan baris server, tampilkan peringatan *"Tugas diperbarui oleh sesi lain"*.
     6. `ELSE` pertahankan perubahan dan perbarui `diperbarui_pada` lokal dari hasil `RETURNING`.
2. **PSPEC 3.0 — `validate_and_extract_pages(pdf_bytes)` dan Kunci Konkurensi (`BR-13`):**
   - *Sama seperti baseline `v1.4` (`<= 5 MB`, `%PDF-`, PyMuPDF, tidak terenkripsi, `>= 1` hal, maks `20` hal, `>= 100` char)*, ditambah **Langkah 0**: lakukan pembaruan atomik `status_proses = 'PROCESSING'` hanya `WHERE status_proses IN ('PENDING', 'FAILED')` dan `kode_error NOT IN ('INVALID_PDF', 'ENCRYPTED', 'EMPTY', 'NO_TEXT', 'FILE_TOO_LARGE')`; jika 0 baris berubah, bangkitkan `AppError(409, "DOCUMENT_ALREADY_PROCESSING" | "FILE_REUPLOAD_REQUIRED")`.
3. **PSPEC 4.0 — `RagChatService.answer_question()` dengan Penjaga Penyedia dan Sitasi (`BR-15`, `BR-16`):**
   - Sebelum `embed([question])`, periksa `doc["embed_provider"] == config.AI_PROVIDER` dan `doc["embed_model"] == active_embed_model`; bila tidak cocok bangkitkan `AppError(409, "EMBED_PROVIDER_MISMATCH")`.
   - Pada akhir generasi jawaban, bangun `sources[]` ketat dari `(potongan_id, halaman)` milik potongan terambil yang lolos; hapus/abaikan nomor halaman liar yang tidak ada dalam himpunan `halaman` potongan konteks.
4. **PSPEC 4.1 — `ExtractionService.extract_tasks(document_id)` (`FR-AI-01`, `BR-15`):**
   - **Prasyarat:** Dokumen `READY`, batas laju `5/menit` lolos.
   - **Pascakondisi:** Mengembalikan `DraftTaskItem[]` (judul, usulan kuadran, tanggal tenggat ISO opsional, jenis agenda, halaman sumber) **tanpa** menulis ke `tugas` atau `agenda_akademik`.
5. **PSPEC 8.0 — `evaluateDailyReminders(userId, todayJakarta)` (`BR-12`):**
   - Baca preferensi `taskReminder`, `streakNotification`, dan `ambangPengingatHari`.
   - `IF` aktif: kumpulkan tugas `status_tugas IN ('TODO', 'IN_PROGRESS')` dengan `tenggat <= today + ambang`; lakukan `INSERT INTO notifikasi_pengguna (...) ON CONFLICT (user_id, jenis, target_id, tanggal_pemicu) DO NOTHING`.

---

## 3. Peta Navigasi Web (`v1.2.0` dan Rancangan Rute `v2.0`)

```mermaid
flowchart TD
    ROOT["/ (Landing Page)"]
    LOGIN["/login | /register | /forgot-password | /reset-password"]
    RP["/ruang-paham (Ruang Paham AI, Ekstraksi PDF, Composer Tugas)"]
    MTX["/matrix (Matriks Eisenhower + Filter Matkul/Status + Arsip)"]
    KAL["/kalender (Kalender Akademik Terpadu & Bentrok Ujian — P2)"]
    MK["/mata-kuliah (Kelola Semester & Mata Kuliah — P1)"]
    PROD["/produktivitas (Rekap Ketepatan Waktu & Beban — P1+P2)"]
    RIW["/riwayat-aktivitas (Riwayat Aktivitas & Ekspor JSON/CSV — P2)"]
    PROF["/profile (Profil, Statistik, Tautan Ekspor & Hapus Akun Mandiri)"]
    CHATSET["/pengaturan/chat (Gaya Penjelasan AI — Sinkron Profil)"]
    SET["/settings (Tema, Teks, Bahasa ID/EN, Konfigurasi Pengingat, Privasi Cloud)"]
    BANT["/bantuan (FAQ Mode AI, Laporkan Bug, Feedback)"]
    ADMIN["/admin (Panel Admin Operasional)"]

    ROOT --> LOGIN & RP
    ROOT -.->|"Logo 5x"| ADMIN
    LOGIN --> RP
    RP <--> MTX & KAL & MK & PROD & RIW & PROF & CHATSET & SET
    MTX <--> KAL & MK & PROD & RIW & PROF & SET
    PROF --> RIW
    SET <--> CHATSET & BANT
```

> **Catatan Visual Rute Baru (`P1` dan `P2`):** Rute tambahan (`/kalender`, `/mata-kuliah`, `/produktivitas`, `/riwayat-aktivitas`) telah menggunakan `WorkspaceShell`, token warna `#2563EB` / `#F3F4F6` / `#FFFFFF`, serta penanda non-warna sesuai acuan `UI_DESIGN_REFERENCE.md`.
