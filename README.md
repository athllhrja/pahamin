<h1 align="center">PahaMIn</h1>

<p align="center">
  <strong>Partner Belajar Mahasiswa Indonesia</strong><br>
  Aplikasi web untuk membantu mahasiswa mengatur tugas kuliah, jadwal akademik, dan memahami materi perkuliahan dari dokumen PDF dengan bantuan AI dalam satu tempat.
</p>

<p align="center">
  <a href="https://pahamin-web.vercel.app"><strong>Buka Aplikasi Web</strong></a> &middot;
  <a href="https://github.com/athllhrja/pahamin"><strong>Repository GitHub</strong></a> &middot;
  <a href="#dokumentasi-proyek"><strong>Dokumentasi</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5.3-111111?style=flat-square&logo=nextdotjs" alt="Next.js 16.5.3">
  <img src="https://img.shields.io/badge/FastAPI-0.141.1-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI 0.141.1">
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20pgvector-3ecf8e?style=flat-square&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/AI-Ollama%20%7C%20Gemini-2563eb?style=flat-square" alt="AI Ollama dan Gemini">
</p>

<p align="center">
  <a href="https://pahamin-web.vercel.app">
    <img src="docs/panduan/assets/landing-page.png" width="840" alt="Tampilan Halaman Awal PahaMIn">
  </a>
</p>

---

## Identitas Kelompok

| Informasi | Keterangan |
|---|---|
| **Nama Proyek** | PahaMIn |
| **Nomor Kelompok** | IMPAL 03-07 |
| **Kelas** | IF 04-03 |
| **Program Studi** | S1 Informatika |
| **Institusi** | Telkom University Surabaya |

### Anggota Tim

| No. | Nama | NIM | Peran |
|---:|---|---|---|
| 1 | Calvin Immanuel Lado | 103072400158 | Backend |
| 2 | Andi Athallah Radja Maliq Muhammad | 103072400034 | API AI |
| 3 | Krisna Putra Wicaksana | 103072400079 | Frontend |
| 4 | Hierelda Talahatu | 103072400028 | QA |

---

## Tentang PahaMIn

**PahaMIn** (*Partner Belajar Mahasiswa Indonesia*) adalah aplikasi web yang dirancang untuk membantu mahasiswa mengelola kegiatan akademik sehari-hari secara terpusat. Aplikasi ini menggabungkan pengelolaan tugas kuliah, penjadwalan akademik, pemantauan produktivitas, dan asisten belajar berbasis AI untuk membaca dokumen PDF.

Target pengguna utama PahaMIn adalah mahasiswa perguruan tinggi yang sering menghadapi tumpukan tugas, jadwal ujian yang padat, serta materi kuliah berbentuk PDF yang panjang. Dengan PahaMIn, mahasiswa dapat menentukan prioritas pekerjaan dengan lebih jelas, melacak tenggat waktu, dan mempelajari materi kuliah lebih cepat.

| Masalah | Solusi PahaMIn |
|---|---|
| Tugas kuliah menumpuk dan sulit menentukan mana yang harus dikerjakan lebih dulu. | Pengelompokan tugas menggunakan Matriks Eisenhower lengkap dengan tenggat dan status pengerjaan. |
| Materi kuliah dalam bentuk PDF panjang memakan waktu lama untuk dipahami. | Asisten AI di Ruang Paham membantu meringkas materi dan menjawab pertanyaan berdasarkan isi PDF beserta referensi halamannya. |
| Jadwal mata kuliah, ujian, dan tugas tersebar di berbagai catatan terpisah. | Data semester, mata kuliah, kalender akademik, dan tugas disatukan dalam satu aplikasi. |
| Mahasiswa sulit mengevaluasi kedisiplinan belajar dan ketepatan waktu tugas. | Ringkasan produktivitas dan riwayat aktivitas menampilkan perkembangan penyelesaian tugas secara terukur. |

---

## Fitur Utama

