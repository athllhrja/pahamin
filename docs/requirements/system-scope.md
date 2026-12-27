# Ruang Lingkup Sistem & Konteks Produk (`System Scope`)

**ID Dokumen:** REQ-SCP-001  
**Versi Dokumen:** 2.1.0  
**Induk Spesifikasi:** [SKPL.md](SKPL.md)  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Draft (Tersinkron dengan `PRD v2.1` & Audit Working Tree `2026-12-27`)

---

## 1. Tujuan Sistem & Masalah yang Diselesaikan

PahaMIn (*Partner Belajar Mahasiswa Indonesia*) adalah aplikasi web produktivitas akademik untuk mahasiswa Indonesia yang mengintegrasikan pengelolaan prioritas tugas berbasis **Matriks Eisenhower**, pengorganisasian **periode semester, mata kuliah, dan kalender ujian/agenda**, analitik produktivitas dan pengingat harian, serta asisten belajar dokumen PDF berbasis *Retrieval-Augmented Generation* (**Ruang Paham**) yang membatasi jawaban hanya pada materi terunggah.

### Masalah Utama yang Diatasi
1. Beban kognitif mahasiswa dalam menentukan urutan prioritas berbagai tugas kuliah lintas mata kuliah.
2. Terpisahnya tenggat tugas dari jadwal perkuliahan dan ujian (UTS/UAS) sehingga penumpukan beban belajar tidak terdeteksi sejak dini.
3. Kesulitan membaca dokumen PDF akademik yang panjang disertai risiko halusinasi bila bertanya pada chatbot AI umum tanpa batas konteks dokumen.
4. Kebutuhan akan pengingat tenggat yang tidak memicu kejenuhan notifikasi (*notification fatigue*), riwayat akuntabilitas data, serta kedaulatan privasi pengguna (pemrosesan AI lokal sebagai default dan hak hapus akun bersih).

### Tujuan Bisnis (`BG-01` s.d. `BG-05`)

| ID | Nama Tujuan | Indikator Keberhasilan Sistem |
|---|---|---|
| **BG-01** | **Prioritasi & Siklus Tugas Efektif** | Mahasiswa mampu mengelompokkan tugas dalam 4 kuadran Eisenhower, melacak status `TODO → IN_PROGRESS → DONE → ARCHIVED`, menghindari suntingan tabrakan paralel (`BR-21`), serta menangani tugas terlambat dengan kendali penuh. |
| **BG-02** | **Pemahaman Materi & Ekstraksi Berbasis Bukti** | Dokumen PDF (≤ 5 MB, ≤ 20 halaman) menghasilkan ringkasan terstruktur, jawaban RAG bersitasi halaman terverifikasi (`0%` sitasi halaman fiktif), penolakan konteks luar materi (`≥ 9/10`), dan draf ekstraksi tugas/jadwal berpola *Human-in-the-Loop*. |
| **BG-03** | **Keterpaduan Perencanaan Akademik** | Tugas dan dokumen terhubung ke mata kuliah, periode semester aktif, dan Kalender Akademik agar bentrok tenggat dengan ujian dan kelebihan beban mingguan terlihat otomatis. |
| **BG-04** | **Progres, Pengingat, & Kedaulatan Data** | Mahasiswa memiliki rekap produktivitas zona waktu `Asia/Jakarta`, pengingat idempoten, riwayat aktivitas penting, ekspor portabel (JSON/CSV bebas vektor/rahasia), penghapusan akun mandiri bersih, dan keterbukaan pemrosesan AI lokal vs cloud. |
| **BG-05** | **Operasional Aman & Terkelola** | Isolasi data privat ditegakkan via RLS pada seluruh tabel domain, sementara panel `/admin` membatasi Administrator hanya pada statistik agregat, batas LLM, pengelolaan akun dasar, dan moderasi laporan umpan balik. |

---

## 2. Target Pengguna & Pemangku Kepentingan

| Pihak | Jenis | Tanggung Jawab / Hak Akses |
|---|---|---|
| **Mahasiswa** | Aktor Utama Aplikasi | Mengelola akun pribadi (termasuk hapus akun mandiri), tugas Matriks, semester, mata kuliah, kalender akademik, dokumen PDF, ringkasan, chat RAG, draf ekstraksi/rekomendasi AI, profil, preferensi, notifikasi, riwayat aktivitas, ekspor data, serta pengiriman feedback/bug. |
| **Administrator Operasional** | Aktor Aplikasi (`/admin`) | Masuk melalui autentikasi terpisah untuk membaca ringkasan metrik agregat sistem, memantau parameter `/llm/limits`, membuat/menghapus akun non-admin secara terkontrol, dan memperbarui status laporan `umpan_balik` (`baru`, `diproses`, `selesai`). **Dilarang** membaca teks PDF, chunk, pesan chat, atau isi tugas pribadi mahasiswa. |
| **Administrator Teknis / Tim INTERCORP** | Stakeholder Non-UI | Mengelola deployment Next.js, FastAPI, Supabase migrasi/pg_cron/Edge Functions, pemilihan `AI_PROVIDER` (`ollama`/`gemini`), dan audit keamanan dependensi. |

