# Laporan QA Sprint 2 — Integrasi RAG End-to-End & Pengujian (`v0.3.0`)

**Periode / Commit Basis:** 10 – 20 Desember 2026 (`ff8d59a`, `09f49e6`, `b30882f`, dan pembaruan `v0.3.0`).  
**Target Utama Pengujian:** Alur **Gambar 6.1b (Unggah dan Proses PDF)** → **Gambar 6.2b (Tanya Materi Berbasis RAG)** pada `DPPL v1.3`, meliputi frontend Next.js (`/ruang-paham`), gateway `/api/ai/*`, backend FastAPI (`127.0.0.1:8000`), Supabase Cloud (Auth, PostgreSQL + `pgvector`, Storage `dokumen-pdf`), dan Ollama lokal (`nomic-embed-text` & `qwen2.5:3b`).

---

## 1. Ringkasan Pemeriksaan Otomatis & Statis

| Pemeriksaan | Perintah | Hasil | Cakupan |
|---|---|---|---|
| **Unit Test Backend** | `api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v` | **PASS (`12/12` OK, `0.121s`)** | Validasi PDF (`>5MB`, non-`%PDF-`, corrupt, `<100` char), batas `20` halaman, chunking, `DocumentProcessingService` (`READY`/`FAILED` + cleanup), `RagChatService` (citasi + `insufficient_context` + `409`), `SummaryService` (cache/JSON), router dispatch, `RATE_LIMITED` (`429`), dan `STORAGE_BUCKET = "dokumen-pdf"`. |
| **Unit Test Frontend/Gateway** | `node --test web\tests\ruang-paham.test.mjs` | **PASS (`4/4` PASS)** | Validasi Zod (`chatRequestSchema`, `processDocumentSchema`, `summaryRequestSchema`), proteksi CSRF (`Origin` + `Content-Type`), parser `ringkasan`, serta mapping status/error code. |
| **TypeScript Strict Check** | `web\node_modules\.bin\tsc.cmd -p web\tsconfig.json --noEmit` | **PASS (`0` error)** | Seluruh tipe TypeScript pada `web/` valid. |
| **ESLint** | `npm --prefix web run lint` | **PASS (`0` error, `4` warning)** | 4 warning `@next/next/no-img-element` bawaan di `auth-shell-backdrop.tsx`, `login-form.tsx`, `app-sidebar.tsx`. |
| **Production Build** | `npm --prefix web run build` | **BELUM LULUS DI SANDBOX OFFLINE** | Sebelumnya gagal di sandbox offline karena `next/font/google` (`Geist`, `Geist_Mono`) memerlukan akses jaringan ke `fonts.googleapis.com`; perlu verifikasi ulang di lingkungan online pada Sprint 3. |

---

## 2. Pengujian Kontrak Keamanan & Validasi API Live

Pengujian dilakukan langsung terhadap `http://127.0.0.1:3000` (Next.js) dan `http://127.0.0.1:8000` (FastAPI + Ollama lokal + Supabase Cloud aktif):

| ID Uji | Kebutuhan | Request Uji | Status HTTP & Kode Aktual | Status |
|---|---|---|---|---|
| `QA-S2-API-01` | `NFR-NET-08` | `GET http://127.0.0.1:8000/health` | `200` `{"status": "ok", "ollama": "up"}` | **PASS** |
| `QA-S2-API-02` | `DPPL 5.8` (CSRF) | `POST /api/ai/chat` tanpa header `Origin` | `403` `FORBIDDEN` | **PASS** |
| `QA-S2-API-03` | `NFR-SEC-02` | `POST /api/ai/chat` dengan `Origin` valid namun tanpa cookie sesi | `401` `AUTH_INVALID` | **PASS** |
| `QA-S2-API-04` | `FR-CHAT-02`, `NFR-SEC-10` | `POST /chat` dengan pertanyaan spasi kosong `"   "` | `422` `VALIDATION_ERROR` | **PASS** |
| `QA-S2-API-05` | `DD-04`, `NFR-SEC-03` | `POST /chat` memakai `document_id` yang tidak ada / bukan milik (`00000000-0000-4000-8000-000000000000`) | `404` `NOT_FOUND` | **PASS** |

---

## 3. Pengujian End-to-End Live (Browser + Supabase + Ollama)

Skenario dijalankan pada `http://127.0.0.1:3000` dengan akun uji `e2e.tester.intercorp@pahamin.id` (`Andi Tester` / avatar `AT`) dan dokumen 3 halaman `Materi_Sistem_Terdistribusi_PahaMIn.pdf`:

| ID Uji | Alur / Skenario | Hasil Aktual Teramati | Bukti Screenshot / DB | Status |
|---|---|---|---|---|
| `QA-S2-E2E-01` | Unggah PDF 3 halaman → `dokumen` → Storage `dokumen-pdf` → `/api/ai/process` → polling 2 detik (`FR-DOC-01`, `06`, `08`) | Banner status berubah ke `"Siap untuk tanya jawab (3 halaman terindeks)"`; DB mencatat `dokumen.status_proses = 'READY'` dan `3` baris `potongan_dokumen`. | [screenshot_1_rag_chat_sitasi-aman.png](assets/screenshot_1_rag_chat_sitasi-aman.png) | **PASS** |
| `QA-S2-E2E-02` | Klik `Ringkas Materi` → `POST /api/ai/summary/[id]` (`FR-SUM-01`, `04`) | Kartu **Ringkasan Materi** (`Baru dibuat`) menampilkan paragraf ringkas + 3 poin kunci; setelah reload berubah menjadi `Tersimpan`. | [screenshot_1_rag_chat_sitasi-aman.png](assets/screenshot_1_rag_chat_sitasi-aman.png) | **PASS** |
| `QA-S2-E2E-03` | Tanya materi: *"Apa yang dimaksud dengan RPC dan fungsi stub dalam materi?"* (`FR-CHAT-01`, `03`, `07`) | Jawaban Bahasa Indonesia tampil dengan sitasi **`Sumber: Halaman 1 \| Halaman 2 \| Halaman 3`**. | [screenshot_1_rag_chat_sitasi-aman.png](assets/screenshot_1_rag_chat_sitasi-aman.png) | **PASS** |
| `QA-S2-E2E-04` | Tanya di luar materi: *"Siapa pemenang Piala Dunia FIFA tahun 2022?"* (`FR-CHAT-04`, `BR-04`) | Menampilkan badge **`Di luar cakupan materi`** dan jawaban baku **`Informasi tersebut tidak ditemukan dalam materi.`** tanpa `Sumber:`. | [screenshot_2_insufficient_context-aman.png](assets/screenshot_2_insufficient_context-aman.png) | **PASS** |
| `QA-S2-E2E-05` | Hard reload `/ruang-paham` & cek tabel `pesan_chat` (`FR-CHAT-05`, `06`) | Ke-4 bubble percakapan (2 `user`, 2 `assistant`) dimuat ulang otomatis dari Supabase `pesan_chat` (`urutan 1..4`). | [screenshot_3_pesan_chat_reloaded-aman.png](assets/screenshot_3_pesan_chat_reloaded-aman.png) | **PASS** |
| `QA-S2-E2E-06` | Cek statistik `/profile` setelah chat (`FR-PROF-02`) | Menampilkan **`1` File diunggah** (`READY`) dan **`1 streak belajar!`** (diperbarui trigger `streak_setelah_chat`). | [screenshot_4_profil_streak-aman.png](assets/screenshot_4_profil_streak-aman.png) | **PASS** |

---

## 4. Pengujian yang Masih Berstatus `BELUM DIUJI` Secara Live / Skala Penuh
Agar dokumentasi QA jujur terhadap kriteria lulus `SKPL v1.3`, skenario berikut **belum diuji penuh secara live** pada Sprint 2 dan dipindahkan ke Sprint 3:
1. **`FR-CHAT-04` skala penuh:** baru diuji 1 pertanyaan di luar materi secara live (kriteria SKPL: minimal 9 dari 10 pertanyaan uji di luar materi dijawab dengan pernyataan keterbatasan) serta belum dilakukan kalibrasi ambang threshold `0.5` pada korpus materi berbahasa Indonesia (`DPPL 6.4.8`).
2. **`NFR-SEC-01` lintas-2-akun langsung ke DB:** isolasi antar pengguna pada level aplikasi diuji dengan UUID bukan milik (`404`), namun uji silang 2 akun nyata langsung terhadap seluruh tabel Supabase & Storage belum dijalankan.
3. **`NFR-SEC-07` live upload file cacat:** penolakan non-PDF/corrupt/terenkripsi/`> 5MB`/`> 20` halaman sudah lulus di unit test Python (`test_rag_pipeline.py`), namun belum diulang lewat upload UI browser untuk setiap varian file rusak.
4. **`NFR-SEC-11` & `NFR-PERF-01`:** uji 5 dokumen *prompt injection* dan benchmark 20 pertanyaan (`median <= 10s`) belum dijalankan.
5. **`FR-DOC-10` & `FR-DOC-12` live:** penghapusan dokumen (Storage + cascade DB) dan penolakan kuota dokumen ke-11 (`QUOTA_EXCEEDED`) diuji pada kode & migrasi, belum dijalankan lewat skenario browser live.