1. **Ruang Paham (`/ruang-paham`)**
   - Mengunggah dokumen PDF (hingga 5 MB dan 20 halaman).
   - Membaca dan memahami isi materi kuliah secara terstruktur.
   - Membuat ringkasan materi secara otomatis dengan bantuan AI.
   - Tanya jawab berdasarkan isi PDF dengan menampilkan referensi halaman sumber.
   - Mengekstrak draf tugas dan jadwal dari isi PDF untuk dikonfirmasi pengguna.
   - Mode `Chat | Tugas` untuk mengubah catatan teks menjadi draf tugas.

2. **Matriks Tugas (`/matrix`)**
   - Mengelola daftar tugas kuliah (tambah, ubah, hapus, arsipkan).
   - Mengelompokkan tugas ke empat kuadran **Matriks Eisenhower** (*Do*, *Decide*, *Delegate*, *Delete*).
   - Mengatur tenggat waktu, prioritas, durasi, prasyarat tugas, dan jadwal berulang.
   - Mengelola status pengerjaan tugas (`TODO`, `IN_PROGRESS`, `DONE`, `ARCHIVED`).
   - Rekomendasi urutan pengerjaan tugas dengan bantuan AI.

3. **Mata Kuliah (`/mata-kuliah`)**
   - Mengelola periode semester dan daftar mata kuliah yang sedang diambil.
   - Menghubungkan mata kuliah dengan tugas dan agenda akademik.

4. **Kalender Akademik (`/kalender`)**
   - Mencatat agenda kuliah, UTS, UAS, dan jadwal akademik lainnya.
   - Menghubungkan agenda dengan mata kuliah serta memantau kepadatan jadwal.

5. **Produktivitas (`/produktivitas`)**
   - Menampilkan ringkasan produktivitas dan *streak* belajar.
   - Memantau tingkat ketepatan waktu penyelesaian tugas serta beban mingguan.

6. **Riwayat Aktivitas (`/riwayat-aktivitas`)**
   - Menampilkan catatan aktivitas pengguna di dalam aplikasi.
   - Mengekspor data pengguna ke format JSON atau CSV.

7. **Profil dan Pengaturan (`/profile`, `/settings`, `/pengaturan/chat`, `/bantuan`)**
   - Mengelola informasi profil dan penghapusan akun mandiri.
   - Mengatur preferensi tampilan (tema, ukuran teks, bahasa antarmuka parsial) dan gaya penjelasan AI (*Santai*, *Analogi*, *Step-by-step*).
   - Mengakses halaman bantuan (FAQ) dan mengirim umpan balik.

8. **Panel Admin (`/admin`)**
   - Menampilkan ringkasan data operasional sistem, moderasi umpan balik pengguna, pengelolaan akun pengguna, dan pengaturan mode pemeliharaan (*maintenance*).

> **Catatan Status Implementasi dan Verifikasi Fitur (`PahaMIn v2.1.0`):**
> - **Diimplementasikan & Diuji Otomatis (*Unit/Mock*):** Seluruh 8 kelompok fitur di atas telah diimplementasikan di kode sumber dan lulus pengujian otomatis lokal (`224/224 PASS` pada `45` berkas, diverifikasi ulang `1 Januari 2027`). Pengujian otomatis memakai *mock* dan tidak membuktikan integrasi Supabase, login, atau AI di lingkungan *live*.
> - **Verifikasi *Live* (`2027-01-01` & Historis):** Pada `1 Januari 2027`, pengujian *live* pada `https://pahamin-web.vercel.app` telah memverifikasi login akun demo, batas akses `/admin`, CRUD semester & mata kuliah (`FR-ACAD-01..02`, termasuk filter lintas `/matrix` dan `/ruang-paham`), CRUD Matriks Tugas, CRUD Kalender Akademik & peringatan kepadatan ujian (`FR-ACAD-03..04`), rekap inti Produktivitas (`FR-PROD-01..02`, `Partial`), serta isolasi dua akun UI + REST API Supabase (`13/14` tabel `public` + Storage `dokumen-pdf`).
> - **Hasil *Live Testing* F01 (`OPEN / PARTIAL`):** Laporan F01 mencatat `40` test case: `11 PASS`, `3 FAIL`, dan `26 BLOCKED`. Defect terbuka: `D-01` (`F01-DOC-02`, `P1`) — recovery reupload dokumen; `D-02` (`F01-SEC-05`, `P2`) — rasio kontras WCAG AA; `D-03` (`F01-SEC-03`, `P2`) — temuan audit dependensi npm. Penanganan ketiga defect dan pemenuhan prasyarat/bukti 26 kasus BLOCKED dilanjutkan pada tahap pengembangan berikutnya; status uji tidak berubah menjadi lulus.

