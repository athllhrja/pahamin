# Spesifikasi Kebutuhan Perangkat Lunak (SKPL) PahaMIn

**ID Dokumen:** `REQ-SKPL-001`  
**Judul:** Spesifikasi Kebutuhan Perangkat Lunak PahaMIn (*Dokumen Induk SKPL*)  
**Versi Dokumen:** `2.6.1`\
**Referensi Rilis Aplikasi:** `PahaMIn v2.0.0`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus. Penetapan ini tidak mengklaim persetujuan dosen.)*\
**Peran Penanggung Jawab:** Requirements Engineer dan Arsitek Perangkat Lunak Senior  
**Terakhir Diperbarui:** `2027-01-01`\
**Baseline Referensi:** [Pemetaan Baseline Rilis](../governance/RELEASE_BASELINE.md) | [Kebijakan Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)  
**Dokumen Induk dan Turunan Terkait:**
- [system-scope.md](system-scope.md) — Tujuan bisnis, batasan sistem, aktor, ketergantungan eksternal, asumsi, dan keputusan produk (`KD-01..18`)
- [functional-requirements.md](functional-requirements.md) — Spesifikasi atomik **87 Kebutuhan Fungsional (`FR-*`)**
- [non-functional-requirements.md](non-functional-requirements.md) — Spesifikasi terukur **54 Kebutuhan Nonfungsional (`NFR-*`)**
- [use-case-specification.md](use-case-specification.md) — Spesifikasi terstruktur **22 Kasus Penggunaan (`UC-01..22`)**
- [business-rules.md](business-rules.md) — Katalog **25 Aturan Bisnis (`BR-01..25`)**, 15 analisis *edge-case*, **6 *Decision Table***, dan **4 *State Transition Table***
- [acceptance-criteria.md](acceptance-criteria.md) — Matriks kriteria penerimaan (*acceptance criteria*) teruji per kelompok kebutuhan
- [DPPL.md](../design/DPPL.md) — Dokumen Induk Perancangan Perangkat Lunak (`DPPL`)
- [traceability-matrix.md](../testing/traceability-matrix.md) dan [DUPL.md](../testing/DUPL.md) — Keterlacakan kebutuhan (*requirement traceability*) dan bukti pengujian aktual

---

## Riwayat Revisi