---

## 3. Batas Sistem (*System Boundary*) & Ketergantungan Eksternal

```mermaid
flowchart LR
    M((Mahasiswa)) --> WEB["Next.js Web App & Gateway (/api/ai/*, /api/tasks/*)"]
    A((Administrator)) --> ADM["Panel /admin Terisolasi"]
    WEB <-->|"CRUD Tugas, Akademik, Profil, Notifikasi, Storage (@supabase/ssr + RLS)"| SB["Supabase Platform (Auth, PostgreSQL + pgvector, Storage, Edge Functions)"]
    ADM <-->|"RPC SECURITY DEFINER + Edge Function admin-pengguna"| SB
    WEB <-->|"Bearer JWT + X-Request-ID"| API["FastAPI AI Backend (PyMuPDF, RAG, Extract, Recommend)"]
    API <-->|"JWT Pemilik + RLS (Baca File/Chunk, Simpan Chat)"| SB
    API <-->|"AiClient Protocol (Embedding 768d & LLM)"| AI["Provider AI (Ollama Lokal Default / Gemini Cloud Opsional)"]
```

### Ketergantungan Eksternal Aktual

| Layanan Eksternal | Sifat | Fungsi Sistem | Bukti Implementasi |
|---|---|---|---|
| **Supabase Auth** | Wajib (kecuali mode demo lokal tanpa env) | Registrasi, login email/sandi, reset sandi, OAuth PKCE (`Google`, `GitHub`, `Discord`), dan sesi cookie SSR | `web/lib/authApi.ts`, `web/app/auth/callback/route.ts` |
| **Supabase PostgreSQL + `pgvector` + `pg_cron`** | Wajib | Penyimpanan **14 tabel**, pencarian vektor cosine `vector(768)` via `cari_potongan()`, trigger kuota/anti-siklus/status/streak, timeout cron, serta `pengaturan_sistem` & monitoring admin | `backend/supabase/migrations/202611180001..202612270001` |
| **Supabase Storage (`dokumen-pdf`)** | Wajib untuk fitur dokumen | Penyimpanan berkas PDF privat `{user_id}/{dokumen_id}.pdf` dengan RLS prefix folder | `202611180001_forms.sql`, `202612260003_p2_features.sql` |
| **Supabase Edge Functions** | Wajib untuk admin CRUD akun & hapus akun mandiri | Eksekusi `auth.admin.*` & pembersihan bucket otomatis terisolasi memakai `SUPABASE_SERVICE_ROLE_KEY` | `admin-pengguna/index.ts`, `hapus-akun-mandiri/index.ts` |
| **Ollama** | Default Profil Lokal | Model `nomic-embed-text` (768d) + `qwen2.5:3b` berjalan lokal di host | `api/clients/ollama_client.py` |
| **Google Gemini API** | Alternatif Profil Cloud 24/7 | Model `gemini-embedding-001` (output `768d` + L2-norm) + `gemini-2.5-flash` lewat HTTPS | `api/clients/gemini_client.py` |

---

## 4. Ruang Lingkup Fungsional (*In-Scope* vs *Out-of-Scope*)