---

## Role Pengguna

Implementasi PahaMIn memiliki dua role pengguna:

1. **Mahasiswa**
   - Mengelola tugas kuliah di Matriks Tugas.
   - Mengelola semester, mata kuliah, dan Kalender Akademik.
   - Menggunakan Ruang Paham untuk mengunggah PDF, membuat ringkasan, dan tanya jawab materi.
   - Melihat ringkasan produktivitas, riwayat aktivitas, mengekspor data, serta mengelola profil dan pengaturan pribadi.

2. **Administrator**
   - Mengakses Panel Admin (`/admin`) sesuai hak akses yang dikonfigurasi.
   - Memantau ringkasan dan informasi operasional sistem.
   - Mengelola akun pengguna, meninjau status umpan balik, serta mengaktifkan atau menonaktifkan mode pemeliharaan (*maintenance*).

---

## Teknologi yang Digunakan

| Bagian | Teknologi | Fungsi |
|---|---|---|
| **Frontend** | Next.js `16.5.3`, React `19.2.8`, TypeScript `^5`, Tailwind CSS `^4`, Zustand `^5.0.15`, Zod `^4.6.5` | Membangun antarmuka pengguna, manajemen *state* (data tampilan), validasi data, serta *server gateway* API. |
| **Backend AI** | Python `3.10+`, FastAPI `0.141.1`, Pydantic, PyMuPDF `1.28.2`, Uvicorn `0.53.0` | Mengekstrak teks PDF, membagi dokumen per bagian, memproses *embedding*, RAG, ringkasan, dan rekomendasi tugas. |
| **Database & Storage** | Supabase, PostgreSQL, `pgvector` (pencarian vektor), Supabase Storage, *Row Level Security* (RLS — pembatasan akses data per pengguna pada 14 tabel), *Edge Functions* (fungsi *serverless*) | Autentikasi, penyimpanan data 14 tabel ber-RLS, pencarian vektor potongan PDF, penyimpanan berkas PDF (`dokumen-pdf`), dan fungsi *serverless* (`admin-pengguna`, `hapus-akun-mandiri`). |
| **AI** | Ollama (mode lokal) & Google Gemini API (mode cloud/hosting) | Menyediakan model bahasa untuk ringkasan, tanya jawab berbasis dokumen, ekstraksi tugas, dan *embedding* pencarian. |
| **Testing & Kualitas Kode** | Python `unittest`, Node.js test runner (`node --test`), Vitest `^4.1.12`, ESLint `^9`, TypeScript (`tsc`), Radon, Lizard | Menjalankan pengujian otomatis, pemeriksaan tipe & gaya kode, serta pengukuran kompleksitas kode (*OO Metric*). |
| **Deployment** | Vercel & Docker Compose | Hosting aplikasi web (`pahamin-web.vercel.app`) beserta dukungan *serverless* Python (`api/vercel.json`), serta container lokal untuk pengembangan. |

---

## Cara Kerja AI

Fitur AI di Ruang Paham bekerja dengan pendekatan **RAG** (*Retrieval-Augmented Generation*), yaitu teknik yang membuat AI menjawab pertanyaan berdasarkan dokumen yang diunggah pengguna, bukan sekadar menebak dari ingatan umum.