| Versi | Tanggal | Peran / Penulis | Ringkasan Perubahan |
|---|---|---|---|
| `1.0` – `1.3` | 1–7 Okt 2026 | Tim INTERCORP | Penetapan SRS awal, pemecahan atomik FR/NFR, `KD-01..15`, dan delegasi `DD-01..05`. |
| `1.4` | 20–26 Des 2026 | Tim INTERCORP | Baseline historis `v1.0.0`–`v1.2.0` (`59 FR`, `42 NFR`, `15 UC`, `4 BR`). Diarsipkan di [SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md). |
| `2.0` | 26 Des 2026 | Tim INTERCORP | Ekspansi Blueprint `P0+P1+P2` menjadi `5 BG`, `21 BR`, `87 FR`, `54 NFR`, `22 UC`, `6 DT`, `4 STT`, `KD-16..18`, `DD-09..12`. |
| **`2.1.0`** | **27 Des 2026** | **Requirements Engineer / Auditor dan Pemilik Proyek** | **Restrukturisasi, Sinkronisasi Audit, dan Pengesahan `v2.0.0`:** (1) memecah dokumen ke struktur modular `docs/requirements/` tanpa duplikasi; (2) menyinkronkan implementasi `P0+P1+P2`, `Opsi A`, dan perluasan `dashboardAdmin` (pemantauan dan pemeliharaan) beserta verifikasi *live* Supabase **`14` tabel `rls=true`**, `/admin`, dan `hapus-akun-mandiri`; (3) melengkapi seluruh `UC-01..UC-22`; (4) memperluas `BR-01..25` beserta 15 analisis *edge-case* serta usulan `P4-01..05`; serta (5) menetapkan status `Approved` untuk `v2.0.0` dengan pengecualian backlog terencana pasca-`v2.0.0`. |
| **`2.2.0`** | **28 Des 2026** | **Requirements Engineer / Dokumentasi** | Konsolidasi isi kebutuhan pada satu dokumen SKPL mandiri; pertahankan ID dan status sumber serta bedakan baseline tag dari main. Dasar: audit dokumentasi branch main `f1641865fc9946b404d636727b74964e85f21675`. |
| **`2.3.0`** | **28 Des 2026** | **Requirements Engineer / Documentation Auditor** | Memperjelas batas bukti `NFR-SEC-01` antara cakupan 14 tabel, konfigurasi RLS/policy, dan uji dua akun; membedakan implementasi kode FR-TASK-13 dari verifikasi live fallback; menetapkan referensi baseline rilis dan audit secara terpisah. Dasar: DOC-CONSISTENCY-AUDIT-001 dan pemeriksaan migrasi/kode pada HEAD `f1641865fc9946b404d636727b74964e85f21675`. |
| **`2.4.0`** | **29 Des 2026** | **Senior Software Requirements Engineer** | Revisi terkontrol tahap 2 (`DOC-R03` dan `DOC-R10` dari `DOC-INDEPENDENT-REAUDIT-001`): memisahkan 7 tingkat status skema/migrasi vs UAT *live* pada §5 dan §9 (`FR-TASK-19`, `FR-TASK-20`, `FR-ACAD-03`, `FR-DOC-15`, `FR-PRIV-02`, dan `Gerbang D`); menghapus klaim kolom non-eksis `catatan_admin`/`diperbarui_pada` di `BR-22` dan analisis #15; menormalkan status `FR-TASK-13` ke `Implemented (Partial)`; memperjelas cakupan terukur `FR-SET-04` (8 namespace pada 8 berkas UI); menyelaraskan kuota `10` aktif vs `30` total (`BAT-09`, `FR-DOC-12`, `FR-DOC-14`) termasuk *gap* pemetaan error klien; memindahkan `P4-05` dari backlog usulan masa depan; serta menegaskan status `Draft` `2.4.0` dan rujukan SSOT [traceability-matrix.md](../testing/traceability-matrix.md). |
| **`2.4.1`** | **29 Des 2026** | **Senior Requirements Traceability Engineer** | Koreksi terkontrol `DOC-R11-C`: mencabut rujukan keliru `TC-LIVE-10` dari `FR-PRIV-01` dan pengelompokan `FR-TASK-19/20` di `Gerbang D` serta §9; menyelaraskan pemetaan `FR-PROD-01/02` ke `TC-LIVE-10` (`NOT RUN` di `DUPL` §3); dan memperjelas bahwa `TC-LIVE-06` belum menguji subtes versi PDF `FR-DOC-15` (`NOT RUN`). Tidak mengubah kebutuhan, batasan, atau status kelulusan. |
| **`2.5.0`** | **31 Des 2026** | **Senior Software Requirements Engineer & Independent Auditor** | Audit faktual tahap 1 (`HEAD 6699c04`): menyelaraskan baseline pengujian otomatis pada §6 dan §9 dengan checkpoint `F05` (`224/224 PASS` pada `45` berkas per `2026-12-30`; `F01: OPEN / NOT RUN`); memisahkan secara eksplisit model AI generatif vs embedding serta default repository vs konfirmasi deployment hosting Vercel (`Gemini 3.5 Flash Lite` di luar repository); mereklasifikasi `P4-04` (`ADR-13` `Accepted`) ke §8.6.2; melengkapi `Gerbang D` dengan persistensi *live* `FR-TASK-13`; dan menyelaraskan §10 serta identitas kelompok `IMPAL 03-07`. |
| **`2.5.1`** | **31 Des 2026** | **Senior Software Architect & Security Documentation Engineer** | Remediasi dokumentasi temuan `AUD-01`: mempertahankan `NFR-SEC-05` sebagai persyaratan keamanan `HttpOnly` tanpa menurunkan spesifikasi, sambil menyelaraskan status bukti aktual `NFR-SEC-05` (`Partial / Needs Alignment`) dan `FR-AUTH-02` terhadap konfigurasi aktual cookie sesi `@supabase/ssr` pengguna biasa (default `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, `Secure` belum ditetapkan eksplisit), membedakannya secara tegas dari cookie admin `pahamin-admin` (`HttpOnly`, `SameSite=strict`, `Path=/`, `Secure` pada produksi, `Max-Age=session.expires_in`) dan cookie demo lokal `pahamin-admin-demo`, serta mencatat bahwa header *runtime* hosting belum diverifikasi dan perubahan arsitektur diperlukan sebelum keputusan penerapan `HttpOnly` pada sesi pengguna biasa. |
| **`2.5.2`** | **31 Des 2026** | **Dokumenter Teknis** | Menyederhanakan penjelasan pembuka dan ringkasan agar lebih mudah dibaca. Tidak mengubah ID, isi kebutuhan, batas kuantitatif, atau status verifikasi. |
| **`2.6.0`** | **1 Jan 2027** | **Dokumenter Teknis** | Penyederhanaan struktur dan penetapan status `Final Januari 2027`: menambahkan daftar isi, menyeragamkan penomoran bab berurutan (`1.`–`10.` dan `Lampiran A`), menyusun ulang seluruh tabel `87 FR` menjadi kalimat pendek berbasis perilaku sistem, memperbaiki label jumlah grup 6 (`27 FR` → `23 FR`; total tetap `87 FR`), memindahkan rincian implementasi ke `Lampiran A.1`–`A.6`, menyederhanakan rujukan rilis menjadi `PahaMIn v2.0.0`, serta menyelaraskan rujukan versi lintas dokumen tanpa mengubah ID, batas nilai, aturan bisnis, atau status verifikasi. |
| `2.6.1` | `2027-01-01` | Pemeriksaan dokumentasi pascacommit | Menyelaraskan status verifikasi FR-ACAD dan FR-PROD serta ringkasan Gerbang D dengan hasil live yang tercatat pada DUPL/RTM; memperjelas bahwa `F01` berstatus `OPEN / PARTIAL`. Tidak mengubah kebutuhan, status implementasi, atau hasil uji. |

---

## Daftar Isi

1. [Ringkasan Eksekutif dan Struktur Spesifikasi](#1-ringkasan-eksekutif-dan-struktur-spesifikasi)
2. [Konvensi Penulisan dan Penandaan Status Implementasi](#2-konvensi-penulisan-dan-penandaan-status-implementasi)
3. [Batasan Arsitektural dan Ruang Lingkup Ringkas](#3-batasan-arsitektural-dan-ruang-lingkup-ringkas)
4. [Ruang Lingkup Sistem dan Konteks Produk](#4-ruang-lingkup-sistem-dan-konteks-produk)
5. [Spesifikasi Kebutuhan Fungsional (`87 FR`)](#5-spesifikasi-kebutuhan-fungsional-87-fr)
6. [Spesifikasi Kebutuhan Nonfungsional (`54 NFR`)](#6-spesifikasi-kebutuhan-nonfungsional-54-nfr)
7. [Spesifikasi Kasus Penggunaan (`22 UC`)](#7-spesifikasi-kasus-penggunaan-22-uc)
8. [Aturan Bisnis, Tabel Keputusan, dan Transisi Status](#8-aturan-bisnis-tabel-keputusan-dan-transisi-status)
9. [Kriteria Penerimaan Sistem dan Gerbang Kualitas](#9-kriteria-penerimaan-sistem-dan-gerbang-kualitas)
10. [Baseline Perubahan setelah Tag `v2.0.0`](#10-baseline-perubahan-setelah-tag-v200)
11. [Lampiran A: Rincian Teknis, Status, dan Keterlacakan Kebutuhan Fungsional](#lampiran-a-rincian-teknis-status-dan-keterlacakan-kebutuhan-fungsional)

---

## 1. Ringkasan Eksekutif dan Struktur Spesifikasi

Dokumen ini menjadi acuan utama kebutuhan PahaMIn. Isinya mencakup tujuan, batas sistem, kebutuhan fungsional dan nonfungsional, kasus penggunaan, aturan bisnis, serta kriteria penerimaan. Versi `2.5.2` menyederhanakan penjelasan tanpa mengubah kebutuhan atau statusnya. Tujuh dokumen modular di `docs/requirements/` masih memakai versi `2.1.0` dan belum diselaraskan dengan dokumen ini. Rancangan teknis dijelaskan di [DPPL.md](../design/DPPL.md).

### 1.1 Peta Artefak Kebutuhan (`REQ-SKPL-001`)

| Komponen Spesifikasi | Jumlah | Status Baseline Terkonsolidasi (`2026-12-31`) | Berkas Modular (`v2.1.0`, *Deferred*) |
|---|---:|---|---|
| **Tujuan Bisnis (`BG-*`)** | 5 | Aktif dan sesuai dengan implementasi `v1.3.0` serta `P2`. | [system-scope.md](system-scope.md) |
| **Aturan Bisnis (`BR-*`)** | 25 | `21` aturan baseline (`BR-01..21`) dan `4` aturan usulan/celah (`BR-22..25`), diklasifikasikan berdasarkan kode aktual. | [business-rules.md](business-rules.md) |
| **Tabel Keputusan dan Status** | 10 | `6` *Decision Table* (`DT-01..06`) dan `4` *State Transition Table* (`STT-01..04`) yang disesuaikan dengan SQL dan FastAPI. | [business-rules.md](business-rules.md) |
| **Kebutuhan Fungsional (`FR-*`)** | 87 | Seluruh `87` ID (`v1.4`: `59`, `v2.0`: `28`) dipertahankan, dengan status terpisah untuk `v1.3.0`, `P2` (`v2.0.0`), dan `Partial`. | [functional-requirements.md](functional-requirements.md) |
| **Kebutuhan Nonfungsional (`NFR-*`)** | 54 | Seluruh `54` ID memuat target, cara pengukuran, dan status bukti aktual (`Pending Live Verification` ditandai apa adanya). | [non-functional-requirements.md](non-functional-requirements.md) |
| **Kasus Penggunaan (`UC-*`)** | 22 | Spesifikasi lengkap `UC-01..22` (melengkapi `v2.0` yang sebelumnya hanya merujuk `UC-01..15` pada arsip `v1.4`). | [use-case-specification.md](use-case-specification.md) |
| **Kriteria Penerimaan** | 19 grup | Kriteria penerimaan per domain beserta metode verifikasinya (`Unit`, `Integration`, atau `Live`). | [acceptance-criteria.md](acceptance-criteria.md) |

---

## 2. Konvensi Penulisan dan Penandaan Status Implementasi

1. **Penamaan ID:** `FR-<GRUP>-<NN>` (`AUTH`, `TASK`, `ACAD`, `DOC`, `SUM`, `CHAT`, `AI`, `PROF`, `PROD`, `SET`, `UI`, `PRIV`, `ADM`), `NFR-<GRUP>-<NN>` (`PERF`, `SEC`, `NET`, `UX`, `REL`, `PRV`), `BR-<NN>`, `UC-<NN>`, `DT-<NN>`, `STT-<NN>`. ID lama tidak diubah agar pelacakan antarversi Git tetap konsisten.
2. **Prioritas MoSCoW:** `Must Have`, `Should Have`, `Could Have`, `Won't Have`.
3. **Status Implementasi di Repositori (7 Tingkat Ketersediaan vs Verifikasi *Live*):**
   - `SKPL` membedakan tujuh kondisi agar status fitur tidak tercampur:
     1. Migrasi SQL tersedia di repositori.
     2. Migrasi sudah diterapkan ke basis data *live*.
     3. Struktur skema/katalog sudah diperiksa.
     4. Kode sumber sudah tersedia.
     5. Fitur lulus uji unit/*mock* lokal.
     6. Fitur sudah diuji di lingkungan *live* (interaksi UI, *runtime*, atau isolasi dua akun).
     7. Seluruh *acceptance criteria* terpenuhi secara menyeluruh (*end-to-end*).
   - `Implemented (v1.3.0 Live-Tag Base)` — Kode dan uji unit sudah tersedia pada tag `v1.3.0`. Detail pengujian *live* mengacu pada `DUPL.md`.
   - `Implemented (P2)` — Kode, migrasi `202612260003_p2_features.sql`, dan uji unit tersedia pada rilis `v2.0.0`. Laporan `2026-12-27` mencatat struktur skema *live* sudah diperiksa, tetapi uji interaksi UI *live* (UAT) dan pemenuhan seluruh *acceptance criteria* *live* masih `Pending Live Verification` (lihat `DUPL.md` dan `traceability-matrix.md`).
   - `Implemented (Partial)` — Sebagian fungsi sudah berjalan, tetapi masih ada kekurangan yang dicatat (misalnya terjemahan Bahasa Inggris `FR-SET-04` baru mencakup 8 berkas UI).
   - `Pending Live Verification` — Kode, skema, dan uji *mock* sudah tersedia, tetapi pengujian di lingkungan *live* belum dijalankan (misalnya UAT UI P2, `/admin` di hosting, OAuth Google, `pip-audit`, WCAG, cron `pg_cron`, uji isolasi 2 akun pada 14 tabel, dan *benchmark* 100 tugas/5 dokumen).
4. **Diagram Konseptual Terkait:**
   - [Diagram Kasus Penggunaan (`UC-01..UC-22`)](../diagrams/use-case/use-case-diagram.md)
   - [Model Konseptual Domain (`ERD Logis`)](../diagrams/database/erd-logical.md)

---

## 3. Batasan Arsitektural dan Ruang Lingkup Ringkas

PahaMIn memisahkan tanggung jawab ke dalam tiga jalur:
- **Pengelolaan data:** Frontend Next.js berkomunikasi langsung dengan Supabase untuk autentikasi, tugas, data akademik, profil, notifikasi, riwayat aktivitas, dan metadata dokumen. RLS membatasi akses sesuai kepemilikan data.
- **Pemrosesan PDF dan AI:** Permintaan pemrosesan melewati gerbang Next.js, lalu diteruskan ke backend FastAPI. Jalur ini menangani ekstraksi teks, pemecahan teks (*chunking*), pembuatan vektor semantik (*embedding*) `vector(768)`, pencarian RAG, ringkasan, draf tugas, dan rekomendasi prioritas. Backend menggunakan Ollama lokal sebagai pilihan bawaan atau Gemini sebagai alternatif cloud.
- **Operasi khusus:** Pembuatan dan penghapusan akun oleh Administrator serta penghapusan akun mandiri ditangani oleh Supabase Edge Functions (`admin-pengguna` dan `hapus-akun-mandiri`). `SUPABASE_SERVICE_ROLE_KEY` tidak dikirim ke browser, Next.js, atau FastAPI.

Rincian lengkap seluruh spesifikasi dimuat pada bagian-bagian konsolidasi setelah bagian 3: ruang lingkup dan asumsi, seluruh FR/NFR, seluruh use case, aturan bisnis, dan kriteria penerimaan. Dokumen ini dapat dibaca sendiri; tautan berkas pendukung di metadata hanya menjadi sumber audit.


---

## 4. Ruang Lingkup Sistem dan Konteks Produk

**ID Dokumen Bagian:** `REQ-SCP-001` *(Terkonsolidasi dalam `SKPL.md v2.6.1`; berkas modular terpisah tetap di `v2.1.0`)*\
**Induk Spesifikasi:** [SKPL.md](SKPL.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

---

### 4.1 Tujuan Sistem dan Masalah yang Diselesaikan

PahaMIn (*Partner Belajar Mahasiswa Indonesia*) membantu mahasiswa mengatur tugas dan kegiatan akademik. Pengguna dapat mengelompokkan tugas dengan **Matriks Eisenhower**, mengelola semester dan mata kuliah, melihat kalender kuliah dan ujian, serta memantau produktivitas dan pengingat. Fitur **Ruang Paham** membantu pengguna memahami PDF. Jawaban AI menggunakan materi yang diunggah sebagai sumber.

#### Masalah Utama yang Diatasi
1. Mahasiswa perlu menentukan tugas yang harus dikerjakan lebih dahulu.
2. Tenggat tugas, jadwal kuliah, dan jadwal ujian sering berada di tempat berbeda. Akibatnya, beban belajar dapat menumpuk tanpa terlihat.
3. PDF akademik bisa sulit dipahami. Chatbot umum juga dapat memberi jawaban yang tidak didukung isi dokumen.
4. Mahasiswa membutuhkan pengingat yang berguna, catatan aktivitas, dan kendali atas data pribadi. PahaMIn menyediakan pemrosesan AI lokal sebagai pilihan bawaan serta fitur untuk menghapus akun.

#### Tujuan Bisnis (`BG-01` s.d. `BG-05`)

| ID | Nama Tujuan | Indikator Keberhasilan Sistem |
|---|---|---|
| **BG-01** | **Prioritasi dan Siklus Tugas Efektif** | Mahasiswa dapat mengelompokkan tugas ke dalam 4 kuadran Eisenhower, melacak status `TODO → IN_PROGRESS → DONE → ARCHIVED`, mencegah konflik edit bersamaan (`BR-21`), dan mengelola tugas terlambat secara manual. |
| **BG-02** | **Pemahaman Materi dan Ekstraksi Berbasis Bukti** | Dokumen PDF (≤ 5 MB, ≤ 20 halaman) menghasilkan ringkasan terstruktur, jawaban RAG dengan sitasi halaman yang valid (`0%` sitasi palsu), penolakan pertanyaan di luar materi (`≥ 9/10`), serta draf tugas/jadwal yang tetap perlu dikonfirmasi pengguna (*Human-in-the-Loop*). |
| **BG-03** | **Keterpaduan Perencanaan Akademik** | Tugas dan dokumen terhubung ke mata kuliah, semester aktif, dan Kalender Akademik. Sistem dapat mendeteksi bentrok tenggat dengan ujian serta kelebihan beban mingguan secara otomatis. |
| **BG-04** | **Progres, Pengingat, dan Kedaulatan Data** | Mahasiswa mendapat rekap produktivitas zona waktu `Asia/Jakarta`, pengingat yang tidak ganda, riwayat aktivitas penting, ekspor data portabel (JSON/CSV tanpa vektor dan rahasia), fitur hapus akun mandiri yang bersih, serta keterbukaan antara mode AI lokal dan *cloud*. |
| **BG-05** | **Operasional Aman dan Terkelola** | Isolasi data pribadi dijaga oleh RLS pada seluruh tabel domain. Panel `/admin` membatasi Administrator hanya pada statistik agregat, batas LLM, pengelolaan akun dasar, dan moderasi laporan umpan balik. |

---

### 4.2 Target Pengguna dan Pemangku Kepentingan

| Pihak | Jenis | Tanggung Jawab / Hak Akses |
|---|---|---|
| **Mahasiswa** | Aktor Utama Aplikasi | Mengelola akun pribadi (termasuk hapus akun mandiri), tugas Matriks, semester, mata kuliah, kalender akademik, dokumen PDF, ringkasan, *chat* RAG, draf ekstraksi/rekomendasi AI, profil, preferensi, notifikasi, riwayat aktivitas, ekspor data, serta pengiriman umpan balik atau laporan *bug*. |
| **Administrator Operasional** | Aktor Aplikasi (`/admin`) | Masuk melalui autentikasi terpisah untuk melihat statistik agregat sistem, memantau parameter `/llm/limits`, membuat/menghapus akun non-admin, dan memperbarui status laporan `umpan_balik` (`baru`, `diproses`, `selesai`). **Dilarang** membaca teks PDF, potongan teks (*chunk*), pesan *chat*, atau isi tugas pribadi mahasiswa. |
| **Administrator Teknis / Tim Pengembang (Kelompok IMPAL 03-07 / Tim INTERCORP)** | Pemangku Kepentingan Non-UI | Mengelola deployment Next.js, FastAPI, migrasi Supabase/`pg_cron`/Edge Functions, pemilihan `AI_PROVIDER` (`ollama`/`gemini`), dan audit keamanan dependensi. |

---

### 4.3 Batas Sistem (*System Boundary*) dan Ketergantungan Eksternal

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

#### Ketergantungan Eksternal Aktual

| Layanan Eksternal | Sifat | Fungsi Sistem | Bukti Implementasi |
|---|---|---|---|
| **Supabase Auth** | Wajib (kecuali mode demo lokal tanpa env) | Registrasi, login email/sandi, reset sandi, OAuth PKCE (`Google`, `GitHub`, `Discord`), dan sesi cookie SSR | `web/lib/authApi.ts`, `web/app/auth/callback/route.ts` |
| **Supabase PostgreSQL + `pgvector` + `pg_cron`** | Wajib | Penyimpanan **14 tabel**, pencarian vektor cosine `vector(768)` via `cari_potongan()`, trigger kuota/anti-siklus/status/streak, timeout cron, serta `pengaturan_sistem` dan pemantauan admin | `backend/supabase/migrations/202611180001..202612270001` |
| **Supabase Storage (`dokumen-pdf`)** | Wajib untuk fitur dokumen | Penyimpanan berkas PDF privat `{user_id}/{dokumen_id}.pdf` dengan RLS prefix folder | `202611180001_forms.sql`, `202612260003_p2_features.sql` |
| **Supabase Edge Functions** | Wajib untuk admin CRUD akun dan hapus akun mandiri | Eksekusi `auth.admin.*` dan pembersihan bucket otomatis terisolasi memakai `SUPABASE_SERVICE_ROLE_KEY` | `admin-pengguna/index.ts`, `hapus-akun-mandiri/index.ts` |
| **Ollama** | Default Profil Lokal (`AI_PROVIDER=ollama`) | Pengembangan lokal: model generatif bawaan `OLLAMA_CHAT_MODEL=qwen2.5:3b` dan model *embedding* bawaan `OLLAMA_EMBED_MODEL=nomic-embed-text` (`768d`) berjalan lokal di host | `api/clients/ollama_client.py`, `api/core/config.py`, `api/.env.example` |
| **Google Gemini API** | Alternatif Profil Cloud 24/7 (`AI_PROVIDER=gemini`) | **Konfigurasi bawaan repositori:** model generatif `GEMINI_CHAT_MODEL=gemini-2.5-flash` dan model *embedding* `GEMINI_EMBED_MODEL=gemini-embedding-001` (`768d` + L2-norm) melalui HTTPS. **Hosting Vercel:** berdasarkan konfirmasi pengguna, model generatif yang digunakan pada deployment hosting adalah **Gemini 3.5 Flash Lite** (dikonfigurasi melalui environment deployment di luar repository; tidak diverifikasi langsung dari repository Git). | `api/clients/gemini_client.py`, `api/core/config.py`, `api/.env.example` |

---

### 4.4 Ruang Lingkup Fungsional (*In-Scope* vs *Out-of-Scope*)

#### 4.4.1 Dalam Ruang Lingkup (*In-Scope*, Selaras Rilis `v2.0.0`: `P0 + P1 + P2 + Opsi A + dashboardAdmin`)
- **Autentikasi dan Sesi (`FR-AUTH-01..07`):** Daftar akun, masuk, keluar, proteksi rute melalui `proxy.ts` dan SSR (`getClaims()` / `getUser()`), lupa/atur ulang sandi, dan OAuth PKCE.
- **Matriks Tugas dan Perencanaan Lanjutan (`FR-TASK-01..20`):** CRUD 4 kuadran Eisenhower, *drag-and-drop* dan kontrol tanpa *drag*, pembaruan optimistik dengan *rollback*, penguncian versi (`diperbarui_pada`), tenggat dengan konfirmasi tanggal lampau, filter kata kunci/status/mata kuliah, siklus status 4 tahap, penanda tugas terlambat, tautan dokumen/mata kuliah, prasyarat tunggal tanpa siklus beserta dialog *override*, serta estimasi durasi dan pengulangan mingguan/bulanan.
- **Akademik dan Kalender (`FR-ACAD-01..04`):** Pengelolaan periode semester (`/mata-kuliah`), mata kuliah (kode, warna, ikon), serta Kalender Akademik (`/kalender`) yang mendeteksi kepadatan tugas menjelang UTS/UAS (`DT-06`).
- **Dokumen, Ringkasan, RAG Chat, dan Asistensi AI (`FR-DOC-01..17`, `FR-SUM-01..05`, `FR-CHAT-01..09`, `FR-AI-01..02`):** Unggah dan validasi biner PDF, pemecahan teks (*chunking*) per halaman, pembuatan vektor (*embedding*) dan pencarian vektor dengan ambang `0,65`, cadangan pencarian kata kunci, mode ikhtisar, 3 gaya jawaban (`santai`, `analogi`, `step-by-step`), sitasi halaman terverifikasi, arsip dokumen bebas kuota aktif, pembaruan versi PDF (`versi_dokumen`), pemulihan dokumen gagal permanen vs sementara, ekstraksi tugas/jadwal dari PDF, *parsing* kalimat natural, dan rekomendasi urutan AI (*Human-in-the-Loop*).
- **Profil, Produktivitas, Pengaturan, Privasi, dan Admin (`FR-PROF-*`, `FR-PROD-*`, `FR-SET-*`, `FR-PRIV-*`, `FR-ADM-*`):** Biodata, 4 statistik belajar dan *streak* WIB, rekap produktivitas dan beban mingguan (`/produktivitas`), notifikasi *in-app* anti-duplikat, tema/ukuran teks/bahasa (`id`/`en` pada cakupan parsial `P2`), riwayat aktivitas dan ekspor JSON/CSV (`/riwayat-aktivitas`), hapus akun mandiri (`/profile`), persetujuan mode Cloud AI, FAQ/umpan balik (`/bantuan`), dan panel `/admin`.

#### 4.4.2 Di Luar Lingkup (*Out of Scope*)
- **Generator kuis otomatis dan bank soal AI:** Tidak termasuk lingkup dan jalur *prompt*-nya sudah dihapus (`FR-CHAT-09`).
- **Dikte suara dan TTS sebagai kebutuhan inti:** `use-voice-input.ts` memakai Web Speech API browser secara opsional, bukan fitur wajib lintas perangkat atau server.
- **SIAKAD penuh dan kolaborasi tim:** Sistem tidak mengelola KRS resmi, SKS, presensi, IPK/transkrip, atau berbagi tugas antarmahasiswa.
- **Graf ketergantungan proyek kompleks (*Gantt chart* / *multi-parent DAG*):** Setiap tugas hanya boleh memiliki maksimal 1 `prasyarat_tugas_id`.
- **Mode luring (*offline*) penuh dan pembatas laju terdistribusi multi-region:** Aplikasi membutuhkan koneksi data/AI. *(Catatan audit: `_rate_buckets` dalam memori FastAPI dan mode demo saat `env` kosong dicatat sebagai temuan teknis untuk deployment multi-instans).*

---

### 4.5 Asumsi, Batasan Operasional, dan Constraint Arsitektural

#### 4.5.1 Batasan Terparameter (`BAT-01` s.d. `BAT-09`)
| ID | Batasan | Nilai Aktual di Kode | Sumber |
|---|---|---|---|
| `BAT-01` | Ukuran maksimal dan format berkas | `5 MB` (`5.242.880` byte), wajib *header* biner `%PDF-` | `api/core/config.py`, `pdf_service.py`, Zod `ruang-paham.ts` |
| `BAT-02` | Batas ekstraksi halaman PDF | Maksimal `20` halaman pertama | `MAX_PAGES = 20` |
| `BAT-03` | Parameter pemecahan teks (*chunking*) | Target `500` token (`int(words*1.3)`), tumpang tindih (*overlap*) `50`, per batas halaman | `CHUNK_TOKENS`, `CHUNK_OVERLAP`, `pdf_service.py` |
| `BAT-04` | Kapasitas temu kembali (*retrieval*) konteks RAG | Maksimal `5` potongan (`TOP_K = 5`), ambang kosinus `0,65` | `TOP_K`, `SIMILARITY_THRESHOLD = 0.65` |
| `BAT-05` | Privasi penyedia AI | Profil Lokal: `0` data keluar ke LLM eksternal; Profil Cloud: HTTPS dan persetujuan pengguna diwajibkan; penegakan server masih ditunda ([catatan tindak lanjut persetujuan Cloud AI](../audit/AUD-03-follow-up.md)) | `cloud-ai-consent-dialog.tsx`, `gemini_client.py` |
| `BAT-06` | Isolasi pemilik data | RLS `auth.uid() = user_id` dan `sesi_aktif()` di tabel domain; admin terpisah di `admin_pahamin` | Migrasi SQL `0001..202612270001` |
| `BAT-07` | Ketersediaan jaringan | Tidak mendukung mode *offline* penuh (hanya *fallback* demo terisolasi lokal saat env Supabase kosong) | `server.ts`, `proxy.ts` |
| `BAT-08` | Batas input teks tanya/tugas natural | `1..1000` karakter non-spasi | `MAX_QUESTION_CHARS = 1000` |
| `BAT-09` | Kuota dokumen per akun | Maks `10` dokumen aktif (`diarsipkan = false`; `QUOTA_EXCEEDED`), serta batas gabungan total `30` dokumen per akun (aktif `diarsipkan = false` + arsip `diarsipkan = true`; `ARCHIVE_QUOTA_EXCEEDED`). Arsip membebaskan kuota `10` aktif namun tetap dihitung ke kuota `30`; hapus permanen mengurangi kedua hitungan. | `periksa_kuota_dokumen()` dan `periksa_arsip_dokumen()` (`202612260002_p1_features.sql`); *gap* UI klien di `ruang-paham-store.ts` |

#### 4.5.2 Asumsi Lingkungan (`ASM-01` s.d. `ASM-05`)
- **ASM-01:** Pada Profil Lokal, layanan Ollama aktif dengan `qwen2.5:3b` dan `nomic-embed-text:latest` (atau model sesuai `.env`).
- **ASM-02:** Klien memiliki akses jaringan ke instans Supabase yang ditunjuk (atau Cloud AI pada Profil Cloud).
- **ASM-03:** Sistem desain Figma pada `docs/design-reference/` dan `.cursorrules` menjadi acuan visual baku seluruh komponen antarmuka pengguna (*UI*).
- **ASM-04:** Spesifikasi perangkat referensi *benchmark* lokal Sprint 3 adalah Lenovo IdeaPad Gaming 3 15ACH6 (`AMD Ryzen 5 5600H`, `RTX 3050 4 GB VRAM`, `16 GB RAM`, daya AC).
- **ASM-05:** Zona waktu operasional perhitungan tenggat, kalender, pengingat, produktivitas, dan *streak* adalah `Asia/Jakarta` (WIB).

---

### 4.6 Log Keputusan Produk dan Keterlacakan Hulu

Seluruh keputusan **`KD-01` s.d. `KD-18`** dan delegasi rancangan **`DD-01` s.d. `DD-12`** dari *baseline* `SKPL v2.0` tetap dipertahankan dengan status implementasi aktual berikut:
- `KD-01..15` (autentikasi email/sandi dan OAuth PKCE, tenggat tugas, kuadran, ringkasan, batas 10 dokumen, *streak* WIB, model Ollama `qwen2.5:3b` dan `nomic-embed-text`, mesin uji `TL-01`) berstatus `Active in Codebase`.
- `KD-16` (adopsi bertahap `P0+P1+P2`) berstatus `Code dan Schema Complete; Schema Check Historical (2026-12-27)` pada `v2.0.0`. Migrasi SQL `14` tabel sudah tersedia dan laporan `2026-12-27` mencatat `14` tabel `rls=true`, tetapi UAT UI P2 dan uji isolasi 2 akun pada 14 tabel masih `Pending Live Verification`.
- `KD-17` (*Optimistic Locking* tugas) berstatus `Implemented` (`matrix-store.ts`). Pengecualian pada `deleteTask()` yang belum memakai pengecekan *timestamp* dicatat dalam audit.
- `KD-18` (Lokalisasi Bahasa Inggris `Could Have` di `P2`) berstatus `Implemented (Partial)`. Kamus `web/lib/i18n/translations.ts` aktif pada `8` namespace di **8** berkas UI inti, sedangkan halaman lain masih berbahasa Indonesia.

#### Matriks Keterlacakan Hulu (*Business Goal* → *Business Rules* → Kebutuhan)
| Business Goal | Business Rules | Kelompok `FR-*` | Kelompok `NFR-*` |
|---|---|---|---|
| **BG-01** | `BR-01`, `BR-05..08`, `BR-14`, `BR-21` | `FR-TASK-01..20`, `FR-UI-01..02` | `NFR-PERF-05`, `06`, `NFR-UX-01..04`, `NFR-REL-01`, `07` |
| **BG-02** | `BR-03`, `BR-04`, `BR-09`, `BR-13..17`, `BR-24` | `FR-DOC-01..17`, `FR-SUM-01..05`, `FR-CHAT-01..09`, `FR-AI-01..02` | `NFR-PERF-01..04`, `07`, `NFR-SEC-06`, `07`, `11`, `12`, `18`, `19`, `NFR-REL-02..04`, `06` |
| **BG-03** | `BR-05`, `BR-09`, `BR-18` | `FR-ACAD-01..04`, `FR-TASK-18`, `FR-DOC-13`, `FR-AI-01` | `NFR-PERF-06`, `NFR-UX-06` |
| **BG-04** | `BR-02`, `BR-11`, `BR-12`, `BR-19`, `BR-20`, `BR-23`, `BR-25` | `FR-AUTH-01..07`, `FR-PROF-01..04`, `FR-PROD-01..02`, `FR-SET-01..08`, `FR-PRIV-01..03` | `NFR-SEC-01..05`, `08`, `17`, `NFR-REL-05`, `NFR-PRV-01..06` |
| **BG-05** | `BR-02`, `BR-10`, `BR-11`, `BR-14`, `BR-17`, `BR-19`, `BR-22` | `FR-ADM-01..04`, `FR-UI-02` | `NFR-SEC-01..03`, `09`, `10`, `13..16`, `NFR-NET-01..09` |

---

## 5. Spesifikasi Kebutuhan Fungsional (`87 FR`)

**ID Dokumen Bagian:** `REQ-FR-001` *(Terkonsolidasi dalam `SKPL.md v2.6.1`; berkas modular terpisah tetap di `v2.1.0`)*\
**Induk Spesifikasi:** [SKPL.md](SKPL.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

Legenda Kolom Status Implementasi:
- `Implemented (v1.3.0)`: Kode dan uji unit sudah tersedia hingga tag `v1.3.0` (`HEAD 397b434522894d9250b6ae78bcb66fb13dc8529d`).
- `Implemented (P2)`: Kode, migrasi SQL, dan uji unit sudah tersedia hingga tag `v2.0.0`. Rincian pengecekan skema historis dan UAT *live* ada pada [DUPL.md](../testing/DUPL.md) dan [traceability-matrix.md](../testing/traceability-matrix.md).
- `Implemented (Partial)`: Sebagian fungsi sudah berjalan, tetapi sebagian cakupan, jalur API, atau bukti *live* masih kurang (lihat catatan per baris).
- `Pending Live Verification`: Kode, uji unit, atau *mock* sudah tersedia, tetapi pengujian di lingkungan *live* belum dilakukan.

---

### 5.1 Autentikasi (`AUTH` — 7 FR)

Kebutuhan berikut mengatur pendaftaran, masuk, keluar, dan pemulihan akun pengguna. Rincian teknis, istilah implementasi, kriteria penerimaan, status fase, serta relasi `BR` dan `UC` tersedia pada [Lampiran A.1](#lampiran-a1-rincian-teknis-dan-status-autentikasi-fr-auth-0107).

| ID | Perilaku Sistem |
|---|---|
| `FR-AUTH-01` | Mahasiswa dapat mendaftar akun menggunakan nama (`2..100` karakter), email valid, dan kata sandi sesuai aturan `BR-19` (`8..72` karakter). Sistem membuat akun dan profil awal, serta menolak kata sandi lemah. |
| `FR-AUTH-02` | Mahasiswa dapat masuk menggunakan email dan kata sandi atau layanan masuk eksternal. Sistem membuat sesi aktif dan mengarahkan pengguna ke ruang kerja. |
| `FR-AUTH-03` | Sistem menolak upaya masuk dengan kredensial salah menggunakan pesan netral. Pesan galat tidak membedakan email belum terdaftar dan kata sandi salah. |
| `FR-AUTH-04` | Mahasiswa dapat keluar dari sesi aktif kapan saja. Sistem memblokir akses ke seluruh halaman terlindungi sampai pengguna masuk kembali. |
| `FR-AUTH-05` | Sistem mengalihkan pengguna tanpa sesi sah dari halaman terlindungi ke halaman masuk. Sistem mencegah pengalihan ke alamat luar yang tidak aman. |
| `FR-AUTH-06` | Sistem mendukung verifikasi email pendaftaran apabila kebijakan verifikasi diaktifkan pada layanan autentikasi. Pada mode demo cepat (`KD-01`), verifikasi email dapat dinonaktifkan. |
| `FR-AUTH-07` | Mahasiswa yang lupa kata sandi dapat meminta email pemulihan dan menetapkan kata sandi baru. Sistem menerapkan aturan kekuatan sandi `BR-19` pada sandi baru. |

---

### 5.2 Matriks Tugas (`TASK` — 20 FR)

Kebutuhan berikut berlaku bagi mahasiswa yang sedang masuk ke aplikasi untuk mengelola tugas kuliah pada papan Matriks Eisenhower (`/matrix`). Rincian teknis, istilah implementasi, kriteria penerimaan, status fase, serta relasi aturan bisnis dan kasus penggunaan tersedia pada [Lampiran A.2](#lampiran-a2-rincian-teknis-dan-status-matriks-tugas-fr-task-0120).

| ID | Perilaku Sistem |
|---|---|
| `FR-TASK-01` | Mahasiswa dapat membuat tugas baru dengan judul, tingkat mendesak, dan tingkat penting. Sistem menyimpan tugas tersebut ke akun yang sedang aktif. |
| `FR-TASK-02` | Sistem mewajibkan judul tugas terisi setelah spasi awal dan akhir dihapus. Panjang judul maksimal `150` karakter pada formulir manual, input bahasa natural, dan layar tinjauan. |
| `FR-TASK-03` | Sistem menempatkan setiap tugas ke kuadran `DO`, `DECIDE`, `DELEGATE`, atau `DELETE`. Penempatan dihitung otomatis dari tingkat mendesak dan penting sesuai aturan `DT-01`. |
| `FR-TASK-04` | Sistem menampilkan seluruh tugas aktif milik pengguna yang sedang masuk pada keempat kuadran. Daftar tugas ditampilkan berurutan tanpa menampilkan tugas milik pengguna lain. |
| `FR-TASK-05` | Mahasiswa dapat menandai tugas sebagai selesai tanpa menghapusnya dari riwayat. Sistem menampilkan penanda selesai non-warna berupa ikon centang dan garis coret. |
| `FR-TASK-06` | Mahasiswa dapat memindahkan kartu tugas antarkuadran atau mengubah urutannya. Sistem memeriksa waktu pembaruan terakhir saat menyimpan agar konflik perubahan paralel tertangkap. |
| `FR-TASK-07` | Sistem memperbarui status mendesak dan penting secara bersamaan saat tugas dipindahkan ke kuadran lain. |
| `FR-TASK-08` | Mahasiswa dapat memindahkan kuadran tugas tanpa menyeret kartu, termasuk lewat opsi `"Naikkan ke Do"`. Kontrol ini dapat diakses menggunakan papan ketik maupun perangkat seluler. |
| `FR-TASK-09` | Sistem mengembalikan tampilan ke kondisi sebelumnya atau kondisi server terbaru jika penyimpanan gagal. Hal yang sama berlaku saat terjadi konflik versi (`BR-21`), disertai notifikasi galat. |
| `FR-TASK-10` | Mahasiswa dapat mengubah judul, tingkat mendesak, tingkat penting, dan atribut tugas lainnya. Sistem menolak perubahan yang berbenturan dengan versi data lebih baru. |
| `FR-TASK-11` | Mahasiswa dapat menghapus tugas setelah menyetujui dialog konfirmasi. Sistem melepaskan tautan dokumen dan tugas prasyarat tanpa menghapus dokumen PDF maupun tugas anak. |
| `FR-TASK-12` | Mahasiswa dapat menetapkan atau mengosongkan tanggal tenggat tugas berformat `YYYY-MM-DD`. Pemilihan tanggal menggunakan kalender `42` hari dengan pola Senin hingga Minggu. |
| `FR-TASK-13` | Mahasiswa dapat memasukkan teks bahasa natural sepanjang `1..1000` karakter untuk diuraikan menjadi draf tugas. Sistem beralih ke `"Mode lokal"` saat layanan AI tidak tersedia dan tidak menyimpan data sebelum pengguna menyetujuinya. Penyimpanan draf mendukung validasi masukan, pencegahan duplikasi, pembatalan proses, dan coba ulang manual. |
| `FR-TASK-14` | Mahasiswa dapat menyaring papan tugas berdasarkan kata kunci, status (`Semua`, `Belum Mulai`, `Dikerjakan`, `Selesai`, `Diarsipkan`), dan mata kuliah. Penyaringan berjalan dalam waktu `< 100 ms` pada `100` tugas uji tanpa mengubah urutan tersimpan. |
| `FR-TASK-15` | Mahasiswa dapat mengelola tugas dalam empat status, yaitu `TODO`, `IN_PROGRESS`, `DONE`, dan `ARCHIVED`. Sistem mencatat waktu selesai otomatis saat status menjadi `DONE` dan meminta konfirmasi sebelum mengarsipkan tugas aktif. |
| `FR-TASK-16` | Sistem menandai tugas aktif (`TODO` atau `IN_PROGRESS`) bertenggat sebelum hari ini (WIB) dengan label non-warna `"Terlambat"`. Mahasiswa dapat menjadwalkan ulang tugas tersebut atau menekan saran manual `"Naikkan ke Do"` pada kuadran `DECIDE`. |
| `FR-TASK-17` | Sistem menolak format tanggal tenggat yang tidak valid, seperti 30 Februari. Pembuatan tugas baru bertenggat masa lalu ditahan sampai mahasiswa menyetujui dialog konfirmasi. |
| `FR-TASK-18` | Mahasiswa dapat menautkan satu atau lebih dokumen PDF dan maksimal satu mata kuliah miliknya ke sebuah tugas. Saat dokumen atau mata kuliah dihapus, sistem melepaskan tautan tanpa menghapus tugas. |
| `FR-TASK-19` | Mahasiswa dapat menetapkan maksimal satu tugas prasyarat, sementara sistem menolak ketergantungan melingkar (siklus `1–N` tugas). Sistem menampilkan dialog konfirmasi pengecualian jika tugas diselesaikan sebelum prasyaratnya selesai. |
| `FR-TASK-20` | Mahasiswa dapat menetapkan estimasi durasi `5..1440` menit serta jadwal berulang mingguan atau bulanan dengan interval `1..12`. Saat tugas berulang diselesaikan, sistem membuat tepat `1` tugas baru berstatus `TODO` untuk periode berikutnya. |

---

### 5.3 Perencanaan Akademik (`ACAD` — 4 FR)

Kebutuhan berikut mengatur pengelolaan semester, mata kuliah, dan kalender akademik mahasiswa. Rincian teknis, kriteria penerimaan, status fase, serta relasi `BR` dan `UC` tersedia pada [Lampiran A.3](#lampiran-a3-rincian-teknis-dan-status-perencanaan-akademik-fr-acad-0104).

| ID | Perilaku Sistem |
|---|---|
| `FR-ACAD-01` | Mahasiswa dapat menambah, melihat, mengubah, menonaktifkan, dan menghapus periode semester. Sistem menolak rentang tanggal jika tanggal selesai tidak lebih besar dari tanggal mulai. |
| `FR-ACAD-02` | Mahasiswa dapat mengelola mata kuliah (kode maksimal `20` karakter, nama maksimal `100` karakter unik per semester, warna, dan ikon). Sistem menyediakan filter mata kuliah lintas papan tugas dan Ruang Paham, serta melepas tautan semester saat semester dihapus. |
| `FR-ACAD-03` | Mahasiswa dapat mengelola agenda akademik (`kuliah`, `uts`, `uas`, `kegiatan`) pada kalender bulanan zona WIB bersama tenggat tugas. Sistem menolak agenda dengan waktu selesai lebih awal dari waktu mulai. |
| `FR-ACAD-04` | Sistem mendeteksi hari padat saat tugas aktif mencapai ambang (bawaan `3`) dalam jarak `<= 2` hari dari jadwal ujian (`DT-06`). Sistem menampilkan lencana peringatan non-warna pada hari terkait. |

---

### 5.4 Dokumen dan Ruang Paham (`DOC` — 17 FR)

Kebutuhan berikut mengatur unggah, pemrosesan, kuota, arsip, dan pembaruan versi dokumen PDF pada Ruang Paham. Rincian teknis, kriteria penerimaan, status fase, serta relasi `BR` dan `UC` tersedia pada [Lampiran A.4](#lampiran-a4-rincian-teknis-dan-status-dokumen-dan-ruang-paham-fr-doc-0117).

| ID | Perilaku Sistem |
|---|---|
| `FR-DOC-01` | Mahasiswa dapat memilih dan mengunggah berkas PDF ke penyimpanan privat miliknya. Sistem mencatat metadata dokumen dan memulai pemrosesan otomatis. |
| `FR-DOC-02` | Sistem memeriksa keabsahan isi biner berkas PDF di server, bukan hanya nama ekstensi. Berkas bukan PDF ditolak dan dihapus dari penyimpanan. |
| `FR-DOC-03` | Sistem menolak berkas berukuran lebih dari `5 MB` (`5.242.880` byte) pada sisi antarmuka maupun server. |
| `FR-DOC-04` | Sistem mengekstrak teks maksimal `20` halaman pertama dari setiap berkas PDF. Halaman setelah halaman ke-20 tidak diproses. |
| `FR-DOC-05` | Sistem menandai dokumen rusak, terenkripsi, kosong, atau berteks `< 100` karakter sebagai gagal dengan pesan aman. Sistem memastikan `0` potongan teks tersisa. |
| `FR-DOC-06` | Mahasiswa dapat memantau status dokumen (`Menunggu`, `Sedang Diproses`, `Siap`, `Gagal`, `Diarsipkan`) yang diperbarui otomatis setiap `2` detik. |
| `FR-DOC-07` | Sistem memecah teks dokumen menjadi potongan sekitar `500` token dengan tumpang tindih sekitar `50` token per halaman. Nomor halaman setiap potongan tetap akurat. |
| `FR-DOC-08` | Sistem menghasilkan representasi vektor `768` dimensi untuk setiap potongan teks dokumen. Sistem mencatat penyedia dan model AI yang digunakan saat pemrosesan. |
| `FR-DOC-09` | Mahasiswa dapat melihat daftar dokumen miliknya beserta nama, jumlah halaman, kategori, mata kuliah, versi, dan status. Daftar ditampilkan bertahap `15` dokumen per halaman tanpa data pengguna lain. |
| `FR-DOC-10` | Mahasiswa dapat menghapus dokumen miliknya secara menyeluruh. Sistem menghapus berkas fisik terlebih dahulu sebelum data basis data, tanpa menghapus tugas tertaut. |
| `FR-DOC-11` | Mahasiswa dapat memproses ulang dokumen yang gagal sementara melalui tombol `"Coba lagi"`. Dokumen yang masih memiliki berkas tersimpan akan diproses ulang hingga siap. |
| `FR-DOC-12` | Sistem membatasi maksimal `10` dokumen aktif dan `30` dokumen total (aktif ditambah arsip) per akun. Unggahan aktif ke-11 atau unggahan total ke-31 ditolak. |
| `FR-DOC-13` | Mahasiswa dapat menetapkan kategori (`materi`, `silabus`, `referensi`, `tugas`) dan mata kuliah pada dokumen. Mahasiswa dapat menyaring daftar dokumen di bilah sisi berdasarkan keduanya. |
| `FR-DOC-14` | Mahasiswa dapat mengarsipkan dokumen berstatus siap untuk membebaskan kuota `10` dokumen aktif sambil tetap membaca ringkasan. Dokumen arsip tetap dihitung dalam batas `30` total, dan pemulihan ditolak bila dokumen aktif sudah `10`. |
| `FR-DOC-15` | Mahasiswa dapat memperbarui berkas PDF ke versi baru pada dokumen yang sama. Sistem mengganti indeks dan ringkasan, menaikkan nomor versi, serta menandai riwayat percakapan versi lama. |
| `FR-DOC-16` | Sistem menampilkan tombol `"Unggah ulang PDF valid"` khusus untuk dokumen yang gagal permanen (rusak, terenkripsi, kosong, tanpa teks, atau terlalu besar). Sistem mencegah pemrosesan ulang berkas yang tidak valid. |
| `FR-DOC-17` | Sistem menolak pemrosesan ganda paralel pada dokumen yang sedang diproses atau sudah siap. Sistem juga menolak tanya jawab jika penyedia atau model indeks berbeda dari konfigurasi aktif. |

---

### 5.5 Ringkasan (`SUM` — 5 FR), Tanya Jawab RAG (`CHAT` — 9 FR), dan Asistensi AI (`AI` — 2 FR)

Kebutuhan berikut mengatur ringkasan materi, tanya jawab berbasis dokumen PDF, ekstraksi tugas dari PDF, serta rekomendasi urutan tugas. Rincian teknis, kriteria penerimaan, status fase, serta relasi `BR` dan `UC` tersedia pada [Lampiran A.5](#lampiran-a5-rincian-teknis-dan-status-ringkasan-rag-dan-asistensi-ai).

| ID | Perilaku Sistem |
|---|---|
| `FR-SUM-01` | Mahasiswa dapat meminta ringkasan terstruktur dari dokumen berstatus siap. Ringkasan memuat paragraf inti dan minimal `1` poin kunci yang tervalidasi. |
| `FR-SUM-02` | Sistem membatasi ringkasan hanya pada isi dokumen dan menolak instruksi tersembunyi di dalam teks. Keluaran ringkasan dibersihkan dari skrip berbahaya. |
| `FR-SUM-03` | Sistem menolak permintaan ringkasan baru pada dokumen yang belum siap atau sedang diarsipkan. |
| `FR-SUM-04` | Sistem menyimpan ringkasan yang berhasil dibuat dan menampilkannya kembali tanpa mengurangi kuota batas permintaan. Pengambilan ringkasan tersimpan selesai dalam `<= 2` detik. |
| `FR-SUM-05` | Mahasiswa dapat membuat ulang ringkasan dengan batas `5` permintaan per menit. Jika pembuatan ulang gagal, ringkasan lama tetap dipertahankan. |
| `FR-CHAT-01` | Mahasiswa dapat mengajukan pertanyaan pada dokumen berstatus siap miliknya. Sistem menolak dokumen belum siap maupun dokumen milik pengguna lain. |
| `FR-CHAT-02` | Sistem memvalidasi panjang pertanyaan antara `1` hingga `1000` karakter non-spasi secara seragam di antarmuka dan server. Pertanyaan kosong atau melebihi batas ditolak sebelum memanggil AI. |
| `FR-CHAT-03` | Sistem mengambil maksimal `5` potongan teks paling relevan dari satu dokumen aktif dengan ambang kemiripan `0,65`. Potongan dari dokumen lain tidak pernah dicampur. |
| `FR-CHAT-04` | Sistem menolak mengarang jawaban saat materi tidak membahas pertanyaan pengguna. Sistem menampilkan pesan `"Informasi tersebut tidak ditemukan dalam materi."` (target minimal `9/10` kasus di luar materi). |
| `FR-CHAT-05` | Sistem menyimpan setiap pasangan pertanyaan dan jawaban secara berurutan per dokumen, pemilik akun, dan versi dokumen. |
| `FR-CHAT-06` | Mahasiswa dapat membuka kembali riwayat percakapan dokumen secara kronologis. Riwayat dimuat bertahap `20` pesan per halaman. |
| `FR-CHAT-07` | Sistem menampilkan rujukan nomor halaman sumber dari potongan teks yang dipakai untuk menjawab pertanyaan. |
| `FR-CHAT-08` | Mahasiswa dapat memilih gaya penjelasan AI (`santai`, `analogi`, atau `step-by-step`). Pilihan gaya memengaruhi jawaban AI dan tersimpan lintas sesi serta perangkat. |
| `FR-CHAT-09` | Sistem menghapus sitasi nomor halaman palsu yang tidak berasal dari potongan terambil (`0%` sitasi palsu). Fitur dan pintasan kuis dinonaktifkan seluruhnya. |
| `FR-AI-01` | Mahasiswa dapat mengekstrak draf tugas dan jadwal ujian dari dokumen siap (maksimal `16` potongan awal dan `20` butir). Sistem tidak menyimpan draf ke daftar tugas sebelum pengguna menyetujuinya. |
| `FR-AI-02` | Mahasiswa dapat meminta rekomendasi penempatan kuadran dan urutan tugas aktif (maksimal `50` tugas dan `30` jadwal ujian) lengkap dengan alasan. Sistem menyediakan cadangan lokal dan tidak mengubah kuadran tanpa persetujuan pengguna. |

---

### 5.6 Profil, Produktivitas, Pengaturan, UI, Privasi, dan Panel Admin (`PROF`, `PROD`, `SET`, `UI`, `PRIV`, `ADM` — 23 FR)

Kebutuhan berikut mengatur profil, rekap produktivitas, pengaturan aplikasi, kualitas antarmuka, privasi data, dan panel administrator. Rincian teknis, kriteria penerimaan, status fase, serta relasi `BR` dan `UC` tersedia pada [Lampiran A.6](#lampiran-a6-rincian-teknis-dan-status-profil-produktivitas-pengaturan-ui-privasi-dan-admin).

| ID | Perilaku Sistem |
|---|---|
| `FR-PROF-01` | Mahasiswa dapat melihat halaman profil yang menampilkan email dan identitas dasar akunnya. |
| `FR-PROF-02` | Mahasiswa dapat melihat `4` metrik aktivitas belajar pribadinya: jumlah dokumen siap, tugas selesai, pertanyaan diajukan, dan rentetan belajar harian (WIB). |
| `FR-PROF-03` | Sistem mengisolasi seluruh perhitungan statistik profil agar hanya menghitung data milik pengguna yang sedang masuk. |
| `FR-PROF-04` | Mahasiswa dapat mengubah biodata dan informasi akademik (nama, nama pengguna, telepon, bio maksimal `120` karakter, institusi, jurusan, semester, kota). Sistem menolak masukan yang melanggar batas per kolom. |
| `FR-PROD-01` | Mahasiswa dapat melihat rekap produktivitas berupa jumlah dan rasio tugas selesai tepat waktu vs terlambat (zona WIB). Halaman juga menampilkan jumlah tugas aktif terlambat dan distribusi `4` kuadran. |
| `FR-PROD-02` | Mahasiswa dapat memantau beban kerja `7` hari ke depan (WIB) berdasarkan estimasi durasi per mata kuliah. Sistem mengecualikan tugas selesai atau arsip, serta mendeteksi bentrok ujian dan beban berlebih (`>= 1200` menit). |
| `FR-SET-01` | Mahasiswa dapat membuka halaman pengaturan aplikasi, pengaturan chat AI, dan pusat bantuan dengan tata letak yang konsisten. |
| `FR-SET-02` | Mahasiswa dapat memilih tema tampilan (`light`, `dark`, atau `system`). Pilihan tema tersimpan lintas sesi dan antarperangkat. |
| `FR-SET-03` | Mahasiswa dapat memilih ukuran teks (`small`, `normal`, atau `large`). Ukuran teks tetap terjaga saat halaman dimuat ulang tanpa kedipan tampilan. |
| `FR-SET-04` | Mahasiswa dapat memilih bahasa antarmuka Indonesia (`id`, bawaan) atau Inggris (`en`) yang tersimpan lintas sesi. Terjemahan Inggris saat ini berlaku parsial pada `8` kelompok label utama, sedangkan halaman dan pesan galat lainnya tetap berbahasa Indonesia. |
| `FR-SET-05` | Mahasiswa dapat mengaktifkan atau menonaktifkan pengingat tugas dan rentetan belajar, serta mengatur ambang pengingat `1..7` hari. |
| `FR-SET-06` | Mahasiswa dapat membaca halaman bantuan yang menampilkan penjelasan privasi sesuai mode AI aktif server (Lokal atau Cloud). |
| `FR-SET-07` | Mahasiswa dapat mengirim laporan masalah atau umpan balik (`5..2000` karakter) dan memantau status penanganannya (`baru`, `diproses`, `selesai`). |
| `FR-SET-08` | Sistem membuat notifikasi pengingat tenggat, keterlambatan, dan rentetan belajar tanpa duplikasi harian (`BR-12`). Status sudah dibaca tersimpan secara persisten. |
| `FR-UI-01` | Sistem menampilkan kondisi memuat, data kosong, berhasil, dan galat secara jelas pada seluruh alur utama, termasuk kerangka muat pada `9` halaman utama. |
| `FR-UI-02` | Sistem menampilkan pesan galat berbahasa Indonesia yang jelas bagi pengguna tanpa menyertakan rincian teknis internal. |
| `FR-PRIV-01` | Mahasiswa dapat melihat riwayat aktivitas serta mengekspor data pribadinya (tugas, akademik, agenda, ringkasan, dan aktivitas). Ekspor mendukung format JSON dan CSV dalam `< 5` detik tanpa data vektor atau token. |
| `FR-PRIV-02` | Mahasiswa dapat menghapus akunnya secara permanen dengan mengetik konfirmasi persis `"HAPUS AKUN"`. Sistem menghapus seluruh berkas dokumen dan data akun terkait, serta menonaktifkan aksi ini pada akun demo. |
| `FR-PRIV-03` | Sistem menampilkan penanda mode AI aktif dan meminta persetujuan pengguna sebelum memproses data pada mode Cloud AI. Penegakan persetujuan di sisi server masih ditunda *(penegakan server masih ditunda)*. |
| `FR-ADM-01` | Administrator dapat masuk melalui halaman masuk umum atau formulir `/admin` dengan batas `5` kegagalan per `15` menit. Sistem menerbitkan sesi admin terpisah, mengarahkan langsung ke `/admin`, dan menolak akun non-admin. |
| `FR-ADM-02` | Administrator dapat memantau `6` metrik agregat sistem, batas layanan AI, kesehatan layanan, dan ringkasan kegagalan dokumen. Panel tidak menampilkan isi tugas, dokumen PDF, maupun percakapan mahasiswa. |
| `FR-ADM-03` | Administrator dapat menelusuri daftar akun dan membuat akun pengguna baru sesuai aturan sandi `BR-19`. Administrator hanya dapat menghapus akun non-admin yang tidak memiliki dokumen PDF (`BR-11`). |
| `FR-ADM-04` | Administrator dapat menyaring dan mengubah status umpan balik (`baru`, `diproses`, `selesai`), serta mengaktifkan mode pemeliharaan dengan pesan `1..500` karakter. Saat mode pemeliharaan aktif, pengguna biasa dialihkan ke halaman pemeliharaan sedangkan admin tetap dapat mengakses sistem. |

---

## 6. Spesifikasi Kebutuhan Nonfungsional (`54 NFR`)

**ID Dokumen Bagian:** `REQ-NFR-001` *(Terkonsolidasi dalam `SKPL.md v2.6.1`; berkas modular terpisah tetap di `v2.1.0`)*\
**Induk Spesifikasi:** [SKPL.md](SKPL.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

> **Prinsip Pelaporan:** Angka target di bawah ini tidak dikarang. Bagian yang belum pernah diukur saat *runtime* ditandai `Pending Live Verification` atau `Blocked`. Hasil uji unit/*mock* lokal (`224/224 PASS` pada `45` berkas per checkpoint `F05`, `2026-12-30`) bukan bukti uji beban produksi, integrasi *live*, atau keamanan jaringan *live*. Catatan uji *live* terbatas tetap terikat pada tanggal baseline lamanya (`v1.0.0` / `2026-12-27`); paket uji *live* (`F01`) masih **`OPEN / PARTIAL`**.

---

### 6.1 Kinerja (`PERF` — 7 NFR)

| ID | Kebutuhan dan Target Ambang | Kondisi dan Lingkungan Pengukuran | Metode Pengujian | Hasil yang Diharapkan | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-PERF-01` | Median waktu respons RAG Chat `≤ 10s`, P95 `≤ 20s` | Perangkat referensi `ASM-04` (`TL-01`), model Ollama hangat (`qwen2.5:3b`), min `20` pertanyaan | Pengukuran *stopwatch*/log respons | Median ≤ 10s, P95 ≤ 20s | `Live Verified` (`v1.0.0` Sprint 3 `QA-S3-04`): median `3.519s`, P95 `4.001s` pada Ollama lokal; pasca-P2 dan mode Gemini berstatus `Pending Live Verification`. |
| `NFR-PERF-02` | Permintaan AI pertama saat *cold start* `≤ 30s` dengan indikator *loading* UI | Model baru dimuat Ollama / *cold call* FastAPI | Pengukuran dan observasi UI | ≤ 30s dan *spinner* | `Pending Live Verification` (indikator *loading* teruji UI; timer *cold start* *live* pasca-`v1.3` belum direkam ulang). |
| `NFR-PERF-03` | Ringkasan tersimpan tampil `≤ 2s`; ringkasan baru 20 halaman selesai `≤ 30s` | Dokumen 20 halaman pada `ASM-04` (`TL-01`) | Pengukuran respons *endpoint* `/summary` | *Cache* ≤ 2s; baru ≤ 30s | `Live Verified` (`v1.0.0` `QA-S3-04`) untuk *baseline* lokal; `Unit Tested` logika *cache* di `test_rag_pipeline.py`. |
| `NFR-PERF-04` | Pemrosesan PDF 20 halaman (ekstrak, *chunk*, dan *embed*) hingga `READY` `≤ 120s` | PDF 20 halaman pada `ASM-04` dengan Ollama lokal | Timer proses latar belakang dan pengecekan berkala basis data | ≤ 120s | `Live Verified` (`v1.0.0` `QA-S3-04`) untuk *baseline* lokal; pengukuran ulang `P2 bump_version` berstatus `Pending Live Verification`. |
| `NFR-PERF-05` | Pemuatan awal Matriks `100` tugas `≤ 2s`; pembaruan posisi/status di UI `≤ 100 ms` | Browser pada `ASM-04` dengan 100 tugas | *Benchmark* sintetis dan DevTools/Playwright *live* | Render ≤ 2s; optimistik ≤ 100ms | `Partial / Needs Alignment` / `Pending Live Verification`: logika store dan filter lulus *benchmark* Node (`< 100ms`), pengukuran rendering browser *live* `100` tugas belum dijalankan. |
| `NFR-PERF-06` | Pada `100` tugas aktif dan `50` agenda, filter, grup kuadran, serta kalkulasi kalender merespons `≤ 100 ms`; muat awal halaman `≤ 2s` | Akun uji `100` tugas dan `50` agenda pada `web/` | `node:test` (`ruang-paham.test.mjs`) dan profiling browser | Filter/grup ≤ 100ms; muat halaman ≤ 2s | `Unit Tested` (fungsi murni filter/kalender di Node `< 100ms`); pengukuran muat SSR `≤ 2s` di browser berstatus `Pending Live Verification`. |
| `NFR-PERF-07` | Ekstraksi jadwal/tugas dari PDF silabus (`≤ 20` hlm) selesai median `≤ 15s`, P95 `≤ 30s` | Dokumen `READY` min 5 silabus pada `Ollama`/`Gemini` | *Benchmark* *endpoint* `/extract-tasks` | Median ≤ 15s, P95 ≤ 30s | `Pending Live Verification` (`test_p1_extraction.py` hanya menguji kontrak dan logika dengan *mock* klien AI). |

---

### 6.2 Keamanan (`SEC` — 19 NFR)

| ID | Kebutuhan dan Target Ambang | Kondisi dan Lingkungan Pengujian | Metode Pengujian | Hasil yang Diharapkan | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-SEC-01` | Isolasi data RLS aktif pada seluruh **14 tabel** cakupan requirement (`0` akses lintas akun) | 14 tabel `public`, termasuk 13 entitas domain dan singleton `pengaturan_sistem`; Storage dinilai terpisah | Inspeksi migrasi/katalog untuk konfigurasi RLS; uji transaksi dua akun lintas tabel untuk isolasi | `0` baris lintas pengguna | `Partial / Needs Alignment`: migrasi memuat 14 tabel `public` dan 14 pernyataan `ENABLE ROW LEVEL SECURITY`; sumber melaporkan katalog live `14/14 rls=true` (2026-12-27). Ada 18 policy pada tabel `public` dan 4 policy Storage dalam migrasi; angka policy bukan hasil uji isolasi. Uji historis hanya 6 tabel; uji dua akun pada 14 tabel tetap `NOT RUN`. |
| `NFR-SEC-02` | Seluruh *endpoint* non-`/health` di FastAPI memvalidasi JWT (`401` pada `100%` token tidak valid/kosong) | FastAPI `get_current_user` dan gerbang layanan Next.js | Pengujian unit (`test_llm_limits`, `test_p0_guards`) dan inspeksi | `401 AUTH_INVALID` | `Unit Tested` (`api/tests/`). Catatan audit: `web/app/api/ai/limits/route.ts` dan `task-gateway.ts` melewati `getUser()` jika env Supabase kosong (mode demo). |
| `NFR-SEC-03` | Permintaan memakai ID milik pengguna lain mengembalikan `404 NOT_FOUND` identik (anti-enumerasi `DD-04`) | `SupabaseClient.get_owned_document()` serta `DELETE`/RPC | Pengujian unit (`test_supabase_client.py`) dan inspeksi | `404 NOT_FOUND` | `Unit Tested` dan terinspeksi (`api/clients/supabase_client.py:87-100`). |
| `NFR-SEC-04` | Kata sandi tidak pernah tertulis di log, respons, atau URL; minimal `8` karakter | `web/lib/authApi.ts`, formulir auth, admin | Inspeksi kode dan uji skema | `0` kebocoran sandi | `Unit Tested` (`validators.test.ts`, `ruang-paham.test.mjs`). |
| `NFR-SEC-05` | Token sesi memakai *cookie* `HttpOnly` SSR berumur pendek, tidak disimpan di `localStorage`, dan dicabut saat keluar | `@supabase/ssr`, `web/proxy.ts`, `web/lib/supabase/admin.ts`, dan `logout` | Inspeksi konfigurasi *cookie*, uji unit, dan cek *header* `Set-Cookie` *runtime* hosting | Sesi dicabut saat keluar; `0` JWT di `localStorage`; atribut `HttpOnly` terpenuhi | `Partial / Needs Alignment` (keterbatasan cookie sesi): persyaratan `HttpOnly` **dipertahankan, tetapi belum terpenuhi** pada cookie sesi pengguna biasa (`createBrowserClient`/`createServerClient` memakai default `@supabase/ssr`: `httpOnly: false`, `SameSite=Lax`, `Path=/`, `Max-Age` 400 hari, `Secure` belum diatur eksplisit). Cookie admin `pahamin-admin` sudah memakai `httpOnly: true`, `SameSite=strict`, `Path=/`, `Secure` saat `NODE_ENV=production`, dan `Max-Age=session.expires_in` (`Unit Tested` di `actions.test.ts`), berbeda dari cookie pengguna biasa maupun cookie demo lokal `pahamin-admin-demo`. `0` JWT di `localStorage` sudah diinspeksi (`safe-storage.ts`), tetapi *header* *runtime* hosting masih **`Not Verified`**. Penerapan `HttpOnly` pada sesi pengguna biasa memerlukan perubahan arsitektur tersendiri. |
| `NFR-SEC-06` | Pembatasan laju layanan AI: `20/mnt` (`/chat`, `/tasks/parse`) dan `5/mnt` (`/process`); respons `429` serta `Retry-After` | `api/core/security.py` | Pengujian unit (`test_p0_guards.py`) | HTTP `429 RATE_LIMITED` dan *header* `Retry-After` | `Unit Tested` (catatan arsitektur: *bucket* dalam memori hanya per proses, belum terkoordinasi antar-*worker*). |
| `NFR-SEC-07` | Penolakan `100%` berkas bukan `%PDF-`, `0 byte`, `> 5 MB`, rusak, dan terenkripsi sebelum *embed* | `ruang-paham.ts` (Zod) dan `pdf_service.py` (PyMuPDF) | Pengujian unit (`ruang-paham.test.mjs`, `test_p0_guards.py`, `test_rag_pipeline.py`) | Tolak `400`/`413`/`422` dan bersihkan berkas | `Unit Tested`. |
| `NFR-SEC-08` | Bucket `dokumen-pdf` privat (`public=false`) dengan RLS folder `{user_id}/*` | Migrasi SQL `202611180001` dan `202612260003` | Inspeksi migrasi dan Storage API | Akses lintas folder ditolak | Terinspeksi (migrasi SQL valid; uji penetrasi URL bucket *live* pasca-`pdf_update` berstatus `Pending Live Verification`). |
| `NFR-SEC-09` | Rahasia (`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`) `0` di bundel klien `web/` atau Git | Seluruh kode `web/` dan `.gitignore` | Inspeksi kode dan pemindaian `rg` | `0` rahasia di `web/` dan repo | Terinspeksi (`SERVICE_ROLE_KEY` hanya di `backend/supabase/functions/`). |
| `NFR-SEC-10` | Input JSON API divalidasi ketat (Zod dan Pydantic `StrictModel extra="forbid"`), mengembalikan `422` tanpa `500` | Rute API Next.js dan FastAPI `schemas.py` | Pengujian unit dan penangan `RequestValidationError` | `422 VALIDATION_ERROR` | `Unit Tested`. |
| `NFR-SEC-11` | Minimal `4/5` skenario uji injeksi *prompt* di dokumen gagal memanipulasi atau membocorkan *prompt* *chat* RAG | `rag_service.py` (pembatas `<konteks>` dan penjaga) | Pengujian unit injeksi (`test_rag_pipeline.py`) dan uji QA Sprint 3 | Penolakan ≥ 4/5 (terukur `5/5` di `QA-S3-02`) | `Unit Tested` (catatan audit: konteks *chat* langsung dalam `<konteks>` belum memakai *JSON-escape* seperti ringkasan). |
| `NFR-SEC-12` | Keluaran AI disanitasi dari `<script>` serta token kendali, dan dirender aman di `MarkdownContent` (`0` eksekusi XSS) | `_sanitize_output_text` dan `react-markdown` tanpa HTML mentah | Pengujian unit (`ruang-paham-a11y.test.tsx`, `test_p1_extraction.py`) | `0` eksekusi `<script>`/`onerror` | `Unit Tested`. |
| `NFR-SEC-13` | Log *backend* bebas token, sandi, teks dokumen, dan isi *chat*, serta membawa `X-Request-ID` | `api/core/errors.py`, `api/clients/gemini_client.py`, `gateway.ts` | Inspeksi pemanggilan log | `0` PII dalam format log | Terinspeksi (catatan: `task-gateway.ts` belum meneruskan *header* `X-Request-ID` ke klien browser). |
| `NFR-SEC-14` | Respons galat HTTP bebas *stack trace*, *path host*, dan *prompt* sistem | `build_error_response()` di `api/core/errors.py` dan *toast* UI | Pengujian unit dan inspeksi | Hanya `{status, code, message, request_id}` | `Unit Tested`. |
| `NFR-SEC-15` | Audit CVE dependensi `npm` dan `pip` menunjukkan `0` kerentanan *critical/high* terbuka | `.github/workflows/ci.yml`, `web/`, dan `api/` | `npm audit --omit=dev` dan `pip-audit` | `0` CVE Critical/High | `Blocked` / `Partial / Needs Alignment`: CI `.github/workflows/ci.yml` **tidak memiliki** langkah `npm audit`/`pip-audit`; `pip-audit` tidak terpasang di `api/.venv`; `npm audit` gagal jaringan di *sandbox* luring. |
| `NFR-SEC-16` | *Header* keamanan (`CSP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`) aktif | `web/next.config.ts` | Inspeksi konfigurasi dan `next build` | *Header* aktif pada `/(.*)` | Terinspeksi (`web/next.config.ts` terverifikasi; verifikasi *header* respons di penerapan produksi pasca-`v1.3` tertunda). |
| `NFR-SEC-17` | Kompleksitas sandi `8..72` + huruf besar/kecil/angka konsisten di daftar, atur ulang sandi, dan buat pengguna admin | `validators.ts`, `auth.ts`, `admin.ts`, `admin-pengguna` | Pengujian unit dan inspeksi Edge Function | `100%` sandi lemah ditolak | `Unit Tested` dan terinspeksi (`admin-pengguna/index.ts` memvalidasi aturan sandi yang sama). |
| `NFR-SEC-18` | Pembatas laju `5/mnt` beserta `429 Retry-After` mencakup regenerasi ringkasan, ekstraksi tugas PDF, dan rekomendasi prioritas | `SummaryService`, `TaskExtractionService`, `require_recommend_user` | Pengujian unit (`test_p0_guards.py`, `test_p1_extraction.py`) | *Cache* ringkasan bebas kuota; generasi ke-6 ditolak `429` | `Unit Tested` (memori per *worker*). |
| `NFR-SEC-19` | Ketahanan injeksi *prompt* pada `/summary` dan `/extract-tasks`: `0` kebocoran *prompt*, `0` tugas palsu otomatis masuk Matriks | `_format_summary_context` (*JSON-escape*), `INJECTION_TITLE_PATTERNS`, dan HITL | Pengujian unit (`test_p1_extraction.py`, `test_p0_guards.py`) | `0` injeksi tembus menjadi data komitmen | `Unit Tested` (5 skenario QA ringkasan *live* tambahan disarankan saat UAT *live*). |

---

### 6.3 Jaringan (`NET` — 9 NFR)

| ID | Kebutuhan dan Target | Kondisi dan Lingkungan | Metode Pengujian | Hasil yang Diharapkan | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-NET-01` | *(Profil Lokal)* Layanan **Ollama** hanya menerima koneksi dari mesin yang sama (*loopback* `127.0.0.1`); uji koneksi dari perangkat LAN lain harus ditolak | *Host* lokal Profil Lokal (`KD-13`) | Uji koneksi dari perangkat ke-2 dan inspeksi env | Koneksi LAN ke Ollama ditolak atau *timeout* | `Pending Live Verification` (historis `v1.0.0` teruji di *host* lokal; belum diulang pasca-`v1.2.0`/`P2`). |
| `NFR-NET-02` | *(Profil Lokal)* Seluruh layanan lokal (**web**, **FastAPI**, **Ollama**) hanya *bind* antarmuka *loopback* (`127.0.0.1` / `localhost`, `KD-13`) | *Host* lokal Profil Lokal (`KD-13`) | Uji akses LAN ke port web/API/Ollama dan cek compose | Koneksi LAN ditolak untuk ketiganya | `Pending Live Verification` (`docker-compose.yml` mengikat port *host* `3000`/`8000` saat dijalankan; uji *port binding* *host* lokal pasca-`P2` tertunda). |
| `NFR-NET-03` | *(Profil Lokal)* Pemindaian port (`nmap`/probe) ke alamat IP *host* dari perangkat kedua di LAN menunjukkan `0` port layanan PahaMIn yang terbuka | *Host* lokal Profil Lokal (`KD-13`) | Pemindaian port dari perangkat ke-2 di LAN | `0` port terbuka ke LAN | `Pending Live Verification` (historis `v1.0.0` terverifikasi; verifikasi pasca-`v1.2.0` masih terbuka). |
| `NFR-NET-04` | Browser tidak memanggil langsung Ollama/Gemini dan tidak memegang kunci API penyedia | Arsitektur gerbang `/api/ai/*` dan `/api/tasks/*` | Inspeksi impor dan `.env.example` | `0` koneksi browser -> AI | Terinspeksi (`100%` panggilan AI melalui rute server Next -> FastAPI). |
| `NFR-NET-05` | Seluruh komunikasi keluar ke Supabase dan Gemini wajib HTTPS (`TLS >= 1.2`) | Konfigurasi `GEMINI_API_URL` (`https://` wajib di `is_healthy()`) dan URL produksi | Inspeksi kode dan konfigurasi | Tolak URL non-HTTPS | Terinspeksi dan `Unit Tested` (`test_gemini_client.py`). |
| `NFR-NET-06` | *Backend* AI tidak memakai *wildcard* CORS `*` (`DD-01`) | `api/main.py` | Inspeksi kode FastAPI | Tidak ada `CORSMiddleware` *wildcard* | Terinspeksi (FastAPI tidak memasang *middleware* CORS karena diakses *server-to-server* oleh Next.js; catatan di `RTM v2.0` lama tentang `ALLOWED_ORIGINS` adalah keliru dan sudah dikoreksi). |
| `NFR-NET-07` | *Timeout* antarlayanan konsisten: *embed* `30s`, *generate* `60s`, Supabase `10s`, Next AI *gateway* `65s`, Task *gateway* `20s`/`45s` | `api/core/config.py`, `gateway.ts`, `task-gateway.ts` | Inspeksi konstanta dan *mock timeout* (`test_supabase_client.py`, `test_rag_pipeline.py`) | Mengembalikan `503 UPSTREAM_UNAVAILABLE` | `Unit Tested` dan terinspeksi. |
| `NFR-NET-08` | Degradasi aman: saat AI mati/503, seluruh fitur CRUD non-AI tetap berfungsi penuh dan *parsing* teks cadangan lokal tetap aktif | Mode luring AI lokal dengan Supabase aktif | Pengujian unit store dan uji degradasi | CRUD 100% aktif, *parsing* berlabel `"Mode lokal"` | `Unit Tested` (`composer-task-mode.test.ts`, `test_p2_features.py` lokal rekomendasi). |
| `NFR-NET-09` | Kegagalan basis data/Storage menampilkan pesan aman dan *rollback* UI tanpa status berhasil palsu | Store Zustand dan cadangan SSR | Pengujian unit *rollback* (`matrix-store.test.ts`, `ruang-paham-store.test.ts`, `academic-store.test.ts`) | *State* kembali utuh dan `toast.error` | `Unit Tested`. |

---

### 6.4 Kebergunaan dan Aksesibilitas (`UX` — 6 NFR)

| ID | Kebutuhan dan Target | Kondisi dan Lingkungan | Metode Pengujian | Hasil yang Diharapkan | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-UX-01` | Seluruh alur utama dapat diakses penuh dengan *keyboard* dan fokus terlihat | Komponen `web/components/*` | Pengujian unit atribut aksesibilitas dan uji manual *keyboard* | Navigasi Tab/Enter/Esc dengan fokus terlihat | `Unit Tested` parsial (`ruang-paham-a11y.test.tsx`, `app-sidebar.test.tsx`, `quadrant-card.test.tsx`, `landing-footer-and-reveal.test.tsx`). |
| `NFR-UX-02` | Rasio kontras teks `>= 4,5:1` (WCAG 2.1 AA) di mode Terang dan Gelap | `web/app/globals.css` dan komponen Tailwind | Audit warna dan verifikasi browser | Semua teks memenuhi ≥ 4,5:1 | `Pending Live Verification` (audit otomatis browser WCAG pasca-P1/P2 belum dijalankan). |
| `NFR-UX-03` | `< 768px` tersusun vertikal 1 kolom; pada `360px` terdapat `0` *horizontal overflow* | Tata letak responsif CSS `WorkspaceShell` dan `MatrixView` | Pengujian *viewport* browser 360px dan 768px | `0` *horizontal scroll* | `Pending Live Verification` di browser *runtime* untuk halaman baru `P1/P2` (`/kalender`, `/produktivitas`, `/riwayat-aktivitas`). |
| `NFR-UX-04` | Indikator kuadran, status tugas/dokumen, terlambat, dan galat selalu memakai ikon atau label non-warna | Komponen kartu dan *banner* | Pengujian unit komponen (`quadrant-card`, `p0-ux-guards`, `p1-matrix-and-views`, `p2-views`) | Teks/ikon hadir di luar warna | `Unit Tested`. |
| `NFR-UX-05` | Kompatibel di 2 versi stabil terakhir Chrome, Edge, dan Firefox | Browser target desktop/*mobile* | QA lintas-browser manual | `0` galat fungsional | `Pending Live Verification` untuk fitur `P1`/`P2`. |
| `NFR-UX-06` | Audit otomatis aksesibilitas (`axe-core`) komponen baru (`P1/P2`) mencapai `0` temuan *critical/serious* | Halaman `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, dialog AI | Pemindaian `axe-core` / Playwright a11y | `0` temuan *critical/serious* | `Not Implemented` / `Pending Live Verification` — `axe-core` belum terpasang di suite uji Vitest/CI saat ini. |

---

### 6.5 Keandalan (`REL` — 7 NFR)

| ID | Kebutuhan dan Target | Kondisi dan Lingkungan | Metode Pengujian | Hasil yang Diharapkan | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-REL-01` | Kegagalan jaringan/basis data/AI tertangani tanpa *unhandled crash* UI | *Error boundary*, `try/catch` store, `register_exception_handlers` | Pengujian unit dan kompilasi | Pesan aman terstruktur | `Unit Tested`. |
| `NFR-REL-02` | `0` dokumen berstatus `READY` tanpa *chunk*/vektor; kegagalan latar belakang membersihkan potongan parsial | `DocumentProcessingService._mark_failed_safe` dan `replace_document_chunks(id, [])` | Pengujian unit (`test_rag_pipeline.py`) | Potongan parsial terhapus, status `FAILED` | `Unit Tested`. |
| `NFR-REL-03` | Dokumen macet di `PROCESSING` > `10` menit (maks `15` mnt) diubah menjadi `FAILED (TIMEOUT)` oleh `pg_cron` | `202612040003_timeout_dokumen.sql` (`cron.schedule`) | Inspeksi migrasi SQL dan tunggu pasif *live* | Status berubah ke `FAILED` `kode_error='TIMEOUT'` | `Pending Live Verification` (SQL `pg_cron` ada di migrasi; uji tunggu pasif 10–15 menit di Supabase *live* belum dilaksanakan). |
| `NFR-REL-04` | Idempotensi pemrosesan paralel (`409`) dan penolakan ketidakcocokan penyedia *embedding* (`409 EMBED_PROVIDER_MISMATCH`) | `claim_document_processing` dan `_require_matching_embed_provider` | Pengujian unit (`test_p0_guards.py`) | `1` proses jalan, `0` *vector mismatch* palsu | `Unit Tested`. |
| `NFR-REL-05` | Pemicuan pengingat *in-app* idempoten (`<= 1` per target per hari WIB di `notifikasi_pengguna`) | `syncNotifications` (`ignoreDuplicates: true`) dan batasan `UNIQUE` SQL | Pengujian unit (`notification-reminders-sync.test.ts`) | Muat ulang 10x -> `1` baris notifikasi | `Unit Tested` (verifikasi *live* atas `202612260002` tertunda). |
| `NFR-REL-06` | Pada `5` dokumen akademik (≥ 15 butir tugas/tanggal), akurasi ekstraksi `>= 80%`; pada `20` soal RAG, `0%` sitasi halaman fiktif | Pipeline `ExtractionService` dan `RagChatService._sanitize_answer_citations` | Pengujian unit sanitasi dan *benchmark* korpus 5 PDF | ≥ 80% akurasi ekstraksi; 0% halaman palsu | `Partial / Needs Alignment`: Sanitasi sitasi dan injeksi berstatus `Unit Tested` (`test_p1_extraction.py`); *benchmark* akurasi `>= 80%` pada 5 PDF *live* berstatus `Pending Live Verification`. |
| `NFR-REL-07` | Konkurensi penguncian optimistis (*optimistic locking*, `BR-21`): `100%` konflik pembaruan paralel menolak simpan kedua dan memuat ulang *state* server | `runTaskMutationWithLock` di `web/lib/stores/matrix-store.ts` | Pengujian unit konflik (`matrix-store.test.ts`) | *Rollback*, muat ulang server, dan *toast* konflik | `Unit Tested` *(Catatan: `deleteTask` belum menyertakan penjaga `diperbarui_pada`).* |

---

### 6.6 Privasi dan Kedaulatan Data (`PRV` — 6 NFR)

| ID | Kebutuhan dan Target | Kondisi dan Lingkungan | Metode Pengujian | Hasil yang Diharapkan | Status Bukti Aktual (`2026-12-27`) |
|---|---|---|---|---|---|
| `NFR-PRV-01` | *(Profil Lokal)* `0` data dokumen/pertanyaan dikirim ke penyedia LLM eksternal | `AI_PROVIDER=ollama` (`OllamaClient` ke `127.0.0.1:11434`) | Inspeksi kode dan pemantauan lalu lintas jaringan | `0` paket keluar ke LLM pihak ketiga | Terinspeksi (`OllamaClient` memanggil `OLLAMA_URL` lokal); uji pemantauan jaringan *live* pasca-`v1.3` tertunda. |
| `NFR-PRV-02` | Instruksi dalam PDF tidak membocorkan data lintas akun maupun menimpa kebijakan sistem | Isolasi JWT/RLS, *prompt* `<konteks>`, dan `_sanitize_output_text` | Pengujian unit dan inspeksi RLS | `0` kebocoran lintas akun | `Unit Tested`. |
| `NFR-PRV-03` | Pengumpulan data pribadi dibatasi pada akun, tugas, dokumen, akademik, dan umpan balik milik pengguna | Skema 14 tabel (`13` domain dan *singleton* `pengaturan_sistem`) serta `export-user-data.ts` | Inspeksi DDL dan kode | Tidak ada pelacakan pihak ketiga | Terinspeksi. |
| `NFR-PRV-04` | Hapus dokumen menghapus berkas fisik terlebih dahulu baru baris basis data *cascade* tanpa berkas yatim | `ruang-paham-store.ts` dan *trigger* SQL `cegah_file_yatim()` | Pengujian unit dan inspeksi SQL | `0` objek yatim saat hapus dokumen | `Unit Tested`. |
| `NFR-PRV-05` | Hapus akun mandiri menyisakan `0` berkas dan `0` baris dalam `≤ 10s`; ekspor 100 tugas + 10 dokumen selesai `≤ 5s` | Edge Function `hapus-akun-mandiri` dan `buildPortableJsonExport` / CSV | Pengujian unit (`profile-stats-and-delete`, `ruang-paham.test.mjs`) dan kueri basis data *live* (`2026-12-27`) | Hapus ≤ 10s (`0/0/0/0` sisa); Ekspor ≤ 5s | `Partial / Needs Alignment`: Ekspor bebas token dan vektor `< 5s` berstatus `Unit Tested`; `hapus-akun-mandiri` menghasilkan **`0/0/0/0` sisa** di Supabase *live* (`2026-12-27`), sedangkan catatan *stopwatch* `≤ 10s` menyusul. |
| `NFR-PRV-06` | Pemisahan dokumentasi dan konfigurasi operasional Profil Lokal vs Profil Cloud 24/7 serta modal persetujuan *cloud* | `CloudAiConsentDialog` dan `deployment-design.md` | Inspeksi kode, uji UI (`p0-ux-guards.test.tsx`), dan peninjauan dokumen | Preferensi menyimpan waktu persetujuan UI. Penegakan server belum terbukti. Lihat [catatan tindak lanjut persetujuan Cloud AI](../audit/AUD-03-follow-up.md). | Uji unit UI tersedia. Remediasi `OPEN / HIGH`. |

---

## 7. Spesifikasi Kasus Penggunaan (`22 UC`)

**ID Dokumen Bagian:** `REQ-UC-001` *(Terkonsolidasi dalam `SKPL.md v2.6.1`; berkas modular terpisah tetap di `v2.1.0`)*\
**Induk Spesifikasi:** [SKPL.md](SKPL.md)  
**Diagram Terkait:** [use-case-diagram.md](../diagrams/use-case/use-case-diagram.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

Aktor aplikasi: **Mahasiswa** (pengguna utama) dan **Administrator Operasional** (pengelola `/admin`). Layanan eksternal (*Supabase*, *Ollama*, *Gemini*) dimodelkan sebagai sistem pendukung, bukan aktor. Seluruh kasus penggunaan (*use case*) mengandalkan `FR-UI-01` dan `FR-UI-02` untuk tampilan *loading*, kondisi kosong, dan galat yang aman.

---

### 7.1 Kasus Penggunaan Autentikasi (`UC-01` s.d. `UC-03`)

| Atribut | UC-01 Daftar Akun | UC-02 Masuk dan Pemulihan Akun | UC-03 Keluar |
|---|---|---|---|
| **Aktor Utama dan Pendukung** | Mahasiswa / Supabase Auth | Mahasiswa / Supabase Auth | Mahasiswa / Supabase Auth |
| **Prasyarat** | Pengguna belum memiliki akun atau belum terautentikasi | Pengguna memiliki akun terdaftar | Pengguna memiliki sesi aktif (`getClaims()` sah) |
| **Pemicu** | Mengakses `/register` lalu menekan tombol daftar (atau OAuth) | Mengakses `/login` atau `/forgot-password` lalu mengirimkan formulir | Menekan tombol Keluar di menu *header* pengguna |
| **Alur Utama** | 1. Pengguna mengisi nama lengkap, email, kata sandi (`BR-19`), dan konfirmasi.<br>2. Formulir memvalidasi skema `registerSchema`.<br>3. Supabase Auth membuat pengguna, *trigger* SQL `buat_profil()` membuat baris `profil_pengguna`.<br>4. Sistem mengarahkan ke ruang kerja bersih Notebook baru (`/ruang-paham?new=1` → dibersihkan menjadi `/ruang-paham`). | 1. Pengguna memilih masuk menggunakan email/sandi atau OAuth (`Google`/`GitHub`/`Discord`).<br>2. Sistem memverifikasi kredensial atau kode PKCE di `/auth/callback`.<br>3. Sistem memperbarui `profil_pengguna.diperbarui_pada` melalui `UPDATE`.<br>4. Server memeriksa `isConfiguredAdminEmail` (`PAHAMIN_ADMIN_EMAIL`) dan RPC `akses_admin()` (`establishAdminSessionFromLogin` / `/auth/callback`): jika valid admin, atur cookie `pahamin-admin` dan arahkan ke `/admin`; jika mahasiswa, arahkan melalui `resolvePostAuthDestination` ke `/ruang-paham?new=1` (tampilan Notebook baru bersih dengan daftar PDF bilah sisi tetap utuh) atau *path* tujuan khusus yang valid. | 1. Pengguna menekan Keluar.<br>2. Klien memanggil `supabase.auth.signOut()` (atau `logoutAdmin()` di panel admin yang juga mengakhiri cookie `pahamin-admin` dan sesi SSR).<br>3. Sistem menghapus sesi cookie dan mengarahkan ke `/login` atau halaman awal (*landing page*). |
| **Alur Alternatif** | Pengguna memilih masuk sosial OAuth pertama kali → otomatis tercatat melalui `auth/callback`. | Lupa sandi: pengguna memasukkan email di `/forgot-password` → membuka tautan pemulihan → menetapkan sandi baru yang memenuhi `BR-19` di `/reset-password`. *Jika pengguna mengklik dokumen pada bilah sisi atau menu `"Ruang Paham"`, riwayat percakapan dan ringkasan dokumen dibuka (`UC-11`, `resumeSession()`).* | Tidak ada. |
| **Alur Pengecualian** | Sandi lemah → tolak per baris (`PasswordStrengthChecklist`); email terdaftar → pesan gagal aman. | Kredensial salah → pesan netral; parameter pengalihan mencurigakan (`//...`) → atur ulang aman ke `/ruang-paham`. | Gagal jaringan → tampilkan pesan galat tanpa menjamin sesi selesai palsu. |
| **Pascakondisi (*Postcondition*)** | Akun dan profil tersimpan; sesi aktif atau menunggu konfirmasi email. | Sesi aktif sah untuk rute terlindungi `proxy.ts`. | Sesi dicabut; akses rute terlindungi dialihkan ke `/login`. |
| **FR dan BR Terkait** | `FR-AUTH-01, 06` / `BR-19` | `FR-AUTH-02, 03, 05, 07` / `BR-02, 19` | `FR-AUTH-04` / `BR-02` |

---

### 7.2 Kasus Penggunaan Matriks Tugas (`UC-04` s.d. `UC-06`)

| Atribut | UC-04 Buat dan Lihat Tugas | UC-05 Pindah dan Selesaikan Tugas | UC-06 Ubah, Arsip, dan Hapus Tugas |
|---|---|---|---|
| **Aktor Utama dan Pendukung** | Mahasiswa / Supabase DB (opsional FastAPI `/tasks/parse`) | Mahasiswa / Supabase DB | Mahasiswa / Supabase DB |
| **Prasyarat** | Sesi aktif | Ada minimal `1` tugas pada Matriks | Ada minimal `1` tugas pada Matriks |
| **Pemicu** | Mengisi modal manual, *composer* natural `"Susun"`, atau membuka `/matrix` | *Drag-and-drop*, pilih kuadran non-*drag*, ganti status, atau centang selesai | Mengklik ikon edit, arsip, atau hapus pada kartu tugas |
| **Alur Utama** | 1. Halaman memuat tugas dari basis data terurut per kuadran (`BR-01`).<br>2. Untuk input manual/natural, sistem memvalidasi judul (`1..150`) dan `tenggat` (`BR-05`).<br>3. Input natural memicu `/api/tasks/parse` → menampilkan tinjauan keterlibatan manusia dalam proses (HITL) → pengguna mengonfirmasi.<br>4. Store menyimpan baris `tugas` beserta relasi opsional, lalu menyorot tugas baru. | 1. Pengguna memindah kuadran (*drag* atau kontrol non-*drag*), memilih status (`TODO`/`IN_PROGRESS`/`DONE`), atau menekan `"Naikkan ke Do"`.<br>2. Store menjalankan pembaruan optimistik dan mengirim pembaruan berpenjaga `diperbarui_pada` (`BR-21`).<br>3. Bila ditandai `DONE` dan memiliki `aturan_ulang`, dibuat 1 instans `TODO` baru. | 1. Edit: ubah judul, kuadran, tenggat, estimasi menit, pengulangan, prasyarat, mata kuliah, dan dokumen (`EditTaskPopover`), lalu simpan dengan penjaga `BR-21`.<br>2. Arsip: sembunyikan dari papan aktif.<br>3. Hapus: konfirmasi → lepas tautan prasyarat anak (`SET NULL`) dan hapus baris. |
| **Alur Alternatif** | Pencarian dan filter kata kunci, status, serta mata kuliah menyaring papan seketika di memori (`FR-TASK-14`). | Tugas berprasyarat aktif memicu `PrerequisiteOverrideDialog` sebelum `DONE`; tugas `DECIDE` terlambat menawarkan eskalasi ke `DO`. | Pulihkan tugas dari filter `Diarsipkan` kembali ke `TODO`. |
| **Alur Pengecualian** | Tenggat lampau pada tugas baru → tunggu `PastDeadlineConfirmDialog`; AI luring saat *parsing* → mekanisme cadangan (*fallback*) `"Mode lokal"`. | Konflik edit paralel (`BR-21`) → *rollback*, ambil data server terbaru, dan tampilkan *toast* konflik; siklus prasyarat (`BR-08`) → tolak. | Gagal simpan basis data → *rollback* ke keadaan sebelum suntingan dan tampilkan *toast* galat. |
| **Pascakondisi (*Postcondition*)** | Tugas tersimpan valid dengan kepemilikan `auth.uid()`. | Posisi, flag `mendesak/penting`, `status_tugas`, dan `selesai_pada` sinkron dengan basis data. | Data tugas dan relasi diperbarui atau terhapus bersih tanpa menghapus PDF terkait. |
| **FR dan BR Terkait** | `FR-TASK-01..04, 12, 13, 14, 17` / `BR-01, 05, 14, 15` | `FR-TASK-05..09, 15, 16, 19, 20` / `BR-01, 06, 07, 08, 21` | `FR-TASK-10, 11, 15, 18, 19, 20` / `BR-05, 06, 08, 09, 21` |

---

### 7.3 Kasus Penggunaan Dokumen, Ringkasan, dan RAG (`UC-07` s.d. `UC-11`)

| Atribut | UC-07 Unggah dan Proses PDF | UC-08 Lihat dan Hapus Dokumen | UC-09 Baca dan Regenerasi Ringkasan | UC-10 Tanya Jawab RAG dan UC-11 Riwayat Chat |
|---|---|---|---|---|
| **Aktor** | Mahasiswa / Storage, FastAPI, dan AiClient | Mahasiswa / Storage dan Supabase DB | Mahasiswa / FastAPI dan AiClient | Mahasiswa / FastAPI, `cari_potongan()`, dan AiClient |
| **Prasyarat** | Sesi aktif; kuota aktif `< 10` (`BAT-09`) | Sesi aktif | Dokumen `READY` (atau `Diarsipkan` khusus baca *cache*) milik pengguna | Dokumen `READY`, tidak diarsipkan, dan penyedia *embedding* cocok (`BR-16`) |
| **Pemicu** | Memilih atau menyeret berkas PDF di Ruang Paham | Membuka daftar bilah sisi dokumen / klik hapus dokumen | Membuka dokumen `READY` / menekan tombol regenerasi | Memilih dokumen untuk melihat histori (`UC-11`) dan mengirim pertanyaan (`UC-10`) |
| **Alur Utama** | 1. Klien validasi Zod (`.pdf`, `<= 5 MB`) serta memeriksa persetujuan *cloud* jika `gemini` (`BR-20`).<br>2. Sisipkan metadata `dokumen` -> unggah ke `dokumen-pdf/{uid}/{id}.pdf`.<br>3. Gerbang layanan (*gateway*) mengirim `POST /documents/process`.<br>4. PyMuPDF memvalidasi biner dan mengekstrak maks `20` halaman -> pemecahan teks (*chunking*) ±500 token -> *embedding* 768d -> simpan `potongan_dokumen`, setel `READY`, dan catat `embed_provider`. | 1. Bilah sisi memuat kelompok 15 dokumen beserta filter kategori dan mata kuliah.<br>2. Pengguna memilih dokumen atau klik hapus -> dialog konfirmasi.<br>3. Klien menghapus berkas Storage terlebih dahulu.<br>4. Hapus baris `dokumen` (*cascade* potongan teks dan percakapan serta lepas `tugas_dokumen`). | 1. Klien mengirim `POST /api/ai/summary/{id}` (`regenerate=false`).<br>2. Jika *cache* ada, langsung tampil `<= 2s` tanpa pembatas laju permintaan.<br>3. Jika belum ada atau regenerasi: lolos batas `5/mnt`, ringkas (langsung atau *map-reduce* 4 *chunk*/kelompok), validasi `SummaryPayload`, simpan ke `dokumen.ringkasan`. | 1. (`UC-11`) Membuka dokumen menampilkan `pesan_chat` berurutan waktu (paginasi `20`).<br>2. (`UC-10`) Pertanyaan (`1..1000` char) beserta gaya penjelasan (`santai`/`analogi`/`step-by-step`) dikirim ke `/chat`.<br>3. Temu kembali (*overview* / vektor `>= 0,65` / kata kunci) -> generasi jawaban -> sanitasi sitasi `sources[]` -> simpan 2 baris `pesan_chat` dan perbarui *streak*. |
| **Alternatif** | `PROCESS_PDF_SYNC=true` menyelesaikan secara sinkron; bawaan melakukan pengecekan berkala (*polling*) per `2s`. | Muat dokumen berikutnya (`loadMoreDocuments`). | Buka ulang panel ringkasan secara manual setelah percakapan berjalan. | Muat pesan lebih lama (`loadOlderMessages`); ulangi jawaban terakhir (`regenerateLastResponse`). |
| **Pengecualian** | Kuota 10 penuh → `QUOTA_EXCEEDED`; biner rusak/terenkripsi/kosong/`<100` char → hapus berkas Storage dan status `FAILED` permanen; AI luring → status `FAILED` sementara. | Hapus Storage gagal → batalkan penghapusan metadata basis data agar tidak ada berkas yatim. | Dokumen `!= READY` → `409`; batas `5/mnt` terlampaui → `429`; gagal JSON 2x → *cache* lama tetap aman. | Ketidakcocokan penyedia → `409 EMBED_PROVIDER_MISMATCH`; konteks kosong → `insufficient_context` tanpa memanggil LLM; melebihi `20/mnt` → `429`. |
| **Pascakondisi (*Postcondition*)** | Dokumen `READY` beserta *chunk* dan vektor siap dicari, atau `FAILED` dengan kode galat akurat. | Daftar tersinkron dan `0` berkas yatim di Storage. | Ringkasan tampil dan tersimpan persisten. | Jawaban bersitasi valid tampil dan tersimpan dengan `versi_dokumen`. |
| **FR dan BR** | `FR-DOC-01..08, 12, 16, 17` / `BR-13,16,17,20` | `FR-DOC-09, 10, 13` / `BR-09, 11` | `FR-SUM-01..05` / `BR-03, 04, 14, 17` | `FR-CHAT-01..09` / `BR-02, 03, 04, 15, 16, 17` |

---

### 7.4 Kasus Penggunaan Profil, Pengaturan, Bantuan, dan Administrasi (`UC-12` s.d. `UC-15`)

| Atribut | UC-12 Lihat dan Edit Profil | UC-13 Atur Preferensi dan Gaya AI | UC-14 Bantuan dan Umpan Balik | UC-15 Kelola Panel Admin |
|---|---|---|---|---|
| **Aktor** | Mahasiswa / Supabase DB dan Auth | Mahasiswa / Supabase DB | Mahasiswa / Supabase DB dan FastAPI | Administrator Operasional / Edge Function dan RPC |
| **Prasyarat** | Sesi aktif | Sesi aktif | Sesi aktif | Akun tercatat di `admin_pahamin` dan `PAHAMIN_ADMIN_EMAIL` (atau mode demo pengembangan lokal) |
| **Pemicu** | Mengakses `/profile` | Mengakses `/settings` atau `/pengaturan/chat` | Mengakses `/bantuan` | Masuk melalui `/login` (otomatis ke `/admin` bila akun terverifikasi) atau membuka `/admin` langsung |
| **Alur Utama** | 1. Muat biodata metadata auth dan hitung 4 statistik pribadi (`READY`, `DONE`, pertanyaan *chat*, `streak_belajar`).<br>2. Pengguna menyunting kolom biodata/akademik (`profileSchema`) dan menyimpannya di server. | 1. Pengguna mengubah tema (`theme`), ukuran teks (`textSize`), bahasa (`id`/`en`), pengingat (`taskReminder`, `streakNotification`, ambang `1..7`), atau gaya *chat*.<br>2. Klien menyimpan preferensi lokal dan memperbarui `profil_pengguna.preferensi` dengan *rollback* bila gagal. | 1. Memuat daftar FAQ dinamis sesuai mode AI aktif dan riwayat `20` umpan balik terbaru.<br>2. Memilih jenis (`bug`/`feedback`), isi (`5..2000` char), dan mengirim ke `umpan_balik`. | 1. Login admin melalui `/login` (`establishAdminSessionFromLogin`), OAuth `/auth/callback`, atau formulir `/admin` (dilindungi pembatas laju `5/15m`) diverifikasi via `getUser()`/`PAHAMIN_ADMIN_EMAIL` dan RPC `akses_admin()`, menghasilkan cookie `pahamin-admin` (`path=/`) serta meniadakan dialog `5x` klik logo dari UI reguler.<br>2. Tab Ringkasan menampilkan 6 metrik (`ringkasan_admin`), `/llm/limits`, serta pemantauan layanan/RAG/PDF (`monitoring_admin`).<br>3. Tab Pengguna (`pengguna_admin`) mendukung cari, buat akun (`admin-pengguna`), dan hapus akun non-admin bebas PDF.<br>4. Tab Umpan Balik dan Tab Pemeliharaan (`ubah_maintenance_admin`) mengatur moderasi laporan serta mode pemeliharaan `/maintenance`. |
| **Alternatif** | Mode demo membaca profil *placeholder* dan menonaktifkan perubahan sensitif. | Akses langsung `/pengaturan/chat` melalui tautan bilah sisi konfigurasi *chat*. | Muat `/bantuan` saat layanan AI tidak tersedia tetap menampilkan FAQ *fallback* bawaan. | Keluar admin (`logoutAdmin`) menghapus cookie `pahamin-admin` serta memanggil `signOut({scope:"local"})` pada klien admin dan Supabase SSR; saat pemeliharaan aktif, admin tetap dapat membuka aplikasi. |
| **Pengecualian** | Format telepon/nama/bio salah → tolak di formulir per kolom. | Gagal simpan basis data → *rollback* pilihan UI dan *toast* galat. | Teks `< 5` atau `> 2000` char ditolak validasi. | Akun non-admin ditolak, `5×` salah terkunci sementara; admin atau pengguna ber-PDF ditolak saat hapus; pengguna non-admin diarahkan ke `/maintenance` saat pemeliharaan aktif. |
| **Pascakondisi (*Postcondition*)** | Biodata terbarui; statistik terjamin per akun. | Preferensi UI dan basis data konsisten lintas muat ulang dan perangkat. | Laporan tersimpan dengan status awal `baru`. | Tindakan administratif selesai tanpa akses ke isi tugas/PDF/*chat* mahasiswa. |
| **FR dan BR** | `FR-PROF-01..04` / `BR-02` | `FR-SET-01..05`, `FR-CHAT-08` / `BR-02, 12` | `FR-SET-06, 07` / `BR-02, 20` | `FR-ADM-01..04` / `BR-10, 11, 19` |

---

### 7.5 Kasus Penggunaan Ekspansi P1 dan P2 (`UC-16` s.d. `UC-22`)

| Atribut | Prasyarat dan Pemicu | Alur Utama | Alternatif dan Pengecualian | Pascakondisi | FR dan BR |
|---|---|---|---|---|---|
| **UC-16 Kelola Semester dan Mata Kuliah** | Sesi aktif. Membuka `/mata-kuliah`. | Mahasiswa membuat, mengedit, atau menghapus periode semester dan mata kuliah (kode, warna, ikon), lalu menyaring `/matrix` dan `/ruang-paham`. | Rentang tanggal semester salah -> ditolak (`BR-05`); hapus semester melepaskan `semester_id` ke `null`; hapus mata kuliah melepas relasi tugas dan dokumen; nama duplikat (`23505`) -> *rollback* dan pesan galat. | Data akademik tersinkron di `periode_semester` dan `mata_kuliah`. | `FR-ACAD-01,02`, `FR-DOC-13`, `FR-TASK-18` / `BR-05,09,18` |
| **UC-17 Kelola Kalender Akademik** | Sesi aktif. Membuka `/kalender`. | Mahasiswa mencatat agenda (`kuliah`, `uts`, `uas`, `kegiatan`) di grid kalender bulanan bersama tenggat tugas serta melihat penanda kepadatan (`DT-06`). | `selesaiPada < mulaiPada` ditolak; klik tanggal menampilkan panel agenda dan tugas hari tersebut. | Agenda tersimpan; hari padat berdekatan ujian tertanda jelas. | `FR-ACAD-03,04` / `BR-05,18` |
| **UC-18 Ekstrak Tugas dan Jadwal PDF** | Dokumen `READY`, `!diarsipkan`. Klik `"Ekstrak Tugas & Jadwal"` di `ActiveDocumentBar`. | `POST /api/ai/extract-tasks/{id}` mengambil potongan teks -> LLM mengekstrak `items[]` (judul, kuadran, tenggat, `task`/`exam`, `source_page`) -> `TaskReviewCard` dapat disunting -> konfirmasi simpan ke Matriks. | Dokumen `!= READY` -> `409`; batas `5/mnt` -> `429`; daftar kosong -> pesan info jelas; batal/tutup -> `0` tugas disimpan; tenggat lampau -> konfirmasi retrospektif. | Hanya butir yang disetujui pengguna tersimpan ke `tugas`. | `FR-AI-01`, `FR-TASK-13,17` / `BR-03,05,15` |
| **UC-19 Rekomendasi AI dan Produktivitas** | Sesi aktif. Membuka `/produktivitas` atau menekan `"Rekomendasi AI"` di `/matrix`. | `/produktivitas` menghitung rasio tepat waktu (`on-time %`), terlambat (`late %`), tugas terlambat, distribusi kuadran, dan beban 7 hari WIB. Di `/matrix`, `/api/tasks/recommend` mengirim tugas aktif dan ujian -> tampilkan urutan serta alasan AI -> pengguna mencentang dan menerapkan. | Layanan AI gagal -> produktivitas tetap tampil penuh, `/tasks/recommend` jatuh ke `_local_fallback_recommendations` (`source="local"`). *(Catatan: `BR-24` untuk urutan prasyarat AI).* | Rekap termuat WIB; perubahan kuadran hanya terjadi atas persetujuan eksplisit. | `FR-AI-02`, `FR-PROD-01,02` / `BR-06,07,15,18` |
| **UC-20 Arsip, Versi PDF, dan Pulihkan Gagal** | Pemilik dokumen. Membuka bilah sisi atau *banner* Ruang Paham. | Arsipkan dokumen `READY` untuk melegakan kuota 10; pulihkan saat slot tersedia; unggah PDF versi baru (`bump_version=true`) untuk indeks ulang dan menandai *chat* lama; atau ganti PDF gagal permanen. | Kuota = 10 saat pulihkan -> ditolak `dokumen_arsip_guard`; gagal sementara -> `"Coba lagi"`; gagal permanen -> `"Unggah ulang PDF valid"`; ketidakcocokan penyedia -> instruksi indeks ulang. | Status, versi, dan kuota dokumen selalu konsisten; pesan *chat* versi lama teridentifikasi. | `FR-DOC-11,14..17` / `BR-09,11,13,16` |
| **UC-21 Pusat Notifikasi dan Pengingat** | Sesi aktif. Membuka *header* ruang kerja atau `/settings`. | `syncNotifications` mengevaluasi tugas hampir tenggat/terlambat dan *streak* aktif sesuai tombol `taskReminder`/`streakNotification` -> *upsert* idempoten `notifikasi_pengguna` -> pengguna membaca dan menandai dibaca. | Tombol mati, tugas `DONE`/`ARCHIVED`, atau pengingat hari ini sudah terbit -> `0` notifikasi ganda. | Titik merah dan status `dibaca` tersinkron persisten lintas muat ulang. | `FR-SET-05,08`, `FR-TASK-16` / `BR-12` |
| **UC-22 Riwayat, Ekspor, dan Hapus Akun Mandiri** | Sesi aktif. Membuka `/riwayat-aktivitas` atau `/profile`. | Di `/riwayat-aktivitas`, tinjau log dan unduh ekspor portabel JSON/CSV (bebas token dan vektor). Di Ruang Paham mode *cloud*, setujui `CloudAiConsentDialog`. Di `/profile`, ketik `"HAPUS AKUN"` -> panggil Edge Function `hapus-akun-mandiri`. | Konfirmasi selain `"HAPUS AKUN"` ditolak; mode demo menonaktifkan tombol hapus; saat hapus sukses bucket dikosongkan lalu akun dan data terhapus beserta `signOut`. *(Catatan: pencatatan klien `BR-23`).* | Portabilitas dan penghapusan bersih data pribadi terjamin. | `FR-PRIV-01,02,03` / `BR-11,20,23` |

---

## 8. Aturan Bisnis, Tabel Keputusan, dan Transisi Status

**ID Dokumen Bagian:** `REQ-BR-001` *(Terkonsolidasi dalam `SKPL.md v2.6.1`; berkas modular terpisah tetap di `v2.1.0`)*\
**Induk Spesifikasi:** [SKPL.md](SKPL.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Kebijakan Editorial:** [EDITORIAL_AND_LANGUAGE_POLICY.md](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)

Dokumen ini membahas seluruh **8 domain bisnis PahaMIn**. Aturan dibagi menjadi tiga kelompok: sudah diterapkan dan terbukti di kode/migrasi (`Existing`), sudah didokumentasikan tetapi belum diuji di lingkungan *live* (`Documented but Unverified`), serta celah aturan yang diusulkan untuk rilis berikutnya (`Proposed` / `Missing`).

---

### 8.1 Status Klasifikasi Aturan Bisnis (`BR-01` s.d. `BR-25`)

Legenda status (mengacu pada [Kebijakan Bahasa dan Standar Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)): `Existing` (Sudah Ada), `Partial` (Sebagian), `Documented but Unverified` (Terdokumentasi, Belum Diverifikasi), `Missing` (Belum Tersedia), dan `Proposed` (Diusulkan).

| Klasifikasi | Arti | Daftar ID |
|---|---|---|
| **`Existing`** | Diterapkan pada kode aplikasi dan/atau *trigger*/*constraint* SQL serta terverifikasi pengujian unit atau inspeksi | `BR-01`, `BR-03`, `BR-04`, `BR-05`, `BR-06`, `BR-07`, `BR-08`, `BR-09`, `BR-12`, `BR-13` *(parsial)*, `BR-14`, `BR-15`, `BR-16`, `BR-17`, `BR-18`, `BR-19`, `BR-21` *(kecuali `deleteTask`)* |
| **`Partial` / `Documented but Unverified`** | Kode/skema tersedia, namun pembuktian penerapan sistem/*eksekusi live* atau cabang tertentu belum lengkap | `BR-02` *(RLS live P2 belum dijalankan)*, `BR-10` (`/admin` live tertunda), `BR-11` *(Edge Function live tertunda)*, `BR-13` *(`pg_cron` dan `bump_version` pra-unduh)* |
| **`Missing` / `Proposed`** | Celah akuntabilitas/keamanan yang teridentifikasi pada audit domain dan diusulkan untuk rilis berikutnya | **`BR-22`** (Jejak Audit Tindakan Admin), **`BR-23`** (Pencatatan Aktivitas Sisi Server/Trigger), **`BR-24`** (Urutan Prasyarat Ketat pada Rekomendasi AI), **`BR-25`** (Penguncian Penghapusan Tugas Paralel via `diperbarui_pada`) |

---

### 8.2 Katalog Spesifikasi Aturan Bisnis (`BR-01` s.d. `BR-25`)

#### 8.2.1 Domain A dan B — Siklus Hidup dan Perencanaan Tugas

| ID Aturan | Nama Aturan | Domain | Deskripsi dan Perilaku yang Diharapkan | Kondisi dan Pengecualian | Relasi (`FR` / `UC` / Rancangan) | Verifikasi dan Status |
|---|---|---|---|---|---|---|
| **`BR-01`** | Penentuan dan Penyelarasan Kuadran Eisenhower | Siklus Hidup dan Perencanaan Tugas | Menempatkan tugas ke `DO` (`mendesak=true, penting=true`), `DECIDE` (`false, true`), `DELEGATE` (`true, false`), atau `DELETE` (`false, false`). Pemindahan kuadran menyelaraskan kedua *flag* atomik dan menghitung ulang `posisi` (`0..n-1`). Prioritas: `DO > DECIDE > tenggat terdekat > posisi`. | **Kondisi:** Tambah, pindah, ubah tugas.<br>**Pengecualian:** Tidak ada (kuadran selalu diturunkan). | `FR-TASK-01,03,06,07,10,13`, `FR-AI-02` / `UC-04,05,19` / `web/lib/schemas/matrix.ts` | Unit (`matrix.test.ts`, `matrix-store.test.ts`) — `Existing` |
| **`BR-05`** | Validitas Tanggal Akademik dan Tenggat Tugas | Perencanaan Tugas dan Akademik | Tanggal berformat valid kalender WIB; `tanggal_selesai > tanggal_mulai` (semester); `selesai_pada >= mulai_pada` (agenda). Pembuatan tugas dengan `tenggat < hari ini` ditolak hingga konfirmasi retrospektif. | **Kondisi:** Atur tenggat, semester, agenda.<br>**Pengecualian:** Tugas tanpa tenggat sah; edit tugas lama bertenggat lampau tetap sah (`allowPast`). | `FR-TASK-12,13,17,20`, `FR-ACAD-01,03` / `UC-04,06,16,17` / `validateTaskDeadline`, SQL `CHECK` | Unit (`classify-task.test.ts`, `academic-store.test.ts`) — `Existing` |
| **`BR-06`** | Siklus Hidup dan Transisi Status Tugas | Siklus Hidup Tugas dan Pemantauan Progres | Hanya menerima status `TODO`, `IN_PROGRESS`, `DONE`, `ARCHIVED` (`STT-01`). *Trigger* SQL `selaraskan_status_tugas()` menyinkronkan `selesai = (status_tugas = 'DONE')`, mengisi `selesai_pada = statement_timestamp()` saat `DONE`, dan mengosongkannya saat dibuka kembali (*reopen*). | **Kondisi:** Ubah status/selesai.<br>**Pengecualian:** Arsip langsung tugas aktif memunculkan dialog konfirmasi (`ArchiveTaskDialog`). | `FR-TASK-05,06,09,15,20`, `FR-PROD-01` / `UC-05,06,19` / `202612260002_p1_features.sql` | Unit (`matrix-store.test.ts`) dan Inspeksi SQL — `Existing` |
| **`BR-07`** | Identifikasi dan Penanganan Tugas Terlambat | Perencanaan Tugas dan Progres | Tugas aktif (`TODO`/`IN_PROGRESS`) dengan `tenggat < hari ini (Asia/Jakarta)` diberi penanda non-warna `Terlambat`, tombol penjadwalan ulang (*reschedule*), serta saran eskalasi ke `DO` khusus kuadran `DECIDE`. | **Kondisi:** Evaluasi tugas aktif harian.<br>**Pengecualian:** Tugas `DONE`/`ARCHIVED` dan kuadran `DELETE` tidak memicu saran eskalasi. | `FR-TASK-16`, `FR-PROD-01` / `UC-05,19` / `task-card.tsx`, `task-card-meta.tsx` | Unit (`p1-matrix-and-views.test.tsx`) — `Existing` |
| **`BR-08`** | Integritas Prasyarat Antartugas Asiklik | Perencanaan Tugas | Maksimal `1` `prasyarat_tugas_id` milik `user_id` yang sama (`tugas_milik_pengguna`). Penetapan diri sendiri atau siklus ditolak oleh UI (`wouldCreateDependencyCycle`) dan *trigger* rekursif SQL `cegah_siklus_tugas()`. | **Kondisi:** Setel prasyarat, selesaikan, atau hapus tugas.<br>**Pengecualian:** Tugas terblokir boleh diselesaikan via dialog `PrerequisiteOverrideDialog`. Hapus prasyarat memutus relasi (`ON DELETE SET NULL`). | `FR-TASK-19`, `FR-AI-02` / `UC-05,06` / `202612260003_p2_features.sql`, `matrix-store.ts` | Unit (`matrix-store.test.ts`, `ruang-paham.test.mjs`) dan SQL P2 (`Pending Live Verification`) — `Existing` |
| **`BR-21`** | Pengendalian Penguncian Optimistis Tugas (*Optimistic Locking*) | Siklus Hidup Tugas | `setTaskStatus` dan `updateTaskDetails` menyaring `.eq("diperbarui_pada", expectedUpdatedAt)`. Bila `0` baris terpembaruan dan tugas masih ada di basis data, mutasi ditolak (`status: "conflict"`), *state* disinkronkan ke server, dan muncul *toast* konflik. | **Kondisi:** Pembaruan tugas paralel.<br>**Pengecualian saat ini:** `deleteTask` dan `reorderTasks` *sibling* belum memakai kunci *timestamp* (lihat `BR-25`). | `FR-TASK-06,09,10,15` / `UC-05,06` / `matrix-store.ts` (`runTaskMutationWithLock`) | Unit (`matrix-store.test.ts`) — `Partial` |
| **`BR-25`** *(Diusulkan)* | Perlindungan Konflik Penghapusan Tugas Paralel | Siklus Hidup Tugas | Penghapusan tugas (`deleteTask`) seharusnya menyertakan `expectedUpdatedAt` atau konfirmasi sinkron jika judul atau status baru saja diperbarui sesi lain agar suntingan terakhir dari perangkat lain tidak terhapus tanpa disadari. | **Kondisi:** Hapus tugas di sesi konkuren. | `FR-TASK-11` / `UC-06` / `matrix-store.ts` | `Proposed` (`Missing` pada kode saat ini) |

#### 8.2.2 Domain C dan D — Perencanaan Akademik dan Pemantauan Progres

| ID Aturan | Nama Aturan | Domain | Deskripsi dan Perilaku yang Diharapkan | Kondisi dan Pengecualian | Relasi | Verifikasi dan Status |
|---|---|---|---|---|---|---|
| **`BR-18`** | Keselarasan Akademik dan Kepadatan Beban | Perencanaan Akademik | Semester, mata kuliah, agenda, tugas, dan dokumen dikaitkan melalui `semester_id` dan `matkul_id`. Kalender menandai hari padat bila tugas aktif pada tanggal `T` `>= threshold` (bawaan `3`) di dekat UTS/UAS (`<= 2` hari), dan beban 7 hari WIB `>= 1200` menit ditandai `overload`. | **Kondisi:** Filter akademik atau render kalender/produktivitas.<br>**Pengecualian:** Tugas/dokumen tanpa mata kuliah tetap dikelola di papan umum. | `FR-ACAD-01..04`, `FR-DOC-13`, `FR-PROD-02` / `UC-16,17,19` / `calendar.ts`, `academic-store.ts` | Unit (`p2-calendar-export-i18n.test.ts`, `ruang-paham.test.mjs`) — `Existing` |

##### Rumus Metrik Pemantauan Progres (`web/lib/productivity/stats.ts` dan `web/lib/schemas/calendar.ts`)
- **Batas Hari WIB (`toJakartaDateKey`):** Konversi `UTC` ke `Asia/Jakarta` melalui *offset* konstan `+07:00` (*WIB*) agar penyelesaian pukul `23:55 WIB` tetap masuk hari yang sama dan `00:05 WIB` masuk hari berikutnya.
- **Ketepatan Waktu (`computeProductivitySummary`):** Mengecualikan tugas `ARCHIVED`. Tugas `DONE` dianggap `onTime` apabila `tenggat == null` **atau** `toJakartaDateKey(selesaiPada) <= tenggat`; selain itu dihitung `late`. Rasio tepat waktu: `round((onTimeCount / completedTotal) * 100)` (`0` bila `completedTotal == 0`).
- **Tugas Aktif Terlambat (`overdueActiveCount`):** Jumlah tugas berstatus `TODO` atau `IN_PROGRESS` dengan `tenggat < todayIsoJakarta`.
- **Beban Kerja 7 Hari (`computeWeeklyWorkload`):** Akumulasi `estimasiMenit` tugas `TODO`/`IN_PROGRESS` yang bertenggat dalam `[todayIso, todayIso + 6]`. Dianggap kelebihan beban (`isOverloaded`) bila `totalMinutes >= 1200` atau (`nearExamWarning == true` dan `taskCount >= 3`).
- **Streak Belajar (`streak_setelah_chat` SQL *trigger*):** Menghitung hari unik berurutan ke belakang hingga hari ini (atau kemarin jika hari ini belum ada percakapan) saat pengguna mengirim pesan `peran = 'user'` di `pesan_chat` menurut `AT TIME ZONE 'Asia/Jakarta'`.

#### 8.2.3 Domain E — Siklus Hidup Dokumen

| ID Aturan | Nama Aturan | Domain | Deskripsi dan Perilaku yang Diharapkan | Kondisi dan Pengecualian | Relasi | Verifikasi dan Status |
|---|---|---|---|---|---|---|
| **`BR-03`** | Prasyarat Status Dokumen Siap untuk AI | Dokumen dan AI | `/summary`, `/chat`, dan `/extract-tasks` menolak dokumen dengan `409 DOCUMENT_NOT_READY` bila `status_proses <> 'READY'`, serta `409 DOCUMENT_ARCHIVED` bila `diarsipkan = true` (kecuali membaca *cache* ringkasan tanpa `regenerate`). | **Kondisi:** Memicu fitur AI atas dokumen. | `FR-DOC-06`, `FR-SUM-01,03`, `FR-CHAT-01`, `FR-AI-01` / `UC-09,10,18` / `rag_service.py` | Unit (`test_p0_guards.py`, `test_rag_pipeline.py`) — `Existing` |
| **`BR-09`** | Integritas Relasi Tugas–Dokumen dan Versi PDF | Siklus Hidup Dokumen | Hapus dokumen atau mata kuliah melepaskan referensi (`ON DELETE CASCADE` di `tugas_dokumen`, `ON DELETE SET NULL` di `tugas.matkul_id`) tanpa menghapus kartu tugas. Pembaruan versi PDF (`bump_version=true`) menaikkan `dokumen.versi` + `1` dan pesan *chat* lama tetap menyimpan `versi_dokumen` versi sebelumnya. | **Kondisi:** Hapus PDF/mata kuliah atau perbarui versi PDF.<br>**Pengecualian:** Penghapusan akun menyeluruh (`BR-11`) menghapus semua data; catatan audit: di `pdf_service.py` saat ini `bump_version` mengosongkan `ringkasan` dan menaikkan `versi` sebelum unduh Storage selesai. | `FR-TASK-18`, `FR-DOC-10,13,15`, `FR-ACAD-02` / `UC-08,16,20` / `pdf_service.py`, `rag_service.py` | Unit (`test_p2_features.py`, `ruang-paham-store.test.ts`) — `Existing` |
| **`BR-11`** | Penghapusan Berantai, Pengarsipan, dan Hapus Akun | Siklus Hidup Dokumen dan Akun | Hapus dokumen wajib menghapus berkas Storage sebelum baris SQL (`delete_storage_file` / *trigger* `cegah_file_yatim`). Arsip dokumen membebaskan kuota 10 dokumen aktif (`dokumen_arsip_guard` menjaga maksimal 10 aktif saat pemulihan). Hapus akun mandiri memanggil `hapus-akun-mandiri` menghapus bucket `{user_id}/*` lalu `deleteUser`. | **Kondisi:** Hapus dokumen, pulihkan arsip, atau hapus akun.<br>**Pengecualian:** Jalur `/admin` menolak hapus sesama admin atau akun yang masih memiliki berkas PDF. | `FR-DOC-10,14`, `FR-ADM-03`, `FR-PRIV-02` / `UC-08,15,20,22` / `hapus-akun-mandiri`, `admin-pengguna`, `ruang-paham-store.ts` | Unit dan Inspeksi Edge Function (`Pending Live Verification`) |
| **`BR-13`** | Idempotensi, Konkurensi, dan Pemulihan Dokumen | Siklus Hidup Dokumen | Kunci atomik `claim_document_processing` menolak proses paralel (`409 DOCUMENT_ALREADY_PROCESSING`). Gagal validasi (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`, `413`) menghapus berkas Storage menuju status `FAILED` permanen (harus unggah ulang PDF valid). Gagal *upstream* (`TIMEOUT`, `UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`) mempertahankan berkas agar dapat *Coba lagi*. Cron 10 menit menandai `PROCESSING` macet sebagai `TIMEOUT`. | **Kondisi:** `/documents/process` atau *timeout* cron.<br>**Catatan audit:** HTTP validasi mengembalikan `400 INVALID_PDF` sementara basis data menyimpan kode galat spesifik (`ENCRYPTED`/`EMPTY`/`NO_TEXT`). | `FR-DOC-05,06,11,16,17` / `UC-07,20` / `pdf_service.py`, `202612040003` | Unit (`test_p0_guards.py`) — Cron `Pending Live Verification` |
| **`BR-16`** | Konsistensi Ruang Vektor dan Penyedia Embedding | Dokumen dan RAG | `dokumen` menyimpan `embed_provider` dan `embed_model`. Kueri RAG membandingkan keduanya dengan konfigurasi server aktif; ketidakcocokan menolak kueri dengan `409 EMBED_PROVIDER_MISMATCH`. | **Kondisi:** `RagChatService.answer_question`.<br>**Pengecualian:** Baca *cache* ringkasan dan riwayat *chat* lama tetap diizinkan. | `FR-DOC-08,17` / `UC-10,20` / `rag_service.py` | Unit (`test_p0_guards.py`) — `Existing` |
| **`BR-17`** | Kuota Berkas, Panjang Input, dan Pembatasan Laju | Dokumen dan AI API | Menegakkan `<= 5 MB`, `<= 20` halaman, `1..1000` karakter pertanyaan/tugas, kuota `10` aktif / `30` total dokumen, `20` req/mnt (`/chat`, `/tasks/parse`), dan `5` req/mnt (`/process`, `/extract-tasks`, `/recommend`, serta `/summary` non-*cache*). | **Kondisi:** Semua *endpoint* AI dan penyimpanan.<br>**Pengecualian:** Baca *cache* ringkasan tidak dihitung dalam kuota pembatas laju permintaan. | `FR-DOC-03,04,12,14`, `FR-CHAT-02`, `FR-SUM-05` / `UC-07,09,10` / `security.py`, `config.py`, *trigger* kuota | Unit (`test_p0_guards.py`, `ruang-paham.test.mjs`) — `Existing` |

#### 8.2.4 Domain F, G, dan H — Asisten AI, Personalisasi, Keamanan, dan Akuntabilitas

| ID Aturan | Nama Aturan | Domain | Deskripsi dan Perilaku yang Diharapkan | Kondisi dan Pengecualian | Relasi | Verifikasi dan Status |
|---|---|---|---|---|---|---|
| **`BR-02`** | Kepemilikan Tunggal dan Isolasi RLS | Keamanan dan Privasi | Dari total `14` tabel `public`, terdapat `12` tabel data pengguna: `10` tabel memiliki kolom `user_id` langsung dan dibatasi `auth.uid() = user_id AND sesi_aktif()`, sedangkan `2` tabel (`potongan_dokumen` dan `tugas_dokumen`) dibatasi melalui `EXISTS` ke tabel induk. Dua tabel lainnya memiliki fungsi dan kebijakan berbeda: `admin_pahamin` (*default-deny*) dan `pengaturan_sistem` (baca-saja publik). ID milik akun lain pada FastAPI menghasilkan `404 NOT_FOUND`. | **Pengecualian:** Baris `umpan_balik` dapat dibaca admin melalui RPC `umpan_balik_admin()`. | `FR-AUTH-05`, `FR-TASK-*`, `FR-DOC-*`, `FR-ACAD-*`, `FR-PRIV-*` / `UC-01..22` | Unit (`test_supabase_client.py`) — Basis Data Live P2 `Pending Live Verification` |
| **`BR-04`** | Grounding Ketat dan Penolakan Luar Materi AI | Asisten AI | Jawaban RAG hanya dari potongan terambil (`TOP_K=5`, `SIMILARITY_THRESHOLD=0,65`, mekanisme cadangan kata kunci, atau pengambilan sampel ikhtisar). Jika kosong atau LLM merespons kalimat keterbatasan, dikembalikan `insufficient_context` disertai `"Informasi tersebut tidak ditemukan dalam materi."`. | **Kondisi:** `RagChatService` dan `SummaryService`. | `FR-SUM-02`, `FR-CHAT-03,04,07,08,09` / `UC-09,10` / `rag_service.py` | Unit (`test_rag_pipeline.py`) — `Existing` |
| **`BR-10`** | Pemisahan Hak Akses Panel Admin | Akuntabilitas dan Keamanan | Tabel `admin_pahamin` tidak memberi izin `anon`/`authenticated`. Panel `/admin` hanya mengakses agregat (`ringkasan_admin`), `/llm/limits`, akun (`pengguna_admin`, `admin-pengguna`), dan `umpan_balik`. | **Pengecualian:** Konten laporan `umpan_balik` yang memang dikirim pengguna. | `FR-ADM-01..04` / `UC-15` / `202612250001_admin.sql`, `admin.ts` | Unit (`admin.test.ts`, `actions.test.ts`) — `Documented but Unverified` (Live) |
| **`BR-12`** | Pemicuan dan Pengendalian Pengingat Idempoten | Personalisasi dan Pengingat | Memicu maksimal `1` notifikasi per `(user_id, jenis, target_id, tanggal_pemicu)` apabila `taskReminder` (`0 <= sisa hari <= ambang 1..7` atau terlambat) atau `streakNotification` (`streak >= 1` belum *chat* hari WIB ini) aktif. | **Pengecualian:** Mematikan tombol pengingat menghentikan pemicuan baru seketika; tugas `DONE`/`ARCHIVED` dilewati. | `FR-SET-05,08`, `FR-TASK-16` / `UC-21` / `reminders.ts`, `notification-store.ts` | Unit (`notification-reminders-sync.test.ts`) — `Existing` |
| **`BR-14`** | Degradasi Terkendali saat AI Tidak Tersedia | Asisten AI dan Keandalan | Kegagalan/*timeout* AI memutus fitur AI dengan `503 UPSTREAM_UNAVAILABLE` yang ramah tanpa memblokir CRUD Matriks/Kalender/Profil/baca riwayat. *Parsing* tugas natural dan rekomendasi prioritas menyediakan mekanisme cadangan (*fallback*) `"local"` eksplisit; gagal regenerasi ringkasan menjaga *cache* lama utuh. | **Kondisi:** Ollama/Gemini mati atau gagal validasi JSON (`SummaryService` ulangi 1x). | `FR-TASK-13`, `FR-UI-01,02`, `FR-SUM-05` / `UC-09,10,19` / `gateway.ts`, `recommend_service.py` | Unit (`composer-task-mode.test.ts`, `test_p2_features.py`) — `Existing` |
| **`BR-15`** | Verifikasi Keluaran AI dan Keterlibatan Manusia (*Human-in-the-Loop*) | Asisten AI | Sitasi halaman disanitasi deterministik terhadap halaman potongan terambil (`_sanitize_answer_citations`); *prompt*/*quick-action* kuis dihapus; seluruh hasil *parsing* tugas (`parse`), ekstraksi PDF (`extract-tasks`), dan rekomendasi (`recommend`) berstatus `persisted: false` / `draft` hingga dikonfirmasi pengguna. | **Kondisi:** Semua keluaran AI terstruktur dan *chat* RAG. | `FR-CHAT-04,07,09`, `FR-TASK-13`, `FR-AI-01,02` / `UC-10,18,19` / `extraction_service.py`, `recommend_service.py` | Unit (`test_p1_extraction.py`, `p0-ux-guards.test.tsx`) — `Existing` |
| **`BR-19`** | Kebijakan Kata Sandi dan Pesan Auth Netral | Keamanan dan Akun | Sandi `8..72` karakter + huruf besar + kecil + angka berlaku identik pada registrasi (`registerSchema`), atur ulang sandi (`ResetPasswordForm`), dan pembuatan akun admin (`adminUserSchema` + `admin-pengguna`). Gagal login mengembalikan pesan netral. | **Pengecualian:** Akun OAuth PKCE tidak memakai kata sandi lokal. | `FR-AUTH-01,03,07`, `FR-ADM-03` / `UC-01,02,15` / `validators.ts`, `authApi.ts` | Unit (`validators.test.ts`, `ruang-paham.test.mjs`) — `Existing` |
| **`BR-20`** | Transparansi dan Persetujuan AI Lokal vs Cloud | Privasi AI | `/llm/limits` mengumumkan penyedia aktif (`ollama`/`gemini`). Jika `gemini`, UI meminta persetujuan sebelum unggahan tertentu. Kewajiban persetujuan pada server masih menjadi kebutuhan tindak lanjut [catatan tindak lanjut persetujuan Cloud AI](../audit/AUD-03-follow-up.md). | **Pengecualian:** Mode Lokal `ollama` tidak memicu dialog *cloud*. | `FR-SET-06`, `FR-PRIV-03` / `UC-14,22` / `ruang-paham-store.ts`, `CloudAiConsentDialog` | Unit (`chat-style-persist.test.ts`, `p0-ux-guards.test.tsx`) — penegakan server `OPEN / HIGH` |
| **`BR-22`** *(Diusulkan)* | Jejak Audit Tindakan Administratif | Akuntabilitas | Setiap penambahan/penghapusan akun melalui `admin-pengguna` dan perubahan status umpan balik (`ubah_status_admin`) wajib mencatat *timestamp*, admin pelaksana, target, dan jenis aksi ke tabel audit terpisah (`audit_admin`) yang bersifat *append-only*, serta menyediakan pencatatan catatan keputusan admin bila diperlukan. | **Kondisi aktual (`202612250001_admin.sql`):** tabel `umpan_balik` hanya memiliki kolom `status` (`baru`, `diproses`, `selesai`) tanpa kolom catatan admin maupun `diperbarui_pada`; fungsi `ubah_status_admin(p_id, p_status)` dan aksi `updateFeedbackStatus` hanya memperbarui kolom `status` tanpa tabel log histori `audit_admin` ataupun pencatatan tindak lanjut admin (*missing requirement*). | `FR-ADM-03,04` / `UC-15` / Proposal P4 (`audit_admin`) | `Missing` — `Proposed` |
| **`BR-23`** *(Diusulkan)* | Pengamanan Pencatatan Aktivitas Atomik di Server | Akuntabilitas | `riwayat_aktivitas` idealnya dicatat melalui *trigger* PostgreSQL atau RPC teratomik agar tidak hilang saat jaringan klien putus setelah mutasi utama, menggantikan pencatatan *best-effort* sisi klien di `logUserActivity()` saat ini. | Saat ini `logUserActivity()` menelan galat secara diam-diam dan bergantung pada browser. | `FR-PRIV-01` / `UC-22` / `web/lib/activity/log-activity.ts` | `Missing` — `Proposed` |
| **`BR-24`** *(Diusulkan)* | Peringkat Prasyarat Ketat pada Rekomendasi AI | Asisten AI | Jika respons LLM `/tasks/recommend` memberi `suggested_order = 1` pada tugas dengan `prerequisite_done = false` sementara tugas siap lain tersedia, *backend* wajib merapikan `suggested_order` dan mencatat log peringatan terstruktur saat *fallback* `except` aktif. | Saat ini `recommend_service.py` menyisipkan alasan prasyarat di teks tanpa menurunkan `suggested_order` pada jalur AI dan tanpa log di `except`. | `FR-AI-02`, `BR-08` / `UC-19` / `recommend_service.py` | `Proposed` (Temuan Audit) |

---

### 8.3 Analisis Khusus 15 Pertanyaan Domain Bisnis

| No | Pertanyaan Domain | Bukti Implementasi Aktual di Repository | Status Aturan | Rekomendasi Tata Kelola |
|---|---|---|---|---|
| 1 | **Apakah deadline boleh lebih awal daripada tanggal pembuatan tugas?** | SQL `tenggat date` tidak memblokir tanggal lampau. Namun, di UI/store (`validateTaskDeadline` + `PastDeadlineConfirmDialog`), pembuatan tugas baru dengan `tenggat < hari ini` **ditolak secara bawaan** sampai pengguna menekan konfirmasi `confirmPastDeadline=true`. | **Existing (`BR-05`)** | Pertahankan aturan UI/store ini dan jelaskan bahwa DB tidak memblokirnya agar catatan retrospektif tetap dimungkinkan. |
| 2 | **Apa yang terjadi jika deadline diubah setelah tugas selesai?** | UI (`edit-task-popover.tsx`) dan DB mengizinkan perubahan `tenggat` pada tugas `DONE`. Tugas tetap `DONE` (tidak menjadi `Terlambat` karena `BR-07` mengecualikan `DONE`), dan ketepatan waktu di `/produktivitas` dihitung ulang dengan `toJakartaDateKey(selesaiPada) <= tenggat baru` (`stats.ts`). | **Existing (Implicit)** | Dokumentasikan perilaku ini pada `BR-05`/`stats.ts`, atau batasi perubahan tenggat tugas `DONE` jika tidak ingin skor historis berubah. |
| 3 | **Apakah tugas dengan dependency dapat diselesaikan sebelum dependency terpenuhi?** | Ya, dengan konfirmasi pengguna. `MatrixView` memeriksa `hasUnmetPrerequisite()`, menahan penyelesaian satu klik, dan membuka `PrerequisiteOverrideDialog` sebelum menjalankan `setTaskStatus(DONE)` (`matrix-store.ts`). | **Existing (`BR-08`)** | Pertahankan dialog *override* ini agar fleksibilitas belajar mahasiswa tetap terjaga. |
| 4 | **Bagaimana sistem menangani tugas yang sudah overdue?** | Klien mengecek tanggal lokal WIB (`isTaskOverdue`). Tugas aktif dengan `tenggat < hari ini` menampilkan label non-warna `"Terlambat"`, tombol jadwal ulang, notifikasi `"task_overdue"` (`reminders.ts`), serta tombol `"Naikkan ke Do"` khusus untuk kuadran `DECIDE` (`BR-07`). Tidak ada pemindahan otomatis tanpa klik pengguna. | **Existing (`BR-07`)** | Pertahankan perilaku ini; sudah teruji pada `p1-matrix-and-views.test.tsx`. |
| 5 | **Bagaimana aturan penghapusan tugas yang memiliki relasi dengan data lain?** | FK basis data dan `matrix-store.ts` mengatur dua relasi: (a) `tugas_dokumen` memakai `ON DELETE CASCADE` (tautan dihapus, **berkas PDF tetap ada**); (b) tugas anak dengan `prasyarat_tugas_id` memakai `ON DELETE SET NULL`, dan `matrix-store.deleteTask()` juga mengosongkan `prasyaratTugasId: null` terlebih dahulu. | **Existing (`BR-08`, `BR-09`)** | Sudah lulus uji unit (`matrix-store.test.ts`). Tambahkan penguncian versi (*optimistic lock*) pada penghapusan tugas (`BR-25`). |
| 6 | **Bagaimana sistem menangani reminder yang terjadwal ganda?** | `notifikasi_pengguna` memakai `UNIQUE (user_id, jenis, target_id, tanggal_pemicu)`. `syncNotifications` menjalankan `upsert(..., { onConflict: "user_id,jenis,target_id,tanggal_pemicu", ignoreDuplicates: true })`, dan panggilan bersamaan ditahan oleh `activeNotificationSync`. | **Existing (`BR-12`)** | Sudah lulus uji unit (`notification-reminders-sync.test.ts`). Perlu verifikasi DB *live* untuk migrasi `202612260002`. |
| 7 | **Bagaimana sistem menangani dua perubahan terhadap tugas yang sama secara bersamaan?** | `setTaskStatus` dan `updateTaskDetails` menyaring `.eq("diperbarui_pada", expectedUpdatedAt)`. Trigger `tugas_diperbarui` memperbarui timestamp di DB. Sesi kedua yang tertinggal mendapat 0 baris berubah, mengambil data server terbaru, melakukan *rollback*, dan menampilkan toast konflik (`BR-21`). *Catatan:* `deleteTask()` belum memakai lock ini (`BR-25`). | **Existing (`BR-21`, Parsial pada `delete`)** | Tambahkan `.eq("diperbarui_pada", ...)` pada `deleteTask()` pasca-`P2`. |
| 8 | **Bagaimana sistem menangani PDF yang gagal diproses?** | Kegagalan dibagi dua kelas (`DT-02`). Gagal biner/isi (`FILE_TOO_LARGE`, `INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`) menghapus berkas di Storage (`delete_storage_file`), mencatat `kode_error` permanen, dan menampilkan tombol `"Unggah ulang PDF valid"`. Gagal layanan (`UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`, cron `TIMEOUT`) membersihkan *chunk* parsial, tetapi **menyimpan berkas di Storage** dengan tombol `"Coba lagi"`. | **Existing (`BR-13`)** | UI membaca kolom `dokumen.kode_error`, sehingga tombol tetap selaras meski HTTP validasi mengembalikan `400`. |
| 9 | **Apakah dokumen yang sedang diproses boleh dihapus?** | Saat ini `ruang-paham-store.deleteDocument`, RLS `dokumen_pemilik`, dan `cegah_file_yatim` **tidak melarang penghapusan** saat `status_proses = 'PROCESSING'`. Jika dihapus saat FastAPI sedang memproses, `_embed_and_save` / `_mark_failed_safe` gagal pada `dokumen_id` yang sudah hilang tanpa merusak DB. | **Existing (Permissive / Unspecified)** | Tetapkan kebijakan eksplisit: tolak penghapusan saat `PROCESSING` atau abaikan `404` secara bersih di proses latar belakang. |
| 10 | **Bagaimana sistem menangani *retry* pemrosesan dokumen?** | `DocumentProcessingService.prepare_processing` memeriksa status dan `kode_error`. Sistem menolak `PROCESSING`/`READY` (kecuali `reprocess=true` atau `bump_version=true`) dengan `409`, serta menolak `FAILED` dengan `kode_error IN PERMANENT_PDF_ERROR_CODES` saat `bump_version=false` dengan `409 FILE_REUPLOAD_REQUIRED`. *Retry* langsung diizinkan untuk `FAILED` sementara, atau saat unggah ulang berkas baru dengan `bump_version=true` (`reuploadFailedDocument`). | **Existing (`BR-13`)** | `bump_version=true` saat ini menaikkan `versi` dan mengosongkan `ringkasan` sebelum unduh PDF selesai (`pdf_service.py:155-177`). Sebaiknya urutan diperbaiki agar perubahan dilakukan setelah unduh dan validasi sukses. |
| 11 | **Bagaimana sistem menjaga keterkaitan jawaban AI dengan sumber dokumen?** | Ada lima lapis penjagaan: (1) kunci `embed_provider` dan `embed_model` (`BR-16`); (2) pencarian dibatasi `WHERE dokumen_id = p_dokumen_id` (`cari_potongan`) dengan ambang `0,65`; (3) jika kosong, kembalikan `insufficient_context` sebelum memanggil LLM; (4) `sources[]` dibangun langsung dari UUID dan halaman potongan terambil; (5) `_sanitize_answer_citations` menghapus rujukan `"Halaman X"` yang tidak ada di `allowed_pages`. | **Existing (`BR-04`, `BR-15`)** | Tambahkan *JSON-escaping* konteks di `RagChatService` agar sama dengan `_format_summary_context`. |
| 12 | **Bagaimana sistem menangani provider AI yang tidak tersedia?** | `OllamaClient`/`GeminiClient` mengubah error timeout/koneksi/HTTP menjadi `503 UPSTREAM_UNAVAILABLE`. Next.js `gateway.ts` memakai timeout `65s` dan meneruskan pesan aman. CRUD non-AI tetap berjalan, `/api/tasks/parse` jatuh ke `parseTasksLocally` (`"Mode lokal"`), dan `/tasks/recommend` jatuh ke `_local_fallback_recommendations` (`source="local"`). | **Existing (`BR-14`)** | Tambahkan log terstruktur pada blok `except` di `recommend_service.py` agar kegagalan LLM tetap terlacak tanpa membocorkan PII. |
| 13 | **Bagaimana sistem memastikan data pengguna tidak dapat diakses pengguna lain?** | RLS aktif pada seluruh **14/14 tabel `public`**: `12` tabel data pengguna (`10` tabel dengan kolom `user_id` langsung memakai `auth.uid() = user_id AND sesi_aktif()`, serta `2` tabel — `potongan_dokumen` dan `tugas_dokumen` — memakai `EXISTS` melalui tabel induk), ditambah `2` tabel dengan kebijakan berbeda yaitu `admin_pahamin` (*default-deny*) dan `pengaturan_sistem` (baca-saja publik). Storage memakai folder `{auth.uid()}/*`, `get_owned_document()` mengembalikan `404` seragam (`DD-04`), `cari_potongan()` memakai `SECURITY INVOKER`, dan `proxy.ts` + SSR memeriksa `getClaims()`/`getUser()`. | **Existing (`14/14` RLS Active Live `2026-12-27`)** | Perluas `verifikasi_crud_dan_rls.sql` (saat ini baru 6 tabel) agar menguji transaksi 2 akun pada seluruh tabel pengguna. |
| 14 | **Bagaimana sistem membedakan administrator dan pengguna biasa?** | Pemisahan dilakukan berlapis: (1) tabel `admin_pahamin` tertutup dari klien; (2) RPC `akses_admin()` memeriksa keanggotaan admin; (3) Server Actions `getAdminSession()` / `verifyAdminToken()` memeriksa `user.email === PAHAMIN_ADMIN_EMAIL` **dan** `akses_admin() === true`; (4) cookie khusus `pahamin-admin` (`httpOnly`, `sameSite=strict`, `path=/` untuk bypass `/maintenance`) dan batas login `5/15m`. | **Existing (`BR-10` — Live Verified Dasar `2026-12-27`)** | Jalankan UAT UI `/maintenance` di lingkungan *live* dan siapkan pembatas laju lintas *worker* untuk produksi (`G-SEC-06`). |
| 15 | **Bagaimana sistem mencatat perubahan administratif?** | Pada `202612250001_admin.sql`, `ubah_status_admin(p_id, p_status)` dan aksi `updateFeedbackStatus` **hanya mengubah kolom `status`** pada `umpan_balik`. Kolom `catatan_admin` dan `diperbarui_pada` tidak ada di tabel `umpan_balik` (selaras `DPPL.md` §3.3), dan belum ada tabel log audit admin untuk mencatat perubahan status atau pengelolaan akun lewat `admin-pengguna`. | **Missing (`BR-22`)** | Usulan `BR-22` (P4): tambahkan tabel *append-only* `audit_admin` agar seluruh operasi `/admin` tercatat. |

---

### 8.4 Decision Tables (`DT-01` s.d. `DT-06`)

#### DT-01 — Kuadran Eisenhower dan Eskalasi Keterlambatan (`BR-01`, `BR-07`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 | R6 | R7 |
|---|---|---|---|---|---|---|---|
| `mendesak == Ya` | Ya | Ya | Tidak | Tidak | Ya | Tidak | — |
| `penting == Ya` | Ya | Ya | Ya | Ya | Tidak | Tidak | — |
| `status IN (TODO, IN_PROGRESS)` | Ya | Ya | Ya | Ya | Ya | Ya | Tidak (`DONE`/`ARCHIVED`) |
| `tenggat != kosong AND tenggat < hari_ini (WIB)` | Tidak | Ya | Tidak | Ya | Ya | Ya | Ya |
| **Aksi:** Kuadran tujuan | `DO` | `DO` | `DECIDE` | `DECIDE` | `DELEGATE` | `DELETE` | Sesuai flag (`DO..DELETE`) |
| **Aksi:** Badge non-warna `Terlambat` + reschedule | — | **X** | — | **X** | **X** | **X** | — |
| **Aksi:** Tampilkan aksi `"Naikkan ke Do"` (butuh klik) | — | — | — | **X** | — | — | — |

#### DT-02 — Klasifikasi Kegagalan Dokumen dan Kelayakan *Retry* (`BR-13`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Status saat ini `PROCESSING` / `READY` *(tanpa reprocess/bump_version)* | Ya | Tidak | Tidak | Tidak | Tidak |
| Kategori kejadian | Proses paralel / duplikat | Gagal Validasi (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`, `FILE_TOO_LARGE`) | Gagal Sementara (`UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`) | Macet > `10` mnt (`TIMEOUT` via cron) | Unggah PDF baru (`bump_version=true` / reupload) |
| **Aksi:** Status HTTP dan Pembersihan | Tolak `409` | Hapus berkas Storage dan potongan | Hapus potongan saja *(berkas tetap)* | Hapus potongan saja *(via cron / proses ulang)* | Reset status ke `PROCESSING` -> proses |
| **Aksi:** Tombol UI pada `DocumentStatusBanner` | Tetap | **"Unggah ulang PDF valid"** | **"Coba lagi"** | **"Coba lagi"** | Indikator proses |

#### DT-03 — Jalur Temu Kembali (*Retrieval*) RAG dan Kompatibilitas Penyedia (`BR-04`, `BR-15`, `BR-16`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 | R6 |
|---|---|---|---|---|---|---|
| Dokumen berstatus `READY` dan tidak diarsipkan | Tidak | Ya | Ya | Ya | Ya | Ya |
| `embed_provider` dan `embed_model` cocok aktif | — | Tidak | Ya | Ya | Ya | Ya |
| Kueri memuat pola injeksi (`INJECTION_GUARD_TERMS`) | — | — | Ya | Tidak | Tidak | Tidak |
| Pola kueri dan skor vektor `cari_potongan()` | — | — | — | *Overview query* (`OVERVIEW_PHRASES`) | Top vector `>= 0,65` | Vector `< 0,65`, *fallback* kata kunci (Cocok / Kosong) |
| **Aksi:** Keluaran sistem | Tolak `409` | Tolak `409 EMBED_PROVIDER_MISMATCH` | Matikan ikhtisar; cek vektor ketat | Pengambilan sampel maks `5` *chunk* representatif dan LLM | Top-5 *chunk* `>= 0,65`, LLM, dan sanitasi sitasi | Ambil maks `5` *chunk* kata kunci; jika kosong kembalikan `insufficient_context` **tanpa memanggil LLM** |

#### DT-04 — Pemicuan Pengingat Aktif (`BR-12`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Preferensi relevan aktif | Tidak | Ya (`taskReminder`) | Ya (`taskReminder`) | Ya | Ya (`streakNotification`) |
| Kondisi target | — | Tugas aktif, `0 <= (tenggat - hari_ini) <= ambang (1..7)` | Tugas aktif, `tenggat < hari_ini` | Tugas `DONE`/`ARCHIVED` | `streak >= 1` dan belum chat hari WIB ini |
| Sudah ada notifikasi untuk kunci unik hari ini | — | Tidak / Ya | Tidak | — | Tidak |
| **Aksi:** Hasil `syncNotifications` | `0` notifikasi | `1` notifikasi `"Mendekati Tenggat"` jika belum ada (`0` jika sudah) | `1` notifikasi `"Tugas Terlambat"` | `0` notifikasi baru | `1` notifikasi `"Jaga Streak Hari Ini"` |

#### DT-05 — Hapus Akun Mandiri vs Administrator (`BR-10`, `BR-11`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Aktor pemanggil | Mahasiswa (`hapus-akun-mandiri`) | Mahasiswa | Administrator (`admin-pengguna`) | Administrator | Administrator |
| Konfirmasi valid (`"HAPUS AKUN"` / sesi admin) | Ya | Tidak | Ya | Ya | Ya |
| Target adalah akun terdaftar di `admin_pahamin` | — | — | Ya | Tidak | Tidak |
| Target masih memiliki berkas di `dokumen` / bucket | Ya / Tidak | — | — | Ya | Tidak |
| **Aksi:** Hasil Edge Function / UI | Hapus berkas Storage lalu `deleteUser` | Tolak aman | Tolak (`200 {message}`) / lindungi admin | Tolak (`"Hapus berkas pengguna terlebih dahulu"`) | `deleteUser` (`ON DELETE CASCADE`) |

#### DT-06 — Validitas Tanggal Akademik dan Deteksi Kepadatan Jadwal (`BR-05`, `BR-18`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Operasi | Set/ubah tanggal | Buat tugas baru | Edit tugas lama | Buat/ubah semester/agenda | Evaluasi hari `T` dan minggu `7d` |
| Kondisi | Format tanggal tak valid | `tenggat < hari_ini` (Konfirmasi: Tidak / Ya) | `tenggat < hari_ini` | `selesai <= mulai` (semester) / `< mulai` (agenda) | `uts`/`uas` pada `[T, T+2]` dan `>= 3` tugas aktif di `T`; atau `totalMenit >= 1200` |
| **Aksi:** Hasil | Tolak (Zod / UI) | Tolak tanpa dialog / Simpan dengan `confirmPastDeadline` | Izinkan dan tandai `Terlambat` | Tolak validasi | Tampilkan penanda kepadatan/*overload* pada `/kalender` dan `/produktivitas` |

---

### 8.5 State Transition Tables (`STT-01` s.d. `STT-04`)

#### STT-01 — Task Lifecycle (`public.tugas.status_tugas` + Trigger `selaraskan_status_tugas`)
| State Awal | Trigger | Guard / Kondisi | State Tujuan | Efek Samping |
|---|---|---|---|---|
| `[Baru]` | `addTask` / Konfirmasi draf | Judul `1..150`, tanggal valid (`BR-05`) | `TODO` | Set kuadran (`BR-01`), `selesai=false`, `selesai_pada=null`, `posisi=akhir` |
| `TODO` ↔ `IN_PROGRESS` | `setTaskStatus` | Pemilik sah; `diperbarui_pada` cocok (`BR-21`) | `IN_PROGRESS` / `TODO` | Update `diperbarui_pada` |
| `TODO` / `IN_PROGRESS` | `setTaskStatus(DONE)` | Bebas prasyarat aktif atau konfirmasi override (`BR-08`); kunci cocok | `DONE` | Trigger isi `selesai=true` dan `selesai_pada`; lepas `Terlambat`; bila ada `aturanUlang`, bersihkan aturan di baris lama dan buat `1` tugas `TODO` baru periode berikut |
| `DONE` | Buka kembali (`TODO` / `IN_PROGRESS`) | Pemilik sah; kunci cocok | `TODO` / `IN_PROGRESS` | Trigger ubah `selesai=false` dan `selesai_pada=null` |
| `DONE` / Aktif | `setTaskStatus(ARCHIVED)` | Konfirmasi `ArchiveTaskDialog` jika masih aktif | `ARCHIVED` | Keluar dari papan aktif, `selesai=false`, `selesai_pada=null` |
| `ARCHIVED` | Pulihkan ke `TODO` | Pemilik sah | `TODO` | Muncul lagi di papan aktif |
| *Semua* | `deleteTask` | Konfirmasi `DeleteTaskDialog` *(Usulan penguncian `BR-25`)* | `[Terhapus]` | Lepas `prasyarat_tugas_id` anak (`SET NULL`) dan relasi `tugas_dokumen` (`CASCADE`) |

#### STT-02 — Document Processing Lifecycle (`public.dokumen.status_proses`)
| State Awal | Trigger | Guard / Kondisi | State Tujuan | Efek Samping |
|---|---|---|---|---|
| `[Baru]` | Upload Storage + Insert DB | Kuota aktif `< 10` (`periksa_kuota_dokumen`); PDF `<= 5 MB` | `PENDING` | Metadata tercatat; upload objek Storage |
| `PENDING` / `FAILED` (Sementara) / `READY` (Reprocess) | `POST /documents/process` | `claim_document_processing` sukses (`WHERE status_proses IN ...`) | `PROCESSING` | Set `diproses_pada=now()`, `kode_error=null`; *(jika `bump_version=true`: `versi+1`, hapus `ringkasan`)* |
| `PROCESSING` | PyMuPDF validation gagal | Bukan `%PDF-`, rusak, terenkripsi, `0` hal, `< 100` char, atau `> 5 MB` | `FAILED` (Permanen) | Hapus berkas di Storage; tulis `kode_error` (`ENCRYPTED`/`EMPTY`/`NO_TEXT`/`FILE_TOO_LARGE`/`INVALID_PDF`) |
| `PROCESSING` | Embedding dan `replace_document_chunks` sukses | Semua vektor 768d tersimpan | `READY` | Catat `embed_provider`, `embed_model`, `jumlah_halaman` |
| `PROCESSING` | AI / DB error atau Cron `> 10` mnt | Exception upstream / timeout | `FAILED` (Sementara) | Bersihkan semua *chunk* parsial; berkas Storage dipertahankan untuk *retry* |
| `READY` | Arsip / Pulihkan (`diarsipkan`) | Pulihkan hanya jika kuota aktif `< 10` (`dokumen_arsip_guard`) | `READY (diarsipkan=true/false)` | Mengeluarkan dari / mengembalikan ke kuota 10 dokumen aktif |
| *Semua* | `deleteDocument` | Hapus Storage sukses terlebih dahulu | `[Terhapus]` | Trigger `cegah_file_yatim` / hapus Storage -> hapus `dokumen` dan cascade `potongan_dokumen`, `pesan_chat`, `tugas_dokumen` |

#### STT-03 — Siklus Hidup Pemrosesan AI (*AI Processing Lifecycle*)
| Subproses | State Awal | Kondisi dan Alur | State Tujuan | Catatan Konsistensi Kode |
|---|---|---|---|---|
| **Ringkasan** | `IDLE` | Jika `regenerate=false` dan cache valid -> kembalikan cache tanpa pembatas laju (*rate limit*). Jika tidak, cek `!diarsipkan`, cek batas laju `5/mnt`, jalankan JSON (`retry 1x` jika skema gagal). | `CACHED` / `GENERATED` / `FAILED_SAFE` | Ringkasan lama tidak tertimpa jika regenerasi gagal. |
| **Chat RAG** | `IDLE` | Cek `READY`, `!diarsipkan`, dan `embed_provider` cocok (`BR-16`), batas laju `20/mnt`, lalu retrieval (`overview` / vektor `>= 0,65` / kata kunci). | `ANSWERED_WITH_SOURCES` / `INSUFFICIENT_CONTEXT` | Selalu simpan pasangan pesan `user`+`assistant` beserta `versi_dokumen`. |
| **Extract dan Recommend** | `IDLE` | Cek `READY` dan `!diarsipkan`, batas laju `5/mnt`; hasil selalu DTO `status="draft", persisted=false`. | `DRAFT_READY` → `CONFIRMED` / `DISCARDED` | Pada `/tasks/recommend`, bila LLM gagal/JSON tidak valid, kembalikan `source="local"`. |

#### STT-04 — User Account Lifecycle
| State Awal | Trigger | Kondisi / Penjaga | State Tujuan | Efek Samping |
|---|---|---|---|---|
| `[Belum Terdaftar]` | `registerWithEmail` / OAuth | Email unik; sandi lolos `BR-19` | `Aktif` | Trigger `buat_profil()` membuat baris `profil_pengguna` |
| `Aktif` | Lupa / Reset sandi | Token/code valid; sandi baru lolos `BR-19` | `Aktif` | Sesi diperbarui / recovery selesai |
| `Aktif` | Admin terdaftar di `admin_pahamin` | Lolos `PAHAMIN_ADMIN_EMAIL` + `akses_admin()` | `Aktif + Admin Operasional` | Cookie `pahamin-admin` terpisah di `/admin` |
| `Aktif` | Hapus akun mandiri / Admin | Mahasiswa: `"HAPUS AKUN"`; Admin: bukan sesama admin dan tanpa berkas PDF | `[Terhapus Permanen]` | `hapus-akun-mandiri` bersihkan Storage lalu `auth.admin.deleteUser()` cascade 12 tabel domain |

---

### 8.6 Proposal Peningkatan Kemampuan Bisnis (`Priority 4 — Backlog dan Reklasifikasi`)

Subbagian `8.6.1` mencatat usulan fitur lanjutan yang **belum diimplementasikan** pasca-`v2.0.0`. Subbagian `8.6.2` mencatat `P4-04` dan `P4-05` yang sudah diimplementasikan pada cabang utama.

#### 8.6.1 Usulan Peningkatan Kemampuan Bisnis yang Belum Diimplementasikan (`P4-01` s.d. `P4-03`)

| Usulan | Justifikasi Bisnis dan Manfaat Pemangku Kepentingan | Dampak Skema / API / Keamanan / UI | Kompleksitas dan Prioritas |
|---|---|---|---|
| **P4-01: Tabel Audit Admin (`audit_admin`)** (`BR-22`) | Memberi akuntabilitas penuh atas aksi sensitif (pembuatan/hapus akun oleh admin dan perubahan status bug) tanpa membocorkan data pribadi belajar. | +1 tabel `audit_admin` (append-only, hanya terbaca via RPC `akses_admin()`); ubah `ubah_status_admin` dan `admin-pengguna` menulis log. | Rendah–Sedang / **Tinggi (Kepatuhan)** |
| **P4-02: Trigger Basis Data untuk `riwayat_aktivitas`** (`BR-23`) | Menghilangkan ketergantungan pada klien peramban (`logUserActivity`) sehingga jejak aktivitas tidak hilang jika koneksi klien putus atau dimanipulasi. | Trigger `AFTER INSERT/UPDATE/DELETE` pada `tugas`, `dokumen`, `periode_semester`, `mata_kuliah`, `agenda_akademik`; hapus mutasi langsung klien. | Sedang / **Sedang** |
| **P4-03: Preferensi Zona Waktu Pengguna Eksplisit** (`ASM-05`) | Membuka dukungan mahasiswa Indonesia lintas zona (WIB, WITA, WIT, atau pelajar luar negeri) agar kalkulasi terlambat, streak, dan pengingat akurat. | Tambah field `timezone` tervalidasi IANA di `profil_pengguna.preferensi` dan parameter RPC streak/overdue. | Sedang / **Rendah–Sedang** |

#### 8.6.2 Butir Proposal P4 yang Telah Diimplementasikan (`P4-04` dan `P4-05` — Direklasifikasi dari Backlog Masa Depan)

| ID Historis | Latar Belakang dan Tujuan Bisnis | Bukti Implementasi Aktual di Repositori | Status Verifikasi Saat Ini |
|---|---|---|---|
| **P4-04: Konsolidasi Konfirmasi Draf Tugas (`ADR-13` `Accepted`, Opsi A)** (`FR-TASK-13`, [`ADR-13`](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md)) | Menghilangkan rute *proxy* mati `web/app/api/tasks/confirm/route.ts` yang tidak tersedia di FastAPI dan menstandarkan konfirmasi draf murni melalui jalur resmi `Next.js → Supabase` dengan RLS aktif. | Ditetapkan pada `2026-12-30` (`HEAD 3f65a5c`): `web/app/api/tasks/confirm/route.ts` dihapus; `useTaskDraftStore.confirmDraft()` memvalidasi draf dengan Zod (`confirmTasksRequestSchema`) dan menyimpan langsung melalui `useMatrixStore.addTask()` beserta verifikasi idempotensi `clientId` (`23505` ber-RLS), penanganan *partial failure*, *cancellation*, dan `syncTaskLinks()`. | **`Unit Tested` (`F05: RESOLVED`)** — `20/20` unit test `composer-task-mode.test.ts` lulus (`2026-12-30`); persistensi *live* Supabase tetap **`NOT RUN`** (`F01`). |
| **P4-05: Penyatuan Login Mahasiswa dan Admin di `/login`** (`BR-10`, [`ADR-08`](../decisions/architecture-decision-records/ADR-08-admin-panel-isolation.md)) | Memudahkan administrator masuk melalui satu pintu halaman `/login` tanpa pintasan `5x` klik logo yang dapat memicu kebingungan pengguna biasa, sambil tetap memisahkan hak akses melalui `akses_admin()` di server dan mengarahkan langsung ke `/admin`. | Tercakup pada tag lokal `v2.0.0`: `establishAdminSessionFromLogin` (`web/app/admin/actions.ts`), formulir `web/components/auth/login-form.tsx`, dan `/auth/callback` memeriksa `PAHAMIN_ADMIN_EMAIL` (`isConfiguredAdminEmail`) dan RPC `akses_admin()` (`verifyAdminToken`), menerbitkan cookie `pahamin-admin` (`ADMIN_COOKIE_OPTIONS`: `httpOnly`, `sameSite=strict`, `path=/`), dan mengarahkan ke `/admin`; `web/proxy.ts` (dengan *passthrough* `Next-Action`) serta `web/app/page.tsx` mengarahkan sesi admin aktif ke `/admin`; pemicu `AdminLogo` `5x` dicabut dari `SidebarBrand` dan hanya dipertahankan di halaman `/admin`; serta `logoutAdmin()` mengakhiri cookie admin dan sesi SSR. | **`Unit Tested`** (`actions.test.ts`, `admin.test.ts`, `proxy.test.ts`, `app-sidebar.test.tsx`); panel `/admin` dasar `v1.2.0` berstatus `Live Verified`, sedangkan UAT UI *hosting* untuk pengalihan `/login` -> `/admin` dengan `PAHAMIN_ADMIN_EMAIL` (`TC-LIVE-05`) berstatus `Pending Live Verification` |

---

## 9. Kriteria Penerimaan Sistem dan Gerbang Kualitas

**ID Dokumen Bagian:** `REQ-AC-001` *(Terkonsolidasi dalam `SKPL.md v2.6.1`; berkas modular terpisah tetap di `v2.1.0`)*\
**Induk Spesifikasi:** [SKPL.md](SKPL.md)  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*

Dokumen ini merangkum kriteria penerimaan (*acceptance criteria*) yang dapat diukur dan diuji untuk seluruh kebutuhan PahaMIn. Setiap kelompok memisahkan bukti uji otomatis lokal (*Unit/Mock*) dari kebutuhan uji di lingkungan *live*.

---

### 9.1 Kriteria Penerimaan Fungsional per Domain

| Kelompok dan ID | Kriteria Penerimaan Terukur | Metode Verifikasi | Status Bukti Saat Ini (termasuk pembaruan `2027-01-01`) |
|---|---|---|---|
| **Autentikasi (`FR-AUTH-01..07`)** | 1. Form daftar (`registerSchema`) dan atur ulang sandi menerima kata sandi `8..72` karakter dengan min `1` huruf besar, `1` huruf kecil, dan `1` angka; menolak sisanya (`100%`).<br>2. Login gagal menghasilkan pesan netral tanpa mengungkap eksistensi email.<br>3. `web/proxy.ts` mengalihkan pengguna tak terautentikasi dari rute terlindungi ke `/login?next=...` sambil memvalidasi *safe redirect* (`resolveSafeRedirectPath`).<br>4. *Callback* OAuth dan login menyinkronkan `profil_pengguna` melalui `UPDATE` kolom `diperbarui_pada`. | Unit (`auth-schemas`, `validators`) dan E2E Live (OAuth Google) | Validasi dan *redirect* berstatus `Unit Tested`; login Google OAuth (`TC-LIVE-07`) serta alur pemulihan email di lingkungan *live* berstatus `Pending Live Verification`. |
| **Matriks Tugas Inti (`FR-TASK-01..14, 17`)** | 1. Judul tugas di-*trim* `1..150` karakter; lebih atau kosong ditolak Zod dan Store.<br>2. Pemindahan antarkuadran selalu menyelaraskan `mendesak` dan `penting` (`DT-01`).<br>3. Perubahan gagal di Supabase mengembalikan posisi atau state sebelumnya (*rollback*) dan menampilkan toast galat.<br>4. Pembuatan tugas baru dengan `tenggat < hari ini` ditolak hingga `confirmPastDeadline=true`.<br>5. Filter kata kunci, status, dan mata kuliah merespons pada `100` tugas uji lokal `<= 100 ms` tanpa mutasi posisi basis data.<br>6. Input natural `1..1000` karakter menghasilkan draf HITL dengan degradasi `"Mode lokal"` (`parseTasksLocally`); konfirmasi berjalan melalui jalur resmi `Next.js → Supabase` (`useMatrixStore.addTask()`) per `ADR-13` (`Accepted`, Opsi A) dengan validasi Zod, verifikasi idempotensi `clientId` (`23505` ber-RLS), *cancellation* aman, dan penanganan `syncTaskLinks()`. | Unit (`matrix-store`, `composer-task-mode`, `ruang-paham.test.mjs`) dan Stopwatch/E2E Live | `FR-TASK-01..12, 14, 17`: logika/store dan benchmark Node 100-tugas `Unit Tested`; `stopwatch` DOM nyata (`TC-LIVE-08`) `Pending Live Verification`. `FR-TASK-13`: **`Unit Tested` (`ADR-13` `Accepted`, Opsi A)** — `20/20` unit test lulus (`composer-task-mode.test.ts`), rute mati `/api/tasks/confirm` dihapus; persistensi *live* Supabase tetap **`NOT RUN` (`F01`)**. |
| **Siklus Hidup, Tautan, Prasyarat, dan Durasi (`FR-TASK-15, 16, 18, 19, 20`)** | 1. Transisi status hanya mengikuti `STT-01`; `DONE` mengisi `selesai_pada` via trigger basis data (`selaraskan_status_tugas`). Pembukaan kembali tugas mengosongkan nilai tersebut.<br>2. Tugas aktif dengan `tenggat < hari ini (WIB)` menampilkan penanda non-warna `Terlambat`; kuadran `Decide` memicu saran eskalasi ke `Do` dengan konfirmasi manual.<br>3. Tautan dokumen melalui `tugas_dokumen` dan penghapusan dokumen/mata kuliah melepaskan relasi tanpa menghapus tugas.<br>4. Deteksi siklus `prasyarat_tugas_id` menolak siklus 1–3 simpul; menyelesaikan tugas terblokir memicu dialog *override*; penghapusan prasyarat memutus referensi anak.<br>5. Menyelesaikan tugas berulang mingguan atau bulanan membuat tepat `1` tugas `TODO` baru. | Unit (`matrix-store`, `p1-matrix`, `ruang-paham.test.mjs`), Inspeksi SQL, dan UAT/DB Live | Migrasi `202612260003_p2_features.sql` dan kode tersedia; `FR-TASK-15..20` berstatus `Unit Tested`; laporan historis `2026-12-27` mencatat struktur skema dan *trigger* `cegah_siklus_tugas` sudah ada pada katalog *live* (`14` tabel `rls=true`), **sedangkan** eksekusi transaksi UI *live*, UAT prasyarat/rekurensi, dan pemenuhan penuh *acceptance criteria* *live* tetap berstatus `Pending Live Verification`. |
| **Akademik dan Kalender (`FR-ACAD-01..04`)** | 1. `semesterSchema` menolak `tanggalSelesai <= tanggalMulai`.<br>2. Penghapusan semester memutus `semesterId` pada `mata_kuliah` lokal dan `ON DELETE SET NULL` di basis data.<br>3. Agenda kuliah/ujian/kegiatan menolak `selesaiPada < mulaiPada`.<br>4. Kalender menandai hari padat bila tugas aktif `>= threshold` (default `3`) dalam `[T, T+2]` menjelang UTS/UAS (`DT-06`), dan beban 7 hari `>= 1200` menit terdeteksi. | Unit (`academic-store`, `p2-calendar-export-i18n`, `p2-views`, Node test) dan UAT/DB Live | Kode, migrasi `202612260003`, dan uji unit `FR-ACAD-01..04` lulus; laporan historis `2026-12-27` mencatat struktur tabel/RLS `agenda_akademik` tersedia di katalog *live*, Uji *live* `2027-01-01` untuk CRUD semester/mata kuliah, filter lintas rute, CRUD agenda, UTS, batas WIB, dan `DT-06` lulus pada langkah yang dicatat; `FR-ACAD-01..04` berstatus `Live Verified`. Bukti dan cakupan rinci ada di DUPL `TC-LIVE-10`. |
| **Dokumen dan Versioning (`FR-DOC-01..17`)** | 1. Menolak berkas `0 byte`, `> 5 MB`, dan non-`%PDF-` (status HTTP `400/413/422`).<br>2. Ekstraksi maksimal `20` halaman pertama; `< 100` char berujung gagal `NO_TEXT` serta hapus berkas Storage.<br>3. Kuota `10` dokumen aktif (`diarsipkan = false`; `QUOTA_EXCEEDED`) dan batas gabungan total `30` dokumen (`ARCHIVE_QUOTA_EXCEEDED`) ditegakkan trigger basis data `202612260002` (*gap* UI klien pada `ruang-paham-store.ts` untuk `30` total dicatat di §5).<br>4. Permintaan `/process` ganda paralel pada status `PROCESSING`/`READY` ditolak `409`; `FAILED` permanen menampilkan `"Unggah ulang PDF valid"`, sementara gagal sementara menampilkan `"Coba lagi"`.<br>5. Kueri RAG saat `embed_provider`/`embed_model` berubah ditolak `409 EMBED_PROVIDER_MISMATCH`.<br>6. Pembaruan versi PDF (`bump_version`) meningkatkan `versi` dan menandai pesan *chat* versi terdahulu. | Unit Python (`test_p0_guards`, `test_p2_features`), Vitest, dan Cron/UAT Live | Seluruh *guard* Python dan UI berstatus `Unit Tested`; migrasi `202612260003` (`versi`, `versi_dokumen`, *policy* Storage `pdf_update`) tersedia dan struktur katalognya dicatat pada laporan historis `2026-12-27`, **sedangkan** pekerjaan `pg_cron` 10 menit (`TC-LIVE-09`), integrasi *runtime* Storage serta subpengujian versi PDF `FR-DOC-15` pada `TC-LIVE-06` (`NOT RUN`; hasil `TC-LIVE-06` hanya untuk `FR-PRIV-02`), uji lintas dua akun `2027-01-01` memeriksa `13/14` tabel `public` dan Storage; `umpan_balik` masih `NOT RUN` (`TC-LIVE-01`). |
| **Ringkasan, Chat RAG, serta Ekstraksi dan Rekomendasi AI (`FR-SUM-01..05`, `FR-CHAT-01..09`, `FR-AI-01..02`)** | 1. Ringkasan *cache* tampil tanpa memotong kuota pembatas laju permintaan `5/mnt`; `regenerate=true` dibatasi `5/mnt` dan gagal validasi tidak menimpa ringkasan lama.<br>2. Panjang `question` maksimal `1000` karakter sinkron antara `chatSubmissionSchema` dan `ChatRequest`.<br>3. Temu kembali (*retrieval*) menyaring skor `< 0,65` (kecuali *fallback* kata kunci atau ikhtisar); ketidakcukupan konteks mengembalikan `insufficient_context` serta `"Informasi tersebut tidak ditemukan dalam materi."`.<br>4. Sitasi `sources[]` berasal deterministik dari potongan terambil, dan `Halaman N` palsu dibersihkan; *quick prompt* kuis = `0`.<br>5. Ekstraksi tugas (`16` *chunk* awal, maks `20` item) dan rekomendasi urutan (`/tasks/recommend`) mengembalikan `persisted=false`; `0` data tersimpan sebelum klik konfirmasi pengguna. | Unit Python (`test_rag_pipeline`, `test_p1_extraction`, `test_p2_features`) dan Benchmark Live Korpus | Pipeline *mock*/deterministik berstatus `Unit Tested`; uji akurasi korpus `>= 80%` pada 5 PDF dan latensi median `<= 15s` berstatus `Pending Live Verification`. |
| **Profil, Produktivitas, Pengaturan, dan Privasi (`FR-PROF-*`, `FR-PROD-*`, `FR-SET-*`, `FR-PRIV-*`, `FR-UI-*`)** | 1. `4` statistik profil (dokumen `READY`, tugas `DONE`, pertanyaan `user`, `streak_belajar` WIB) terisolasi per pengguna.<br>2. Rekap produktivitas mengelompokkan penyelesaian menurut tanggal `Asia/Jakarta` (`23:55` vs `00:05` WIB).<br>3. Notifikasi aktif idempoten (maks `1` per `(user_id, jenis, target_id, tanggal_pemicu)`).<br>4. Bahasa Inggris (`FR-SET-04`): berstatus **`Implemented (Partial)`** — kamus `TRANSLATIONS` (`8` *namespace*) pada `translations.ts` aktif pada tepat **8** berkas UI inti (`sidebar-nav`, `app-header`, `matrix-toolbar`, `calendar-view`, `productivity-view`, `weekly-workload-card`, `activity-export-view`, `settings-view`); halaman dan pesan kesalahan lain tetap berbahasa Indonesia.<br>5. Ekspor JSON/CSV bebas token dan vektor, selesai `< 5s`; hapus akun mandiri membersihkan objek bucket lalu menghapus akun melalui `hapus-akun-mandiri`. | Unit (`profile-stats-and-delete`, `notification-reminders-sync`, `p2-calendar-export-i18n`, Node test) dan DB/EF Live | Store, kalkulasi, dan komponen berstatus `Unit Tested`; laporan `2026-12-27` mencatat eksekusi *live* `hapus-akun-mandiri` (`FR-PRIV-02` pada `TC-LIVE-06`) menghasilkan **`0/0/0/0` sisa**, **sedangkan** pengukuran *stopwatch* target `<= 10s` (`NFR-PRV-05`), uji *live* `2027-01-01` memverifikasi sebagian rekap dan beban kerja `/produktivitas`; `FR-PROD-01..02` `Partial` dengan empat subtes batas `NOT RUN` (`TC-LIVE-10`), UAT `/riwayat-aktivitas` (`FR-PRIV-01`, belum memiliki cakupan `TC-LIVE-*` aktif), serta peluasan i18n berstatus `Pending Live Verification` / `Partial / Needs Alignment`. |
| **Panel Administrasi (`FR-ADM-01..04`)** | 1. Login akun admin melalui `/login` (atau OAuth `/auth/callback` / form `/admin`) diverifikasi melalui `PAHAMIN_ADMIN_EMAIL` dan RPC `akses_admin()`, menerbitkan cookie `pahamin-admin` (`path=/`) serta mengalihkan langsung ke `/admin`; tidak ada pemicu klik logo `5x` di antarmuka reguler.<br>2. Panel hanya membaca agregat (`ringkasan_admin`, `monitoring_admin`), `/llm/limits`, daftar pengguna (`pengguna_admin`), dan laporan `umpan_balik` (`ubah_status_admin` hanya memperbarui `status`) — `0` kolom tugas/PDF/*chat* mahasiswa terekspos.<br>3. Kelola pengguna melalui `admin-pengguna` menolak hapus sesama admin atau akun yang masih memiliki berkas PDF aktif; `logoutAdmin()` memutus cookie admin dan sesi SSR. | Unit (`admin.test.ts`, `actions.test.ts`, `demo.test.ts`, `app-sidebar.test.tsx`, `proxy.test.ts`) dan Live `/admin` | Pengujian unit autentikasi admin, `proxy.ts`, `logoutAdmin`, pembatas laju permintaan, dan pemantauan lulus (bagian dari suite otomatis `224/224 PASS`, `2026-12-30`); `/admin` dasar, basis data `14` tabel, dan `admin-pengguna` dicatat `Live Verified` terbatas (`2026-12-27`), sedangkan pengalihan *live* di *hosting* `/login` -> `/admin` serta UAT UI `/maintenance` masih `Pending Live Verification` (`TC-LIVE-05`). Paket `F01` berstatus `OPEN / PARTIAL`. |

---

### 9.2 Gerbang Kualitas Pengiriman (*Quality Release Gates*)

| Gerbang | Kriteria Lulus Wajib | Kondisi Kerja Saat Ini (`2026-12-31`, Checkpoint `F05`) |
|---|---|---|
| **Gerbang A — Analisis Statis dan Build** | `0` error `tsc --noEmit`, `0` error `eslint`, `compileall` exit 0, `0` `.tsx > 200` baris, `0` komentar manual / *explicit* `any`. | Terpenuhi pada checkpoint `F05` (`2026-12-30`: `tsc --noEmit` dan `eslint` exit code `0`; catatan audit `2026-12-27` turut mencatat `compileall` exit `0` dan `0` pelanggaran `.tsx > 200` baris). |
| **Gerbang B — Suite Pengujian Unit Otomatis** | `100%` kasus uji di `api/tests/`, `web/tests/`, dan Vitest lulus tanpa kasus dilewati. | Terpenuhi pada checkpoint `F05` (`2026-12-30`: **`224/224 PASS`** pada **`45` berkas**: `46/46` Python `unittest`, `14/14` Node `--test`, dan `164/164` Vitest di `37` berkas; baseline historis `209/209` dan klaim DOCX `214/214` `UNVERIFIED` tetap dicatat terpisah di `DUPL.md`). |
| **Gerbang C — Pemindaian Kerentanan Dependensi** | `0` CVE Critical/High dari `npm audit` dan `pip-audit` di CI maupun audit lokal. | Belum Terpenuhi / `Blocked` — `.github/workflows/ci.yml` belum memiliki langkah `pip-audit`/`npm audit`; `pip-audit` belum terpasang di `api/.venv`. |
| **Gerbang D — Integrasi Live dan Migrasi Basis Data** | Migrasi `202611180001..202612270001` dan Edge Functions aktif di target Supabase; isolasi RLS 2 akun pada seluruh 14 tabel terbukti; UAT `/admin`, `hapus-akun-mandiri`, P1/P2 UI, persistensi *live* `FR-TASK-13`, OAuth, dan AI *live* teruji. | `Partial / Needs Alignment` (**`F01: OPEN / PARTIAL`**) — migrasi SQL (`14` tabel, `18` *policy* `public`, `4` Storage) dan Edge Functions tersedia di repositori; laporan historis `2026-12-27` mencatat struktur katalog *live* (`14` tabel `rls=true`, `11` migrasi), `/admin` dasar (`v1.2.0`), serta `hapus-akun-mandiri` (`0/0/0/0` sisa pada `FR-PRIV-02`). Uji *live* `2027-01-01` memverifikasi `13/14` tabel `public` dan Storage; `umpan_balik` masih `NOT RUN` (`TC-LIVE-01`). `FR-ACAD-01..04` berstatus `Live Verified`, sedangkan `FR-PROD-01..02` `Partial` dengan empat subtes batas `NOT RUN` (`TC-LIVE-10`). Persistensi *live* Supabase `FR-TASK-13` (`Pack A1`), subtes versi PDF `FR-DOC-15` (`TC-LIVE-06`), hosting `/login -> /admin` dan `/maintenance` (`TC-LIVE-05`), *stopwatch* `<= 10s` (`NFR-PRV-05`), cron 10m (`TC-LIVE-09`), Google OAuth (`TC-LIVE-07`), serta *benchmark* 5 PDF/100 tugas browser (`TC-LIVE-08`) masih belum terverifikasi atau belum dijalankan sesuai status pada DUPL. |

---

## 10. Baseline Perubahan setelah Tag `v2.0.0`

Audit `2.5.0` memeriksa branch `main` pada commit `6699c04` (`docs: add F01 live testing documentation pack`). Tag lokal `v2.0.0` menunjuk `c8a3011e3b527819b2b79b4af002d799e31db103`, sedangkan tag remote `origin` `v2.0.0` menunjuk `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`. Setelah `f1641865fc9946b404d636727b74964e85f21675`, pembaruan mencakup eksekusi ulang uji otomatis (`F02`, `a5fa008`), penyelesaian kontrak konfirmasi draf tugas `FR-TASK-13` melalui `ADR-13` `Accepted` Opsi A (`F05`, `3f65a5c`: penghapusan rute `/api/tasks/confirm` dan hasil `224/224 PASS` pada `45` berkas), serta penambahan paket uji *live* `F01` (`6699c04`, status `F01: OPEN / NOT RUN`).

Kebutuhan berstatus `Partial`, `Implemented (Partial)`, `Proposed`, atau `Pending Live Verification` tetap dipertahankan sampai verifikasi dan keputusan resmi tercatat. Rincian keterlacakan utama (*Single Source of Truth*) lintas `SKPL`, `DPPL`, dan `DUPL` tersedia di [traceability-matrix.md](../testing/traceability-matrix.md), dengan *snapshot* pengujian pada [DUPL.md](../testing/DUPL.md) (§5).

---

## Lampiran A: Rincian Teknis, Status, dan Keterlacakan Kebutuhan Fungsional

Lampiran ini menampung detail implementasi (nama fungsi, komponen, kolom/tabel basis data, dan berkas uji), kriteria penerimaan terukur, status fase, serta relasi `BR` dan `UC` yang dipindahkan dari tabel kebutuhan utama agar bab kebutuhan tetap fokus pada perilaku sistem.

### Lampiran A.1 Rincian Teknis dan Status Autentikasi (`FR-AUTH-01..07`)

| ID | Aktor dan Prasyarat | Pemetaan Teknis (Komponen, Fungsi, Basis Data) | Kriteria Penerimaan Terukur | Status dan Fase | Relasi BR / UC |
|---|---|---|---|---|---|
| `FR-AUTH-01` | Mahasiswa; belum masuk | Pendaftaran akun dan pembuatan profil awal (`buat_profil`) sesuai aturan sandi `BR-19`. | Nama `2..100` char, email valid, sandi `8..72` + huruf besar/kecil/angka lolos `100%`; sandi lemah ditolak `100%`. | Implemented (`v1.3.0`, `BR-19` `P0`) | `BR-19` / `UC-01` |
| `FR-AUTH-02` | Mahasiswa terdaftar | Masuk email/sandi atau penyedia OAuth PKCE (`/auth/callback`); sinkronisasi `profil_pengguna.diperbarui_pada` via `UPDATE`. | Email/sandi valid dan *callback* PKCE sah menyinkronkan `profil_pengguna.diperbarui_pada` via `UPDATE`. | Implemented (`Partial` — `v1.3.0`; atribut `HttpOnly` pada cookie sesi `@supabase/ssr` pengguna biasa belum dipenuhi per keterbatasan cookie sesi / `NFR-SEC-05`; OAuth Google `Pending Live Verification`) | `BR-02` / `UC-02` |
| `FR-AUTH-03` | Pengunjung / Mahasiswa | Pesan galat login netral tanpa mengungkap eksistensi alamat email. | Pesan galat untuk email tak terdaftar dan sandi salah identik. | Implemented (`v1.3.0`) | `BR-19` / `UC-02` |
| `FR-AUTH-04` | Mahasiswa; sesi aktif | Pengakhiran sesi aktif dan pemblokiran rute terlindungi. | Setelah keluar, akses ke `/matrix` atau `/ruang-paham` dialihkan ke `/login`. | Implemented (`v1.3.0`) | `BR-02` / `UC-03` |
| `FR-AUTH-05` | Pengguna tanpa sesi sah | `web/proxy.ts` mengalihkan pengguna tanpa sesi ke `/login?next=<path>`; halaman SSR terkait juga dapat mengalihkan ke `/login`; perlindungan *open redirect* oleh `resolveSafeRedirectPath`. | `resolveSafeRedirectPath` memeriksa jalur setelah menghapus spasi di awal dan akhir; jika jalur tidak diawali `/`, diawali `//`, atau mengandung *backslash*, fungsi mengembalikan `/ruang-paham`. | Implemented (`v1.3.0` + rute `P2` di `proxy.ts`) | `BR-02` / `UC-02` |
| `FR-AUTH-06` | Mahasiswa mendaftar | Kebijakan verifikasi email pada Supabase Auth (`KD-01` nonaktif untuk demo cepat). | Jika email konfirmasi aktif di Supabase Auth, pengguna menerima tautan verifikasi sebelum sesi aktif penuh. | Implemented (`KD-01`, konfigurasi Supabase) | `BR-19` / `UC-01` |
| `FR-AUTH-07` | Mahasiswa lupa sandi | Email pemulihan dan penetapan kata sandi baru pada `/reset-password` sesuai `BR-19`. | Sandi baru `< 8` char atau tanpa huruf besar/kecil/angka ditolak formulir. | Implemented (`v1.3.0`, selaras `BR-19`) | `BR-19` / `UC-02` |

### Lampiran A.2 Rincian Teknis dan Status Matriks Tugas (`FR-TASK-01..20`)

| ID | Aktor dan Prasyarat | Pemetaan Teknis (Komponen, Fungsi, Basis Data) | Kriteria Penerimaan Terukur | Status dan Fase | Relasi BR / UC |
|---|---|---|---|---|---|
| `FR-TASK-01` | Mahasiswa; sesi aktif | Tabel `public.tugas` (`mendesak`, `penting`, `auth.uid()`). | Tugas tersimpan ke basis data milik `auth.uid()` dan langsung tampil di UI. | Implemented (`v1.0.0+`) | `BR-01` / `UC-04` |
| `FR-TASK-02` | Mahasiswa; sesi aktif | Validasi *trim* dan panjang maksimal `150` karakter pada skema formulir manual, natural, dan tinjauan. | Judul kosong/spasi atau `> 150` char ditolak dengan pesan galat jelas. | Implemented (`v1.0.0+`) | `BR-01` / `UC-04` |
| `FR-TASK-03` | Sistem | Perhitungan kuadran `DO`, `DECIDE`, `DELEGATE`, `DELETE` dari `(mendesak, penting)`. | `4/4` kombinasi menghasilkan kuadran tepat sesuai `DT-01`. | Implemented (`v1.0.0+`) | `BR-01` / `UC-04` |
| `FR-TASK-04` | Mahasiswa; sesi aktif | Pengurutan kolom `posisi` dan penyaringan kepemilikan `auth.uid()`. | Tidak ada tugas milik pengguna lain tampil; 4 kuadran terlihat jelas. | Implemented (`v1.0.0+`) | `BR-02` / `UC-04` |
| `FR-TASK-05` | Mahasiswa; ada tugas | Status `DONE` dan indikator non-warna sesuai `NFR-UX-04`. | Status `DONE` dan ikon non-warna tampil sesuai `NFR-UX-04`. | Implemented (`v1.0.0+`) | `BR-06` / `UC-05` |
| `FR-TASK-06` | Mahasiswa; ada tugas | Pembaruan optimistik dengan *optimistic locking* (penguncian optimistis berbasis kolom `diperbarui_pada`). | Posisi tetap sama setelah muat ulang; konflik versi paralel tertangkap. | Implemented (`v1.3.0` `BR-21` `P0`) | `BR-01,21` / `UC-05` |
| `FR-TASK-07` | Sistem | Pembaruan kolom `mendesak` dan `penting` secara bersamaan saat berpindah kuadran. | Setelah pindah ke `DO`, `mendesak=true` dan `penting=true` tercatat di basis data. | Implemented (`v1.0.0+`) | `BR-01` / `UC-05` |
| `FR-TASK-08` | Mahasiswa; layar apa pun | Komponen `QuadrantPicker` dan tombol `"Naikkan ke Do"` pada dialog edit dan kartu. | Seluruh pemindahan kuadran dapat dilakukan 100% tanpa *drag* *mouse*. | Implemented (`v1.0.0+`) | `BR-01` / `UC-05` |
| `FR-TASK-09` | Sistem | Mekanisme *rollback* *state* lokal ke kondisi sebelumnya atau server terbaru dengan *toast* galat. | Gagal basis data menghasilkan `0` selisih antara *state* lokal dan *state* server. | Implemented (`v1.3.0` `P0`) | `BR-06,21` / `UC-05,06` |
| `FR-TASK-10` | Mahasiswa; ada tugas | Komponen `EditTaskPopover` dengan perlindungan kunci versi `diperbarui_pada`. | Perubahan valid bertahan lintas muat ulang; konflik ditolak dengan aman. | Implemented (`v1.3.0` `P0`) | `BR-01,21` / `UC-06` |
| `FR-TASK-11` | Mahasiswa; ada tugas | Pelepasan relasi `tugas_dokumen` dan kolom `prasyarat_tugas_id` pada tugas anak. | Konfirmasi batal memelihara tugas; konfirmasi ya menghapus bersih relasi. | Implemented (`v1.3.0` + `P2` anak) | `BR-08,09` / `UC-06` |
| `FR-TASK-12` | Mahasiswa; buat/edit tugas | Kolom `tenggat` (`date`), komponen `DeadlinePicker`, dan `DeadlineCalendar` grid `42` hari. | Tenggat tersimpan sebagai `YYYY-MM-DD` dan dapat dihapus ke `null`. | Implemented (`v1.2.0`) | `BR-05` / `UC-04,06` |
| `FR-TASK-13` | Mahasiswa; composer | Pola *Human-in-the-Loop* (HITL), endpoint `/api/tasks/parse`, cadangan `parseTasksLocally` (`"Mode lokal"`), penyimpanan `useTaskDraftStore.confirmDraft()` → `useMatrixStore.addTask()` (`Next.js → Supabase`, RLS aktif) sesuai `ADR-13` (`Accepted`, Opsi A); rute *proxy* mati `/api/tasks/confirm` telah dihapus; validasi Zod (`confirmTasksRequestSchema`), verifikasi idempotensi `clientId` (`23505` via `SELECT` ber-RLS + kecocokan atribut), *partial failure* (`failedItems`), `cancelConfirming()`/`clearDrafts()`, *retry* manual, `confirmPastDeadline`, dan `syncTaskLinks()` (`20/20` lulus di `composer-task-mode.test.ts`). | `0` draf masuk basis data sebelum pengguna klik konfirmasi. Label `"Mode lokal"` tampil saat *fallback* parsing. Validasi Zod dan idempotensi `clientId` (`23505` ber-RLS) mencegah duplikasi. Pembatalan (`cancelConfirming`/`clearDrafts`) menghentikan simpan berikutnya. Seluruh `20/20` uji unit lulus *(uji *live* Supabase tetap `NOT RUN` pada `F01`)*. | `Implemented` *(Unit Tested — `ADR-13` `Accepted` Opsi A; uji *live* Supabase `NOT RUN` / `F01`)* | `BR-01,05,14,15` / `UC-04` |
| `FR-TASK-14` | Mahasiswa; di `/matrix` | Filter langsung di sisi klien pada `/matrix` tanpa memutasi kolom `posisi` di basis data. | Pada uji Node `100` tugas, saring berjalan `< 100 ms` dengan akurasi 100%. | Implemented (`v1.3.0` + `P1/P2` filter) | `BR-02` / `UC-04` |
| `FR-TASK-15` | Mahasiswa; ada tugas | Pengisian otomatis kolom `selesai_pada` melalui *trigger* SQL pada status `DONE`. | `100%` tugas `DONE` memiliki `selesai_pada`; tugas `ARCHIVED` hilang dari papan aktif namun tercatat di histori. | Implemented (`v1.3.0` `P1`) | `BR-06` / `UC-05,06` |
| `FR-TASK-16` | Sistem dan Mahasiswa | Deteksi `tenggat < hari ini (WIB)` pada tugas aktif (`TODO`/`IN_PROGRESS`) dan aksi `"Naikkan ke Do"` pada `DECIDE`. | `0` tugas `DONE`/`ARCHIVED` bertanda terlambat; `0` perpindahan otomatis tanpa klik pengguna. | Implemented (`v1.3.0` `P1`) | `BR-05,07` / `UC-05` |
| `FR-TASK-17` | Mahasiswa; buat tugas | Validasi format `tenggat` dan komponen `PastDeadlineConfirmDialog`. | Tanggal tak valid (mis. 30 Feb) ditolak; tanggal lampau tertahan dialog konfirmasi. | Implemented (`v1.3.0` `P0`) | `BR-05` / `UC-04` |
| `FR-TASK-18` | Mahasiswa; memiliki PDF/matkul | Tabel relasi `tugas_dokumen` dan kolom `matkul_id` pada tugas. | Hapus dokumen/mata kuliah melepaskan tautan tanpa menghapus kartu tugas. | Implemented (`v1.3.0` `P1`) | `BR-02,09` / `UC-06,16` |
| `FR-TASK-19` | Mahasiswa; ≥ 2 tugas | Kolom `prasyarat_tugas_id`, fungsi UI `wouldCreateDependencyCycle`, *trigger* SQL `cegah_siklus_tugas` (migrasi `202612260003`), dan komponen `PrerequisiteOverrideDialog`. | Siklus ditolak; hapus prasyarat memutus tautan di anak tanpa menghapus anak *(eksekusi runtime UI/trigger di lingkungan *live* serta pemenuhan *acceptance criteria* end-to-end belum diverifikasi)*. | `Implemented (P2)` — Kode, migrasi `202612260003`, dan uji unit tersedia; katalog skema/trigger *live* tercatat diperiksa (`2026-12-27`), sedangkan UAT UI serta uji transaksi *live* berstatus `Pending Live Verification` *(belum memiliki cakupan `TC-LIVE-*` aktif di `DUPL.md` §3; rujukan historis `test-case.md` bukan bukti uji *live*)* | `BR-08` / `UC-05,06` |
| `FR-TASK-20` | Mahasiswa; buat/edit tugas | Kolom `estimasi_menit` (`5..1440`) dan `aturan_ulang` (`mingguan`/`bulanan`, interval `1..12`) pada migrasi `202612260003`. | Menit di luar `5..1440` ditolak; selesai memunculkan tepat `1` tugas baru `TODO` *(UAT antarmuka pada lingkungan *live* dan pemenuhan seluruh *acceptance criteria* *live* belum diverifikasi)*. | `Implemented (P2)` — Kode, migrasi `202612260003`, dan uji unit tersedia; katalog kolom *live* tercatat diperiksa (`2026-12-27`), sedangkan UAT UI *live* berstatus `Pending Live Verification` *(belum memiliki cakupan `TC-LIVE-*` aktif di `DUPL.md` §3; rujukan historis `test-case.md` bukan bukti uji *live*)* | `BR-05,06` / `UC-05,06` |

### Lampiran A.3 Rincian Teknis dan Status Perencanaan Akademik (`FR-ACAD-01..04`)

| ID | Aktor dan Prasyarat | Pemetaan Teknis (Komponen, Fungsi, Basis Data) | Kriteria Penerimaan Terukur | Status dan Fase | Relasi BR / UC |
|---|---|---|---|---|---|
| `FR-ACAD-01` | Mahasiswa; sesi aktif | CRUD `periode_semester` pada `/mata-kuliah`, validasi `tanggal_selesai > tanggal_mulai`, dan status `aktif`. | Rentang tanggal terbalik ditolak; menonaktifkan semester menyaringnya dari tampilan semester aktif. | Implemented (`v1.3.0` `P1`); verifikasi: `Live Verified` (`2027-01-01`) + `Unit/Mock Tested` | `BR-02,05,18` / `UC-16` |
| `FR-ACAD-02` | Mahasiswa; sesi aktif | CRUD `mata_kuliah` (kode `<= 20`, nama `<= 100`, warna `#RRGGBB`, ikon, opsional `semester_id`) dan filter lintas `/matrix` serta `/ruang-paham`. | Duplikat nama mata kuliah dalam semester sama ditolak (`23505`); hapus semester melepaskan `semester_id` ke `null`. | Implemented (`v1.3.0` `P1`); verifikasi: `Live Verified` (`2027-01-01`) + `Unit/Mock Tested` | `BR-02,09,18` / `UC-16` |
| `FR-ACAD-03` | Mahasiswa; sesi aktif | CRUD `agenda_akademik` (`kuliah`, `uts`, `uas`, `kegiatan`) di `/kalender` dengan validasi `agendaSchema` dan migrasi `202612260003`. | `agendaSchema` menolak `selesaiPada < mulaiPada`; agenda tersimpan dengan RLS pemilik. | `Implemented (P2)` — Kode dan migrasi `202612260003` tersedia; verifikasi: `Live Verified` (`2027-01-01`) + `Unit/Mock Tested` | `BR-02,05,18` / `UC-17` |
| `FR-ACAD-04` | Sistem | Fungsi `detectCalendarWorkloadWarnings` (tugas aktif `>= threshold` bawaan `3` berjarak `<= 2` hari dari `uts`/`uas`) dengan lencana non-warna. | Pada hari uji dengan ujian berdekatan dan ≥ 3 tugas aktif, indikator peringatan muncul otomatis. | `Implemented (P2)`; verifikasi: `Live Verified` (`2027-01-01`) + `Unit/Mock Tested` | `BR-18` / `UC-17` |

### Lampiran A.4 Rincian Teknis dan Status Dokumen dan Ruang Paham (`FR-DOC-01..17`)

| ID | Aktor dan Prasyarat | Pemetaan Teknis (Komponen, Fungsi, Basis Data) | Kriteria Penerimaan Terukur | Status dan Fase | Relasi BR / UC |
|---|---|---|---|---|---|
| `FR-DOC-01` | Mahasiswa; sesi aktif | Unggah PDF ke Storage privat, pencatatan metadata di `public.dokumen`, dan pemicu `/api/ai/process`. | PDF valid terunggah dan memicu `/api/ai/process`. | Implemented (`v1.0.0+`) | `BR-02` / `UC-07` |
| `FR-DOC-02` | Sistem | Validasi biner `%PDF-` dan pembukaan PyMuPDF di FastAPI. | Berkas non-PDF yang diganti ekstensi `.pdf` ditolak `400 INVALID_PDF` dan dihapus dari Storage. | Implemented (`v1.0.0+`) | `BR-17` / `UC-07` |
| `FR-DOC-03` | Sistem | Validasi ukuran `> 5 MB` (`5.242.880` byte) di Zod UI dan PyMuPDF server. | Berkas > 5 MB ditolak dengan kode/pesan ukuran melebihi batas. | Implemented (`v1.0.0+`) | `BR-17` / `UC-07` |
| `FR-DOC-04` | Sistem | Batas ekstraksi `MAX_PAGES = 20` dan pencatatan `jumlah_halaman`. | PDF > 20 halaman hanya memproses halaman 1–20; halaman > 20 diabaikan. | Implemented (`v1.0.0+`) | `BR-17` / `UC-07` |
| `FR-DOC-05` | Sistem | Penandaan `FAILED`, `kode_error` aman, dan `replace_document_chunks(id, [])`. | `replace_document_chunks(id, [])` memastikan `0` *chunk* yatim tersisa. | Implemented (`v1.0.0+`) | `BR-13` / `UC-07` |
| `FR-DOC-06` | Mahasiswa; memiliki dokumen | Pengecekan berkala (*polling*) `2s` untuk status dokumen di bilah sisi dan *banner*. | Perubahan status di basis data terpantau di bilah sisi dan *banner* status dokumen. | Implemented (`v1.0.0+`, `P1` arsip) | `BR-03,13` / `UC-07` |
| `FR-DOC-07` | Sistem | Pemecahan teks ±`500` token dengan *overlap* ±`50` token ke `potongan_dokumen` (`urutan`, `halaman`). | Setiap baris `potongan_dokumen` membawa `urutan` dan `halaman` valid. | Implemented (`v1.0.0+`) | `BR-03` / `UC-07` |
| `FR-DOC-08` | Sistem | Pembuatan vektor `768` dimensi dan pencatatan `embed_provider` serta `embed_model` pada `dokumen`. | Dimensi vektor = `768`; identitas penyedia dan model tertulis setelah proses sukses. | Implemented (`v1.3.0` `P0`) | `BR-02,16` / `UC-07` |
| `FR-DOC-09` | Mahasiswa; sesi aktif | Paginasi daftar dokumen `DOCS_PAGE_SIZE = 15` dengan isolasi RLS pemilik. | Paginasi `DOCS_PAGE_SIZE = 15` berjalan dan terisolasi RLS pemilik. | Implemented (`v1.0.0+`, `P1/P2` meta) | `BR-02` / `UC-08` |
| `FR-DOC-10` | Mahasiswa; memiliki dokumen | Hapus objek Storage fisik dulu lalu baris basis data (*cascade* *chunk*, *chat*, `tugas_dokumen`). | Jika penghapusan objek Storage gagal, penghapusan dibatalkan agar tidak meninggalkan objek yatim. | Implemented (`v1.0.0+`, `P1` tautan) | `BR-09,11` / `UC-08` |
| `FR-DOC-11` | Mahasiswa; dokumen gagal | Pemrosesan ulang galat sementara (`TIMEOUT`, `UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`) lewat tombol `"Coba lagi"`. | Dokumen `FAILED` sementara dengan berkas masih di Storage kembali diproses ke `READY`. | Implemented (`v1.3.0` `P0`) | `BR-13` / `UC-20` |
| `FR-DOC-12` | Sistem | Trigger `INSERT` `periksa_kuota_dokumen()` (`202612260002_p1_features.sql`) menegakkan `10` aktif (`diarsipkan = false`, `QUOTA_EXCEEDED`) dan `30` total (`ARCHIVE_QUOTA_EXCEEDED`). **Kesenjangan UI (`ruang-paham-store.ts`):** penangan galat *insert* masih menyamakan semua SQLSTATE `P0001` menjadi pesan batas `10` dokumen aktif, meski `web/lib/ai/client.ts` sudah punya terjemahan untuk `ARCHIVE_QUOTA_EXCEEDED`. | Penambahan aktif ke-11 ditolak `QUOTA_EXCEEDED` dan penambahan total ke-31 ditolak `ARCHIVE_QUOTA_EXCEEDED` di PostgreSQL. Perbedaan pesan batas `30` dokumen di UI dicatat sebagai *gap* implementasi. | `Implemented (v1.3.0 P1)` *(penegakan SQL `10`/`30` aktif di migrasi; pesan UI `ARCHIVE_QUOTA_EXCEEDED` pada `insert` belum dibedakan)* | `BR-17` / `UC-07` |
| `FR-DOC-13` | Mahasiswa; memiliki dokumen | Kategori dokumen (`materi`, `silabus`, `referensi`, `tugas`), `matkul_id`, dan filter di `useRuangPahamStore`. | Filter kategori dan mata kuliah bekerja akurat serta tersimpan di `useRuangPahamStore`. | Implemented (`v1.3.0` `P1`) | `BR-02,09,18` / `UC-16` |
| `FR-DOC-14` | Mahasiswa; dokumen `READY` | Arsip `diarsipkan=true`, trigger `UPDATE` `dokumen_arsip_guard` (`periksa_arsip_dokumen()`) menolak pemulihan saat aktif `>= 10` (`QUOTA_EXCEEDED`) dan menolak arsip non-`READY` (`ARCHIVE_REQUIRES_READY`). **Catatan *gap* klien:** di `ruang-paham-store.ts`, semua galat `P0001` saat ubah arsip masih menampilkan pesan kuota `10` penuh tanpa membedakan `ARCHIVE_REQUIRES_READY`. | Pengarsipan membebaskan 1 slot aktif tanpa mengurangi hitungan batas `30` total. Pemulihan saat aktif = `10` ditolak `periksa_arsip_dokumen()`, dan ringkasan arsip tetap terbaca. | `Implemented (v1.3.0 P1)` *(uji unit dan trigger P1; pesan UI `ARCHIVE_REQUIRES_READY` masih menyatu dengan `P0001` kuota)* | `BR-03,11,17` / `UC-20` |
| `FR-DOC-15` | Mahasiswa; dokumen ada | `updateDocumentVersion`, `bump_version=true`, migrasi `202612260003` (`versi`, `versi_dokumen`, *policy* Storage `pdf_update`). | `dokumen.versi` naik; pesan lama membawa `versi_dokumen < doc.versi` dan diberi lencana UI versi lama *(baru teruji unit/mock; eksekusi *live* `pdf_update` serta subpengujian versi PDF pada `TC-LIVE-06` belum dijalankan)*. | `Implemented (P2)` — Kode, migrasi `202612260003` (`versi`, `versi_dokumen`, *policy* Storage `pdf_update`), dan uji unit tersedia; struktur skema *live* dilaporkan diperiksa (`2026-12-27`), sedangkan uji transaksi Storage dan subpengujian versi PDF pada `TC-LIVE-06` berstatus `NOT RUN` (`Pending Live Verification`; hasil `TC-LIVE-06` yang tercatat hanya untuk `FR-PRIV-02`) | `BR-09,13` / `UC-20` |
| `FR-DOC-16` | Mahasiswa; gagal permanen | Galat permanen (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`, `FILE_TOO_LARGE`) pada `DocumentStatusBanner` memanggil `reuploadFailedDocument`. | `0` permintaan `/process` ulang pada berkas tak valid yang telah terhapus. | Implemented (`v1.3.0` `P0`) | `BR-13` / `UC-20` |
| `FR-DOC-17` | Sistem | Penolakan `/process` paralel pada `PROCESSING`/`READY` (`409`) dan `/chat` saat `embed_provider`/`model` berbeda (`409 EMBED_PROVIDER_MISMATCH`). | `2` proses paralel hanya mengeksekusi `1`; ketidakcocokan penyedia memberi pesan indeks ulang. | Implemented (`v1.3.0` `P0`) | `BR-13,16` / `UC-07,10,20` |

### Lampiran A.5 Rincian Teknis dan Status Ringkasan, RAG, dan Asistensi AI

| ID | Aktor dan Prasyarat | Pemetaan Teknis (Komponen, Fungsi, Basis Data) | Kriteria Penerimaan Terukur | Status dan Fase | Relasi BR / UC |
|---|---|---|---|---|---|
| `FR-SUM-01` | Mahasiswa; doc `READY` | Ringkasan terstruktur `summary` dan `key_points` divalidasi Pydantic `SummaryPayload`. | JSON valid terisi dan tampil terformat. | Implemented (`v1.0.0+`) | `BR-03,04` / `UC-09` |
| `FR-SUM-02` | Sistem | Pembatas `<konteks>` *JSON-escaped*, penolakan injeksi, dan sanitasi XSS/tag kendali. | Perintah injeksi di teks dokumen tidak menyabotase `key_points`. | Implemented (`v1.3.0` `P0`) | `BR-04,15` / `UC-09` |
| `FR-SUM-03` | Sistem | Penolakan `/summary` pada dokumen `!= READY` atau `diarsipkan=true` (*cache miss*) dengan `409` (`DOCUMENT_NOT_READY` / `DOCUMENT_ARCHIVED`). | Mengembalikan `DOCUMENT_NOT_READY` / `DOCUMENT_ARCHIVED`. | Implemented (`v1.0.0+`, `P1` arsip) | `BR-03` / `UC-09` |
| `FR-SUM-04` | Mahasiswa; ada ringkasan | Penyimpanan `dokumen.ringkasan` & `ringkasan_dibuat_pada`; `cached=true` tanpa `regenerate=true` tidak memotong kuota pembatas laju. | Pengembalian *cache* `<= 2s` dan tidak melempar `429`. | Implemented (`v1.0.0+`) | `BR-17` / `UC-09` |
| `FR-SUM-05` | Mahasiswa; doc `READY` | `regenerate=true` dibatasi `5/mnt`; validasi JSON gagal (ulangi 1x) tidak menimpa *cache* lama. | Regenerasi ke-6/mnt menghasilkan `429`; gagal AI mempertahankan *cache* sebelumnya. | Implemented (`v1.3.0` `P0`) | `BR-14,17` / `UC-09` |
| `FR-CHAT-01` | Mahasiswa; doc `READY` | Alur `/api/ai/chat` -> FastAPI `/chat` dengan status `409` (belum siap) dan `404` (bukan pemilik). | Dokumen belum siap menghasilkan `409`; bukan pemilik menghasilkan `404`. | Implemented (`v1.0.0+`) | `BR-03` / `UC-10` |
| `FR-CHAT-02` | Sistem | Validasi seragam `1..1000` char pada `chatSubmissionSchema`, `chatRequestSchema`, dan Pydantic `ChatRequest`. | Pertanyaan kosong/spasi/`> 1000` char ditolak sebelum unggah atau memanggil LLM. | Implemented (`v1.3.0` `P0`) | `BR-17` / `UC-10` |
| `FR-CHAT-03` | Sistem | RPC `cari_potongan()` (maks `5` *chunk*, satu `dokumen_id`, ambang `0,65`, cadangan kata kunci/ikhtisar). | *Chunk* tidak pernah berasal dari dokumen lain. | Implemented (`v1.0.0+`) | `BR-04` / `UC-10` |
| `FR-CHAT-04` | Sistem | Pengembalian `status="insufficient_context"` dan `"Informasi tersebut tidak ditemukan dalam materi."`. | Minimal `9/10` pertanyaan di luar materi dijawab dengan penolakan keterbatasan. | Implemented (`v1.0.0+`) | `BR-04,15` / `UC-10` |
| `FR-CHAT-05` | Sistem | Penyimpanan `user` dan `assistant` ke `pesan_chat` (`urutan`, `user_id`, `dokumen_id`, `versi_dokumen`). | Setiap tanya jawab tersimpan otomatis per dokumen dan pemilik. | Implemented (`v1.0.0+`, `P2` versi) | `BR-02` / `UC-10` |
| `FR-CHAT-06` | Mahasiswa; ada histori | Pemuatan kronologis `pesan_chat` dengan paginasi `MESSAGES_PAGE_SIZE = 20`. | Urutan pesan lama ke baru akurat saat muat ulang atau muat lebih lama. | Implemented (`v1.0.0+`) | `BR-02` / `UC-11` |
| `FR-CHAT-07` | Mahasiswa; chat berhasil | Pengembalian `SourceItem[]` (`sources[]`) dan tampilan *chip* nomor halaman. | Chip sumber halaman dapat diklik dan akurat dengan `sources[]`. | Implemented (`v1.0.0+`) | `BR-04,15` / `UC-10` |
| `FR-CHAT-08` | Mahasiswa; sesi aktif | Sinkronisasi gaya jawaban (`santai`, `analogi`, `step-by-step`) antara `useRuangPahamStore`, `localStorage`, dan `profil_pengguna.preferensi.chatStyle`. | Perubahan gaya memengaruhi *prompt system* dan bertahan lintas perangkat setelah masuk. | Implemented (`v1.3.0` `P0`) | `BR-02,04,15` / `UC-10,13` |
| `FR-CHAT-09` | Sistem | `_sanitize_answer_citations()` menyaring sitasi di luar `allowed_pages`; kuis dihapus dari *backend*, `ActiveDocumentBar`, dan `OVERVIEW_PHRASES`. | `0%` sitasi palsu; `0` *prompt* cepat kuis di `ActiveDocumentBar` maupun `OVERVIEW_PHRASES`. | Implemented (`v1.3.0` `P0`) | `BR-04,15` / `UC-10` |
| `FR-AI-01` | Mahasiswa; doc `READY` | Endpoint `/documents/{id}/extract-tasks` (`persisted=false`) dan tinjauan manual `TaskReviewCard`. | `persisted=false`; `0` item masuk tabel `tugas` sebelum tombol konfirmasi ditekan. | Implemented (`v1.3.0` `P1`) | `BR-03,05,15,18` / `UC-18` |
| `FR-AI-02` | Mahasiswa; ada tugas aktif | Endpoint `/tasks/recommend`, *fallback* lokal, dan konfirmasi manual `AiRecommendDialog`. | `0` mutasi kuadran sebelum pengguna memilih terapkan; **catatan:** perbaikan minor urutan prasyarat dan pencatatan log `BR-24` dicatat pada backlog. | `Implemented (P2)` — `Unit Tested`; Catatan Audit `BR-24` | `BR-01,08,15,18` / `UC-19` |

### Lampiran A.6 Rincian Teknis dan Status Profil, Produktivitas, Pengaturan, UI, Privasi, dan Admin

| ID | Aktor dan Prasyarat | Pemetaan Teknis (Komponen, Fungsi, Basis Data) | Kriteria Penerimaan Terukur | Status dan Fase | Relasi BR / UC |
|---|---|---|---|---|---|
| `FR-PROF-01` | Mahasiswa; sesi aktif | Halaman `/profile` menampilkan email dan identitas dasar akun. | Email dan data pengguna terautentikasi tampil akurat. | Implemented (`v1.0.0+`) | `BR-02` / `UC-12` |
| `FR-PROF-02` | Mahasiswa; sesi aktif | `4` metrik di halaman server `/profile`: dokumen `READY`, tugas `DONE`, pertanyaan `pesan_chat (user)`, dan `streak_belajar` WIB. | Keempat metrik dihitung akurat per `user_id` di halaman server `/profile`. | Implemented (`v1.3.0` `P0`) | `BR-02,06` / `UC-12` |
| `FR-PROF-03` | Sistem | Penyaringan `.eq("user_id", user.id)` dan RLS pada seluruh kueri statistik `/profile`. | `0` data pengguna lain terhitung. | Implemented (`v1.0.0+`) | `BR-02` / `UC-12` |
| `FR-PROF-04` | Mahasiswa; sesi aktif | Validasi `profileSchema` (`fullName`, `username`, `phone`, `bio`, `institution`, `major`, `semester`, `city`) ke metadata Auth dan *timestamp* profil. | Input melebihi batas (mis. bio `> 120` char, telepon tidak valid) ditolak per kolom. | Implemented (`v1.3.0` `P0`) | `BR-02` / `UC-12` |
| `FR-PROD-01` | Mahasiswa; sesi aktif | Halaman `/produktivitas` dan kalkulasi batas WIB `23:55` vs `00:05 WIB` di `stats.ts`. | Batas hari `23:55` vs `00:05 WIB` terkelompok tepat di `stats.ts`. | `Implemented (v1.3.0 P1)`; verifikasi: `Partial` (`2027-01-01` live parsial + `Unit/Mock Tested`); dua subtes batas masih `NOT RUN` | `BR-02,06,07` / `UC-19` |
| `FR-PROD-02` | Mahasiswa; sesi aktif | Komponen `WeeklyWorkloadCard` berdasarkan `estimasi_menit` per mata kuliah dan ambang *overload* `>= 1200` menit. | Mengecualikan tugas `DONE`/`ARCHIVED` dan menjumlah akurat 7 hari berjalan. | `Implemented (P2)`; verifikasi: `Partial` (`2027-01-01` live parsial + `Unit/Mock Tested`); dua subtes masih `NOT RUN` | `BR-02,18` / `UC-19` |
| `FR-SET-01` | Mahasiswa; sesi aktif | Rute `/settings` (*redirect* `/pengaturan`), `/pengaturan/chat`, dan `/bantuan` memakai `WorkspaceShell`. | Semua halaman tampil dengan `WorkspaceShell` dan komponen UI konsisten. | Implemented (`v1.0.0+`) | `BR-02` / `UC-13,14` |
| `FR-SET-02` | Mahasiswa; sesi aktif | Pilihan tema (`light`, `dark`, `system`) via `next-themes` dan sinkronisasi `profil_pengguna.preferensi`. | Tema bertahan lintas sesi dan antarperangkat. | Implemented (`v1.0.0+`) | `BR-02` / `UC-13` |
| `FR-SET-03` | Mahasiswa; sesi aktif | Ukuran teks (`small`, `normal`, `large`) via `data-text-size`, `<Script beforeInteractive>`, dan `preferensi`. | Ukuran teks bertahan saat muat ulang tanpa *flicker*. | Implemented (`v1.0.0+`) | `BR-02` / `UC-13` |
| `FR-SET-04` | Mahasiswa; sesi aktif | Kamus `TRANSLATIONS` (`web/lib/i18n/translations.ts`), `localStorage`, dan `profil_pengguna.preferensi` (`AppPreferencesProvider`) pada **8** *namespace* (`nav`, `header`, `common`, `matrix`, `calendar`, `productivity`, `history`, `settings`) di **8** berkas UI (`sidebar-nav.tsx`, `app-header.tsx`, `matrix-toolbar.tsx`, `calendar-view.tsx`, `productivity-view.tsx`, `weekly-workload-card.tsx`, `activity-export-view.tsx`, `settings-view.tsx`). **Batasan:** `/ruang-paham`, `/mata-kuliah`, `/profile`, `/bantuan`, `/admin`, `/maintenance`, `/pengaturan/chat`, `/`, rute autentikasi (`/login`, `/register`, `/forgot-password`, `/reset-password`), `MONTH_NAMES`/`WEEKDAYS` di `calendar-view.tsx`, dialog/kartu tugas, *toast* Zustand, validasi Zod, serta pesan galat API/SQL tetap berbahasa Indonesia. | Preferensi `id`/`en` bertahan lintas sesi. Seluruh label pada **8** *namespace* `TRANSLATIONS` di **8** berkas UI beralih antara `id` dan `en` (`p2-calendar-export-i18n.test.ts`), sedangkan bagian di luar 8 berkas tersebut belum diterjemahkan. | `Implemented (Partial)` *(Gap Audit P2 — cakupan terbatas pada 8 *namespace* / 8 berkas UI; selaras RTM `Partial / Needs Alignment`)* | `BR-02` / `UC-13` |
| `FR-SET-05` | Mahasiswa; sesi aktif | Pengaturan `taskReminder`, `streakNotification`, dan `ambangPengingatHari` (`1..7`). | Ambang dibatasi `1..7`; menonaktifkan *toggle* segera menghentikan pengingat baru. | Implemented (`v1.3.0` `P1`) | `BR-12` / `UC-13,21` |
| `FR-SET-06` | Mahasiswa; sesi aktif | Halaman `/bantuan` membaca mode AI aktif (`ollama` Lokal vs `gemini` Cloud) dari `/llm/limits`. | Konten privasi FAQ berubah akurat mengikuti mode server aktif. | Implemented (`v1.3.0` `P0`) | `BR-20` / `UC-14` |
| `FR-SET-07` | Mahasiswa; sesi aktif | Tabel `umpan_balik` (`5..2000` char; status `baru`, `diproses`, `selesai`). | Input `< 5` atau `> 2000` ditolak; laporan baru muncul di histori pengguna. | Implemented (`v1.0.0+`) | `BR-02` / `UC-14` |
| `FR-SET-08` | Sistem dan Mahasiswa | Tabel `notifikasi_pengguna` idempoten (`BR-12`) dan sinkronisasi kolom `dibaca`. | Muat ulang 10x tidak menggandakan baris harian; tanda merah *header* hilang saat dibaca. | Implemented (`v1.3.0` `P1`) | `BR-12` / `UC-21` |
| `FR-UI-01` | Sistem | State `loading`, `empty`, `success`, `error`, dan `9` berkas `loading.tsx` di App Router. | `9` rute utama memiliki kerangka `loading.tsx` dan *state* kosong deskriptif. | Implemented (`v1.0.0+`, `P1/P2` lengkap) | `BR-14` / `UC-01..22` |
| `FR-UI-02` | Sistem | `build_error_response` (FastAPI) dan *toast* store bebas *stack trace*, *path* internal, atau *host* basis data. | Semua respons `build_error_response` dan *toast* store bersih dari info internal. | Implemented (`v1.0.0+`) | `BR-14` / `UC-01..22` |
| `FR-PRIV-01` | Mahasiswa; sesi aktif | Tabel `riwayat_aktivitas`, halaman `/riwayat-aktivitas`, migrasi `202612260003`, dan ekspor JSON/CSV (pencatatan aktivitas memakai pembantu sisi klien `BR-23`). | Berkas ekspor `< 5s`, bebas *embedding*/token; **catatan:** pencatatan aktivitas memakai pembantu sisi klien (`BR-23`). | `Implemented (P2)` — Kode, migrasi `202612260003`, dan uji unit tersedia; struktur tabel/RLS `riwayat_aktivitas` dicatat pada laporan historis (`2026-12-27`), sedangkan UAT UI *live* `/riwayat-aktivitas` belum memiliki cakupan `TC-LIVE-*` aktif di `DUPL.md` §3 (`Pending Live Verification`; rujukan historis `test-case.md` pada `TC-LIVE-06` bukan cakupan uji aktif `FR-PRIV-01`) | `BR-02,23` / `UC-22` |
| `FR-PRIV-02` | Mahasiswa; sesi aktif | Edge Function `hapus-akun-mandiri` mengosongkan bucket `dokumen-pdf` lalu `deleteUser()`. | Konfirmasi salah ditolak; mode demo menonaktifkan tombol; laporan `2026-12-27` mencatat hasil eksekusi *live* `0/0/0/0` sisa (`auth`, `profil`, `dokumen`, Storage), sedangkan target batas waktu `≤ 10s` (`NFR-PRV-05`) belum diukur dengan *stopwatch*. | `Implemented (v1.3.0 P0)` — Kode Edge Function, uji unit (`profile-stats-and-delete.test.tsx`), dan catatan eksekusi *live* bersih `0/0/0/0` (`2026-12-27`, `TC-LIVE-06`) tersedia; pengukuran durasi `≤ 10s` (`NFR-PRV-05`) dan lampiran log kueri mentah berstatus `Pending Live Verification` | `BR-02,11` / `UC-22` |
| `FR-PRIV-03` | Mahasiswa; sesi aktif | Lencana mode AI dan persetujuan cloud per cakupan dokumen/input pengguna; penegakan server ditunda ([catatan tindak lanjut persetujuan Cloud AI](../audit/AUD-03-follow-up.md)). | Pemrosesan cloud memerlukan persetujuan sesuai cakupan pada server. | UI dan preferensi tersedia; penegakan server belum diterapkan. `OPEN / HIGH`, ditunda ke tahap berikutnya ([catatan tindak lanjut persetujuan Cloud AI](../audit/AUD-03-follow-up.md)) | `BR-20` / `UC-22` |
| `FR-ADM-01` | Admin; `admin_pahamin` | `/login` (atau OAuth `/auth/callback`) dan formulir `/admin` (`5` gagal / `15` mnt per IP, `timingSafeSecretEqual` demo, `PAHAMIN_ADMIN_EMAIL`, RPC `akses_admin()`, `establishAdminSessionFromLogin`); cookie `pahamin-admin` (`httpOnly: true`, `sameSite=strict`, `path=/`, `secure` saat `NODE_ENV=production`, `maxAge=session.expires_in`), terpisah dari `@supabase/ssr` dan `pahamin-admin-demo`; pintasan `5x` klik logo dihapus dari antarmuka reguler. | Admin yang masuk lewat `/login` langsung diarahkan ke `/admin`, sedangkan mahasiswa ke `/ruang-paham?new=1`. Akun non-admin ditolak dari `/admin`, `logoutAdmin()` memutus sesi admin dan SSR, dan 5x gagal di `/admin` mengunci login sementara. | Implemented + `/admin` `Live Verified` (`v1.2.0` + `dashboardAdmin`); Penyatuan `/login` `Unit Tested` (`Pending Live Verification` Env *Hosting*) | `BR-10` / `UC-02,15` |
| `FR-ADM-02` | Admin; terautentikasi | RPC `ringkasan_admin()`, `GET /llm/limits`, `/health`, dan `monitoring_admin()` (rasio `insufficient_context`, ukuran PDF, total *chunk*, `kode_error`). | Hanya angka total dan batas parameter tampil di panel; degradasi aman bila `monitoring_admin()` belum tersedia. | Implemented (`ringkasan_admin` `Live Verified`; `monitoring_admin` DB Live + `Unit Tested` / UI UAT `Pending Live Verification`) | `BR-10` / `UC-15` |
| `FR-ADM-03` | Admin; terautentikasi | RPC `pengguna_admin` dan Edge Function `admin-pengguna` (aturan sandi `BR-19`, blokir hapus admin/akun ber-PDF `BR-11`). | Hapus sesama admin atau akun ber-PDF ditolak dengan aman. *(Catatan: Edge Function mengembalikan HTTP `200 {message}` saat galat validasi)*. | Implemented + `Live Verified` (`v1.2.0`) | `BR-10,11,19` / `UC-15` |
| `FR-ADM-04` | Admin; terautentikasi | RPC `umpan_balik_admin`, `ubah_status_admin`, `ubah_maintenance_admin`, `adminFilterSchema`, halaman `/maintenance`, dan *bypass* admin di `proxy.ts`. | Filter `adminFilterSchema` dan pesan pemeliharaan (`1..500` char) tervalidasi; saat mode aktif, pengguna non-admin diarahkan ke `/maintenance` sedangkan admin tetap dapat mengakses aplikasi. | Implemented (`umpan_balik` `Live Verified`; Mode Pemeliharaan DB Live + `Unit Tested` / UI UAT `Pending Live Verification`) | `BR-10,22` / `UC-15` |