### 4.1 In-Scope (Selaras Rilis `v2.0.0` `37d39cf`: `P0 + P1 + P2 + Opsi A + dashboardAdmin`)
- **Autentikasi & Sesi (`FR-AUTH-01..07`):** Daftar akun, masuk, keluar, proteksi middleware proxy + SSR (`getClaims()` / `getUser()`), lupa/atur ulang sandi, dan OAuth PKCE.
- **Matriks Tugas & Perencanaan Lanjutan (`FR-TASK-01..20`):** CRUD 4 kuadran Eisenhower, drag-and-drop & kontrol non-drag, optimistik rollback + Optimistic Locking (`diperbarui_pada`), tenggat & konfirmasi tanggal lampau, filter keyword/status/mata kuliah, siklus status 4 tahap + eskalasi terlambat, tautan dokumen/mata kuliah, prasyarat tunggal asiklik + dialog override, serta estimasi durasi & pengulangan mingguan/bulanan.
- **Akademik & Kalender (`FR-ACAD-01..04`):** Manajemen periode semester (`/mata-kuliah`), mata kuliah (kode, warna, ikon), serta Kalender Akademik terpadu (`/kalender`) dengan deteksi kepadatan tugas menjelang UTS/UAS (`DT-06`).
- **Dokumen, Ringkasan, RAG Chat, & Asistensi AI (`FR-DOC-01..17`, `FR-SUM-01..05`, `FR-CHAT-01..09`, `FR-AI-01..02`):** Unggah & validasi biner PDF, chunking berhalaman, embedding & pencarian vektor dengan threshold `0,65` + fallback keyword + mode ikhtisar, 3 gaya jawaban (`santai`, `analogi`, `step-by-step`), sitasi halaman terverifikasi, arsip dokumen bebas kuota aktif, pembaruan versi PDF (`versi_dokumen`), pemulihan dokumen gagal permanen vs sementara, ekstraksi tugas/jadwal dari PDF, parsing kalimat natural, dan rekomendasi urutan AI (*Human-in-the-Loop*).
- **Profil, Produktivitas, Pengaturan, Privasi, & Admin (`FR-PROF-*`, `FR-PROD-*`, `FR-SET-*`, `FR-PRIV-*`, `FR-ADM-*`):** Biodata, 4 statistik belajar + streak WIB, rekap produktivitas + beban mingguan (`/produktivitas`), notifikasi in-app idempoten, tema/ukuran teks/bahasa (`id`/`en` pada cakupan parsial `P2`), riwayat aktivitas & ekspor portabel JSON/CSV (`/riwayat-aktivitas`), hapus akun mandiri (`/profile`), persetujuan mode Cloud AI, FAQ/umpan balik (`/bantuan`), dan panel `/admin`.

### 4.2 Di Luar Lingkup (*Out of Scope*)
- **Generator kuis otomatis & bank soal AI:** Dilarang dan sudah dihapus jalur prompt-nya (`FR-CHAT-09`).
- **Voice dictation & TTS sebagai kebutuhan inti:** `use-voice-input.ts` memakai Web Speech API browser opsional dan bukan fitur wajib lintas perangkat/server.
- **SIAKAD penuh & kolaborasi tim:** Tidak mengelola KRS resmi, SKS, presensi, IPK/transkrip, atau berbagi tugas antarmahasiswa.
- **Graf ketergantungan proyek kompleks (*Gantt chart* / *multi-parent DAG*):** Dibatasi tepat 1 `prasyarat_tugas_id` per tugas.
- **Mode offline penuh & broker/rate-limiter terdistribusi multi-region:** Memerlukan konektivitas data/AI. *(Catatan audit: `_rate_buckets` in-memory FastAPI dan mode demo `env` kosong dicatat sebagai temuan teknis untuk deployment multi-instance).*

---

## 5. Asumsi, Batasan Operasional, & Constraint Arsitektural

### 5.1 Batasan Terparameter (`BAT-01` s.d. `BAT-09`)
| ID | Batasan | Nilai Aktual di Kode | Sumber |
|---|---|---|---|
| `BAT-01` | Ukuran maksimal & format berkas | `5 MB` (`5.242.880` byte), wajib header biner `%PDF-` | `api/core/config.py`, `pdf_service.py`, Zod `ruang-paham.ts` |
| `BAT-02` | Batas ekstraksi halaman PDF | Maksimal `20` halaman pertama | `MAX_PAGES = 20` |
| `BAT-03` | Parameter chunking teks | Target `500` token (`int(words*1.3)`), overlap `50`, per batas halaman | `CHUNK_TOKENS`, `CHUNK_OVERLAP`, `pdf_service.py` |
| `BAT-04` | Kapasitas retrieval konteks RAG | Maksimal `5` potongan (`TOP_K = 5`), threshold cosine `0,65` | `TOP_K`, `SIMILARITY_THRESHOLD = 0.65` |
| `BAT-05` | Privasi penyedia AI | Profil Lokal: `0` data keluar ke LLM eksternal; Profil Cloud: HTTPS + modal persetujuan pertama (`persetujuanCloudAiPada`) | `cloud-ai-consent-dialog.tsx`, `gemini_client.py` |
| `BAT-06` | Isolasi pemilik data | RLS `auth.uid() = user_id` + `sesi_aktif()` di tabel domain; admin terpisah di `admin_pahamin` | Migrasi SQL `0001..202612270001` |
| `BAT-07` | Ketersediaan jaringan | Tidak mendukung mode offline penuh (hanya fallback demo terisolasi lokal saat env Supabase kosong) | `server.ts`, `proxy.ts` |
| `BAT-08` | Batas input teks tanya/tugas natural | `1..1000` karakter non-spasi | `MAX_QUESTION_CHARS = 1000` |
| `BAT-09` | Kuota dokumen per akun | Maks `10` dokumen aktif (`not diarsipkan`), batas gabungan total `30` dokumen per akun | `periksa_kuota_dokumen()` & `periksa_arsip_dokumen()` |