Langkah kerjanya secara sederhana:

1. Pengguna mengunggah file PDF materi kuliah.
2. Sistem membaca dan mengekstrak teks dari setiap halaman PDF menggunakan PyMuPDF.
3. Isi materi dibagi menjadi beberapa potongan kecil (*chunk*) beserta nomor halamannya.
4. Sistem membuat representasi numerik (*embedding*) dari setiap potongan agar mudah dicari.
5. Pengguna mengajukan pertanyaan mengenai materi tersebut.
6. Sistem mencari potongan materi yang paling relevan dengan pertanyaan menggunakan pencarian vektor (`pgvector`).
7. Model AI menyusun jawaban berdasarkan potongan yang ditemukan dan menyertakan referensi halaman. Jika materi tidak membahas pertanyaan tersebut, sistem menolak mengarang jawaban.

> **Catatan:** Jawaban AI tetap dapat memiliki keterbatasan atau kekeliruan interpretasi. Pengguna disarankan selalu memeriksa kembali jawaban AI terhadap dokumen PDF asli.

### Dua Mode AI PahaMIn (Lokal dan Hosting)

PahaMIn mendukung dua penyedia AI yang dipilih melalui konfigurasi *environment* (`AI_PROVIDER`), sehingga keduanya tidak berjalan bersamaan pada satu instans layanan.

Saat dijalankan secara lokal di komputer, PahaMIn menggunakan **Ollama** (`AI_PROVIDER=ollama`, pengaturan bawaan repository) sehingga model AI diproses melalui layanan yang berjalan di komputer pengguna. Sementara itu, untuk deployment online (*hosting*), aplikasi dirancang mendukung **Google Gemini API** (`AI_PROVIDER=gemini`) agar tidak memerlukan infrastruktur komputasi khusus untuk menjalankan Ollama di server hosting yang dapat meningkatkan biaya operasional.

#### 1. Mode Lokal (*Local Development*)
- Menggunakan **Ollama** (`AI_PROVIDER=ollama`) yang berjalan di komputer pengguna (`http://127.0.0.1:11434`).
- Konfigurasi model bawaan di repository (`api/core/config.py` dan `api/.env.example`): `OLLAMA_CHAT_MODEL=qwen2.5:3b` (untuk ringkasan dan tanya jawab) serta `OLLAMA_EMBED_MODEL=nomic-embed-text` (untuk *embedding*).
- **Keuntungan:** Model AI berjalan di komputer sendiri, tidak memerlukan API Gemini untuk mode lokal, dan cocok untuk pengembangan maupun pengujian lokal.
- **Catatan:** Performa bergantung pada spesifikasi perangkat, dan pengguna perlu memasang Ollama serta mengunduh model terlebih dahulu.