### 5.2 Asumsi Lingkungan (`ASM-01` s.d. `ASM-05`)
- **ASM-01:** Pada Profil Lokal, layanan Ollama aktif dengan `qwen2.5:3b` dan `nomic-embed-text:latest` (atau model sesuai `.env`).
- **ASM-02:** Klien memiliki akses jaringan ke instance Supabase yang ditunjuk (atau Cloud AI pada Profil Cloud).
- **ASM-03:** Sistem desain Figma pada `docs/design-reference/` dan `.cursorrules` menjadi acuan visual baku seluruh komponen UI.
- **ASM-04:** Spesifikasi perangkat referensi benchmark lokal Sprint 3 adalah Lenovo IdeaPad Gaming 3 15ACH6 (`AMD Ryzen 5 5600H`, `RTX 3050 4 GB VRAM`, `16 GB RAM`, daya AC).
- **ASM-05:** Zona waktu operasional perhitungan tenggat, kalender, pengingat, produktivitas, dan streak adalah `Asia/Jakarta` (WIB).

---

## 6. Log Keputusan Produk & Ketertelusuran Hulu

Seluruh keputusan **`KD-01` s.d. `KD-18`** dan delegasi rancangan **`DD-01` s.d. `DD-12`** dari baseline `SKPL v2.0` dipertahankan utuh dengan klarifikasi status implementasi aktual:
- `KD-01..15` (autentikasi email/sandi + OAuth PKCE, tenggat tugas, kuadran, ringkasan, batas 10 dokumen, streak WIB, model Ollama `qwen2.5:3b` + `nomic-embed-text`, mesin uji `TL-01`) berstatus **Active in Codebase**.
- `KD-16` (adopsi bertahap `P0+P1+P2`) berstatus **Committed & Live DB Verified (`v2.0.0` `37d39cf` — `14` tabel `rls=true`)**.
- `KD-17` (*Optimistic Locking* tugas) berstatus **Implemented (`matrix-store.ts`) — Pengecualian pada `deleteTask()` tanpa guard timestamp dicatat di Audit**.
- `KD-18` (Lokalisasi Bahasa Inggris `Could Have` di `P2`) berstatus **Partially Implemented** (`web/lib/i18n/translations.ts` terpasang pada **8** berkas navigasi/kalender/produktivitas/riwayat/toolbar/setelan; halaman lain tetap berbahasa Indonesia).

### Matriks Ketertelusuran Hulu (`Business Goal → Business Rules → Kebutuhan`)
| Business Goal | Business Rules | Kelompok `FR-*` | Kelompok `NFR-*` |
|---|---|---|---|
| **BG-01** | `BR-01`, `BR-05..08`, `BR-14`, `BR-21` | `FR-TASK-01..20`, `FR-UI-01..02` | `NFR-PERF-05`, `06`, `NFR-UX-01..04`, `NFR-REL-01`, `07` |
| **BG-02** | `BR-03`, `BR-04`, `BR-09`, `BR-13..17`, `BR-24` | `FR-DOC-01..17`, `FR-SUM-01..05`, `FR-CHAT-01..09`, `FR-AI-01..02` | `NFR-PERF-01..04`, `07`, `NFR-SEC-06`, `07`, `11`, `12`, `18`, `19`, `NFR-REL-02..04`, `06` |
| **BG-03** | `BR-05`, `BR-09`, `BR-18` | `FR-ACAD-01..04`, `FR-TASK-18`, `FR-DOC-13`, `FR-AI-01` | `NFR-PERF-06`, `NFR-UX-06` |
| **BG-04** | `BR-02`, `BR-11`, `BR-12`, `BR-19`, `BR-20`, `BR-23`, `BR-25` | `FR-AUTH-01..07`, `FR-PROF-01..04`, `FR-PROD-01..02`, `FR-SET-01..08`, `FR-PRIV-01..03` | `NFR-SEC-01..05`, `08`, `17`, `NFR-REL-05`, `NFR-PRV-01..06` |
| **BG-05** | `BR-02`, `BR-10`, `BR-11`, `BR-14`, `BR-17`, `BR-19`, `BR-22` | `FR-ADM-01..04`, `FR-UI-02` | `NFR-SEC-01..03`, `09`, `10`, `13..16`, `NFR-NET-01..09` |