#### 2. Mode Hosting (*Online*)
- Digunakan saat aplikasi diakses melalui website **[https://pahamin-web.vercel.app](https://pahamin-web.vercel.app)** dengan `AI_PROVIDER=gemini`.
- Konfigurasi model bawaan di repository (`api/core/config.py` dan `api/.env.example`): `GEMINI_CHAT_MODEL=gemini-2.5-flash` dan `GEMINI_EMBED_MODEL=gemini-embedding-001`.
- Pengguna tidak perlu memasang Ollama di perangkatnya dan tidak perlu memasukkan *API key* Gemini sendiri untuk menggunakan aplikasi online.
- **Catatan konfigurasi deployment:** Model Gemini yang aktif pada server hosting ditentukan melalui variabel lingkungan `GEMINI_CHAT_MODEL` di platform hosting (di luar repository Git), sehingga nilai aktual di lingkungan produksi tidak dapat diverifikasi langsung dari berkas repository.

#### Perbandingan Mode AI

| Aspek | Mode Lokal | Mode Hosting |
|---|---|---|
| **Lingkungan** | Komputer pengguna | Website online (`pahamin-web.vercel.app`) |
| **Penyedia AI (`AI_PROVIDER`)** | `ollama` | `gemini` |
| **Model Bawaan Repository** | `qwen2.5:3b` & `nomic-embed-text` | `gemini-2.5-flash` & `gemini-embedding-001` *(dapat diubah lewat env `GEMINI_CHAT_MODEL` di platform hosting)* |
| **Pemrosesan AI** | Lokal di komputer | Layanan Google Gemini API |
| **Instalasi model** | Perlu memasang Ollama dan mengunduh model | Tidak perlu memasang model |
| **Kebutuhan API Gemini** | Tidak untuk mode lokal | Ya (dikonfigurasi di server hosting) |
| **Penggunaan utama** | Pengembangan dan pengujian lokal | Penggunaan aplikasi secara online |

---

## Cara Menjalankan Aplikasi

### A. Menggunakan PahaMIn melalui Hosting (Online)

Cara tercepat untuk mencoba PahaMIn tanpa instalasi:

1. Buka **[https://pahamin-web.vercel.app](https://pahamin-web.vercel.app)** di browser.
2. Masuk (*login*) menggunakan akun yang tersedia atau daftar akun baru.
3. Gunakan aplikasi langsung di browser tanpa perlu memasang Ollama di komputer (ketersediaan fitur AI online bergantung pada konfigurasi layanan di server hosting).

### B. Menjalankan PahaMIn secara Lokal

#### 1. Prasyarat
- **Node.js** `v20+` dan **npm**
- **Python** `3.10+`
- Proyek **Supabase** aktif (dengan ekstensi `vector` dan `pg_cron`)
- **Ollama** terpasang dan berjalan di `http://127.0.0.1:11434`

#### 2. Clone Repository
```powershell
git clone https://github.com/athllhrja/pahamin.git
cd pahamin
```

#### 3. Instalasi Frontend
```powershell
npm --prefix web ci
```

#### 4. Instalasi Backend
```powershell
python -m venv api\.venv
api\.venv\Scripts\python.exe -m pip install -r api\requirements.txt
```

#### 5. Konfigurasi Environment
Salin berkas contoh environment berikut, lalu isi nilainya dengan konfigurasi proyek Anda sendiri (jangan pernah memasukkan `SUPABASE_SERVICE_ROLE_KEY`, *password* database, *token*, atau *API key* rahasia ke dalam repository):

- `web/.env.example` → `web/.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=isi_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=isi_anon_key
FASTAPI_URL=http://127.0.0.1:8000
PAHAMIN_ADMIN_EMAIL=isi_email_admin_opsional
PAHAMIN_ADMIN_DEMO_PASSWORD=
```

- `api/.env.example` → `api/.env`
```env
SUPABASE_URL=isi_url_supabase
SUPABASE_ANON_KEY=isi_anon_key
SUPABASE_STORAGE_BUCKET=dokumen-pdf
AI_PROVIDER=ollama
OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_EMBED_MODEL=nomic-embed-text
OLLAMA_CHAT_MODEL=qwen2.5:3b
OLLAMA_KEEP_ALIVE=30m
GEMINI_API_KEY=
GEMINI_EMBED_MODEL=gemini-embedding-001
GEMINI_CHAT_MODEL=gemini-2.5-flash
SIMILARITY_THRESHOLD=0.65
PROCESS_PDF_SYNC=false
ENABLE_DOCS=false
```

#### 6. Persiapan Supabase
1. Jalankan 11 berkas migrasi SQL di folder `backend/supabase/migrations/` secara berurutan melalui **Supabase Dashboard → SQL Editor** (dari `202611180001_forms.sql` sampai `202612270001_admin_monitoring_maintenance.sql`).
2. Deploy 2 *Edge Functions* di `backend/supabase/functions/` (`admin-pengguna` dan `hapus-akun-mandiri`).

#### 7. Persiapan Model AI Lokal (Ollama)
Pastikan layanan Ollama berjalan (`ollama serve`), lalu unduh model sesuai konfigurasi:
```powershell
ollama pull nomic-embed-text
ollama pull qwen2.5:3b
```

#### 8. Menjalankan Backend
```powershell
api\.venv\Scripts\python.exe -m uvicorn main:app --app-dir api --host 127.0.0.1 --port 8000 --reload
```

#### 9. Menjalankan Frontend
Buka terminal baru, lalu jalankan:
```powershell
npm --prefix web run dev -- -H 127.0.0.1 -p 3000
```

#### 10. Membuka Aplikasi di Browser
Buka **`http://127.0.0.1:3000`** di browser Anda.

> **Catatan:** Repository juga menyediakan `docker-compose.yml` untuk menjalankan layanan `api` dan `web` dengan Docker (khusus Docker Compose, siapkan `web/.env` dan `api/.env`). Untuk langkah instalasi lengkap, urutan migrasi, konfigurasi Docker, dan pemecahan masalah, lihat **[RUNBOOK_LOKAL.md](docs/panduan/RUNBOOK_LOKAL.md)**.

---

## Akses Aplikasi dan Akun Demo

- **Website Aplikasi:** **[https://pahamin-web.vercel.app](https://pahamin-web.vercel.app)**
- **Email Login Akun Demo:** `demotestmain@gmail.com` *(akun khusus demo pengujian aplikasi, bukan akun pribadi dan tidak memiliki akses admin)*
- **Password Akun Demo:** `demotestmainA123`

Login akun demo telah diverifikasi secara *live* pada `https://pahamin-web.vercel.app` (`2027-01-01 WIB`) dan sudah diisi data contoh realistis (1 periode semester aktif, 3 mata kuliah, 10 tugas pada keempat kuadran Matriks Eisenhower dengan 3 tugas selesai, serta 3 agenda akademik termasuk jadwal UTS).

---

## Dokumentasi Proyek

| No. | Dokumen | Tautan | Kegunaan |
|---:|---|---|---|
| 1 | **SKPL** (`v2.6.1`, *Final Januari 2027*) | [docs/requirements/SKPL.md](docs/requirements/SKPL.md) | Spesifikasi kebutuhan fungsional (`87 FR`), nonfungsional (`54 NFR`), *use case* (`22 UC`), dan aturan bisnis (`25 BR`) PahaMIn. |
| 2 | **DPPL** (`v2.6.1`, *Final Januari 2027*) | [docs/design/DPPL.md](docs/design/DPPL.md) | Perancangan arsitektur sistem, modul, basis data (`14` tabel), kontrak API, keamanan, dan desain antarmuka. |
| 3 | **User Manual** (`v2.4.1`, *Final Januari 2027*) | [docs/panduan/USER_MANUAL.md](docs/panduan/USER_MANUAL.md) | Panduan langkah demi langkah penggunaan seluruh fitur aplikasi bagi mahasiswa dan administrator. |
| 4 | **DUPL (Markdown)** (`v2.7.1`, *Final Januari 2027*) | [docs/testing/DUPL.md](docs/testing/DUPL.md) | Dokumen Uji Perangkat Lunak yang mencatat strategi, kasus uji otomatis & *live*, bukti, dan status verifikasi pengujian. |
| 5 | **RTM** (`v2.4.5`, *Final Januari 2027*) | [docs/testing/traceability-matrix.md](docs/testing/traceability-matrix.md) | Matriks keterlacakan yang memetakan setiap kebutuhan sistem ke implementasi dan kasus uji. |
| 6 | **F01 Live Testing Pack** | [docs/testing/F01-LIVE-TEST-PACK.md](docs/testing/F01-LIVE-TEST-PACK.md) | Panduan paket pengujian *live* modular (`Pack A`–`Pack E`) untuk verifikasi sistem secara menyeluruh. |
| 7 | **OO Metric** | [docs/qa/LAPORAN_OO_METRIC_TERKINI.md](docs/qa/LAPORAN_OO_METRIC_TERKINI.md) | Laporan pengukuran OO Metric terbaru PahaMIn terhadap kondisi kode terkini (`Radon`, `Lizard`, `ESLint`, dan metrik CK). |
| 8 | **Architecture Decision Records** | [docs/decisions/](docs/decisions/) | Kumpulan catatan keputusan arsitektur penting (`ADR`) beserta alasan pemilihannya. |
| 9 | **Panduan Instalasi** | [docs/panduan/RUNBOOK_LOKAL.md](docs/panduan/RUNBOOK_LOKAL.md) | Runbook teknis untuk instalasi lokal, migrasi Supabase, Docker, dan pemecahan masalah. |

---

## Pengujian Aplikasi

Pengujian PahaMIn memisahkan secara tegas antara pengujian otomatis lokal (*unit/mock test*), pemeriksaan statis kode, pengujian *live* terhadap layanan nyata, dan *User Acceptance Testing* (UAT). Kelulusan *unit test* tidak berarti seluruh sistem telah lulus pengujian *live*.

Pada verifikasi **1 Januari 2027**, hasil pengujian otomatis lokal tetap tercatat terpisah sebagai `224/224 PASS` pada 45 berkas. Verifikasi skenario *live* `LIVE-01..06` di `https://pahamin-web.vercel.app` menghasilkan `4 PASS` (`LIVE-01..04`) dan `2 PARTIAL` (`LIVE-05..06`). Pengujian menyeluruh F01 mencatat **40 test case: 11 PASS, 3 FAIL, dan 26 BLOCKED**; F01 tetap **`OPEN / PARTIAL`**. Defect D-01 (`F01-DOC-02`, P1), D-02 (`F01-SEC-05`, P2), dan D-03 (`F01-SEC-03`, P2) masih terbuka, bersama tindak lanjut untuk kasus BLOCKED.

| Jenis Pengujian | Hasil | Keterangan |
|---|---|---|
| **Automated Unit Tests — Python (`unittest`)** | `46/46 PASS` | Menguji logika backend FastAPI, validasi PDF, RAG, ekstraksi, dan klien AI (*mock*). |
| **Automated Unit Tests — Node (`node --test`)** | `14/14 PASS` | Menguji validasi skema Zod, perlindungan CSRF, dan utilitas kontrak Ruang Paham. |
| **Automated Unit Tests — Vitest (`web/`)** | `164/164 PASS` | Menguji *store* Zustand, parser, panel admin, dan komponen antarmuka (*unit/mock*). |
| **Total Automated Tests** | **`224/224 PASS`** | Terdiri dari `45` berkas pengujian otomatis lokal (diverifikasi ulang `1 Januari 2027`; tidak menggantikan uji *live*). |
| **Static Checks (`next typegen`, `tsc`, `ESLint`)** | `Exit code 0` | Pemeriksaan tipe TypeScript dan linter lulus tanpa error (`3` peringatan non-blocking). |
| **Live Testing — skenario `LIVE-01..06`** | **`4 PASS`, `2 PARTIAL`** | `LIVE-01..04` `PASS`; `LIVE-05` `PARTIAL` (rekap produktivitas; 4 subtes batas `NOT RUN`); `LIVE-06` `PARTIAL` (`13/14` tabel RLS + Storage `PASS`, `umpan_balik` `NOT RUN`). |
| **Live Testing F01 — 40 test case** | **`OPEN / PARTIAL`** | `11 PASS`, `3 FAIL`, `26 BLOCKED`. Defect terbuka: D-01 (`F01-DOC-02`, P1), D-02 (`F01-SEC-05`, P2), D-03 (`F01-SEC-03`, P2). Defect dan kasus BLOCKED dibawa ke tahap pengembangan berikutnya; belum ada klaim perbaikan atau kelulusan ulang. |
| **UAT (Pengguna Akhir)** | `Belum Lengkap` | Evaluasi internal tercatat pada dokumen uji; UAT pengguna akhir independen di luar tim belum tercatat penuh. |

Rincian lengkap kasus uji dan bukti status tersedia di **[DUPL.md](docs/testing/DUPL.md)** dan **[F01-LIVE-TEST-PACK.md](docs/testing/F01-LIVE-TEST-PACK.md)**.

---

## OO Metric

**OO Metric** (*Object-Oriented Metric*) adalah ukuran kuantitatif untuk menilai seberapa kompleks, rapi, dan mudah dipelihara suatu kode sumber perangkat lunak. Pengukuran ini dilakukan agar tim dapat mendeteksi fungsi atau kelas yang terlalu rumit sejak dini sehingga kode tetap mudah dikembangkan dan diperbaiki.

### Tools dan Bagian yang Diukur

- **Radon:** Mengukur kompleksitas siklomatik (*Cyclomatic Complexity*) dan *Maintainability Index* pada kode backend Python (`api/`).
- **Lizard:** Menganalisis kompleksitas fungsi, jumlah baris logika kode (*NLOC*), dan tingkat duplikasi lintas bahasa pada backend Python (`api/`) dan frontend TypeScript (`web/`).
- **ESLint (`complexity` rule):** Digunakan lewat perintah CLI untuk memeriksa kompleksitas fungsi dan komponen React pada frontend (`web/`).

### Laporan Hasil Pengukuran

- **Laporan Pengukuran Terkini (`PahaMIn v2.0.0`):** [docs/qa/LAPORAN_OO_METRIC_TERKINI.md](docs/qa/LAPORAN_OO_METRIC_TERKINI.md) — laporan pengukuran OO Metric terbaru PahaMIn yang memuat metrik CK per kelas (`WMC`, `DIT`, `NOC`, `CBO`, `RFC`, `LCOM1`), hasil pengukuran `Radon`, `Lizard`, dan `ESLint complexity`, evaluasi heuristik, rekomendasi perbaikan, serta perbandingan terhadap baseline sebelumnya.
- **Dokumen Verifikasi Terkait:** [docs/qa/OO-METRIC-VERIFICATION-2026-12-31.md](docs/qa/OO-METRIC-VERIFICATION-2026-12-31.md) — catatan verifikasi terbatas terhadap baseline pengukuran sebelumnya beserta status tindak lanjutnya.
- **Baseline Historis (`v0.3.0` dan pasca-Sprint 3, arsip):** [docs/qa/LAPORAN_OO_METRIC.md](docs/qa/LAPORAN_OO_METRIC.md) — dipertahankan utuh sebagai arsip perbandingan historis beserta tangkapan layar alat ukur pada fase tersebut.

> **Catatan:** Rujukan utama OO Metric PahaMIn adalah `LAPORAN_OO_METRIC_TERKINI.md`. Dokumen `LAPORAN_OO_METRIC.md` disimpan khusus sebagai arsip baseline historis.

---

## Video Demo Aplikasi

Video demo belum tersedia.

---

## Presentasi

[Link presentasi akan ditambahkan setelah file presentasi selesai.]

---

## Kontribusi dan Penutup

PahaMIn dikembangkan oleh **Kelompok IMPAL 03-07** (Kelas IF 04-03, Program Studi S1 Informatika, Telkom University Surabaya) untuk membantu mahasiswa mengelola tugas, jadwal, dan pembelajaran kuliah dalam satu aplikasi web.

- **Aplikasi Web:** [https://pahamin-web.vercel.app](https://pahamin-web.vercel.app)
- **Repository GitHub:** [https://github.com/athllhrja/pahamin](https://github.com/athllhrja/pahamin)
- **Dokumentasi Utama:** [SKPL](docs/requirements/SKPL.md) &middot; [DPPL](docs/design/DPPL.md) &middot; [User Manual](docs/panduan/USER_MANUAL.md) &middot; [DUPL](docs/testing/DUPL.md) &middot; [OO Metric](docs/qa/LAPORAN_OO_METRIC_TERKINI.md)
