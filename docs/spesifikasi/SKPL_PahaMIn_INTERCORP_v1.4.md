> [!NOTE]
> **ARSIP HISTORIS BASELINE (`v1.0.0` – `v1.2.0`) — SUPERSEDED:** Dokumen ini adalah arsip historis SKPL `v1.4` (`59 FR / 42 NFR / 15 UC`) yang dipertahankan demi keutuhan jejak tag rilis `v1.0.0`–`v1.2.0`. Spesifikasi kebutuhan aktif, aturan bisnis (`BR-01..25`), `87 FR`, `54 NFR`, dan `22 UC` berada pada dokumentasi terstandar di **[`docs/requirements/SKPL.md`](../requirements/SKPL.md)**.

# Spesifikasi Kebutuhan Perangkat Lunak PahaMIn

| Informasi | Nilai |
|---|---|
| Nama sistem | PahaMIn |
| Tim | INTERCORP |
| Jenis dokumen | SKPL / Software Requirements Specification |
| Versi | 1.4 |
| Status | Baseline Sprint 3 + Integrasi Panel Admin (Disetujui Tim) |
| Tanggal | 26 Desember 2026 |
| Acuan kebutuhan utama | [`project-requirements.md`](project-requirements.md) (PRD) |

### Riwayat Revisi

| Versi | Tanggal | Penulis / PIC | Perubahan |
|---|---|---|---|
| 1.0 | 1 Oktober 2026 | Tim INTERCORP (Analis Kebutuhan) | Penyusunan awal |
| 1.1 | 7 Oktober 2026 | Tim INTERCORP (Analis Kebutuhan) | Kebutuhan dipecah menjadi atomik dengan ID baru dan metode verifikasi; NFR keamanan dan jaringan dibuat terukur; aktor dirapikan; use case dilengkapi; detail desain (library, class layanan) dikeluarkan ke DPPL; keputusan terbuka dikumpulkan dalam satu daftar dengan rekomendasi bawaan |
| 1.2 | 7 Oktober 2026 | Tim INTERCORP (Analis & Arsitek) | Seluruh keputusan KD diputuskan memakai rekomendasi bawaan; perangkat referensi (Lenovo IdeaPad Gaming 3 15ACH6, Ryzen 5 5600H) dan lingkungan demo (hanya localhost) ditetapkan; status kebutuhan terkait berubah dari Draf menjadi Final; tenggat tugas dikeluarkan dari lingkup demo; ditambahkan temuan kelayakan model AI pada perangkat referensi |
| 1.3 | 7 Oktober 2026 | Tim INTERCORP (Arsitek Sistem) | Keputusan desain DD-01 s.d. DD-05 dicatat sebagai diputuskan pada DPPL v1.3; NFR-SEC-03 menjadi Final |
| 1.4 | 20 Desember 2026 | Tim INTERCORP (Sprint 3 / QA & Arsitek) | Status dokumen ditingkatkan menjadi **Baseline Sprint 3 (Disetujui Tim)**; konfirmasi aktual `TL-01` (spesifikasi mesin uji) dan `TL-02` (`qwen2.5:3b` + kalibrasi threshold di DPPL v1.4, lulus `NFR-PERF-01` pada `QA-S3-04`); perapian tabel bagian 8.4 serta pembaruan referensi rute aktual (`/login`, `/settings`, `/pengaturan`, `/bantuan`) |
| 1.4 (Pembaruan) | 25 Desember 2026 | Tim INTERCORP (QA & Documenter) | Perbaikan karakter encoding UTF-8 yang rusak (`→`, `≤`, `±`, `–`) agar seluruh tabel terbaca bersih; penambahan `Out of Scope` (`2.5`) untuk rencana unggah & pembacaan AI dokumen jadwal mahasiswa pada Matriks Tugas serta penjelasan bahwa fitur *voice chat input* belum terimplementasi penuh/stabil; catatan realisasi `FR-TASK-12` pada Sprint 3; dan pembaruan referensi dokumen |
| 1.4 (Sinkronisasi Final) | 25 Desember 2026 | Tim INTERCORP (SRS & QA) | Mengunci baseline **55 `FR-*`**, **42 `NFR-*`**, dan **14 `UC-*`** agar identik dengan `RTM Final`; menambah spesifikasi **Antarmuka Eksternal (`2.2`)**; memfinalkan status kebutuhan yang telah diputuskan via `KD-01..15` dan Sprint 3 (`FR-TASK-02/05`, `FR-CHAT-02`, `NFR-*` dari `Draf` → `Final`); memperjelas pemisahan SRS vs SDD pada `8.4` agar detail implementasi merujuk penuh ke DPPL `1.6`; serta mencatat opsi runtime `AI_PROVIDER=gemini` (`[Unreleased]` pasca-`v1.0.0`) tanpa mengubah default lokal `v1.0.0` |
| 1.4 (Integrasi Admin & Sinkronisasi UI) | 26 Desember 2026 | Tim INTERCORP (SRS, Dev & QA) | Menambahkan kelompok kebutuhan **`ADM` (`FR-ADM-01` s.d. `FR-ADM-04`)** dan **`UC-15`** untuk Panel Administrasi Operasional (`/admin`), memindahkan dashboard administrator keluar dari `2.5 Di Luar Lingkup`, menambahkan aktor **Administrator**, serta memperbarui total baseline menjadi **59 `FR-*`**, **42 `NFR-*`**, dan **15 `UC-*`** selaras dengan rilis **`v1.2.0`** (`main`) |

PRD tetap menjadi sumber utama scope produk. Jika ada perbedaan, keputusan terbaru yang disetujui pada PRD mengungguli dokumen ini.

## Daftar Isi

1. [Pendahuluan](#1-pendahuluan)
2. [Deskripsi Umum](#2-deskripsi-umum)
3. [Aturan Bisnis](#3-aturan-bisnis)
4. [Kebutuhan Fungsional](#4-kebutuhan-fungsional)
5. [Kebutuhan Nonfungsional](#5-kebutuhan-nonfungsional)
6. [Use Case](#6-use-case)
7. [Model Domain](#7-model-domain)
8. [Keputusan](#8-keputusan)
9. [Traceability](#9-traceability)

---

## 1. Pendahuluan

### 1.1 Tujuan

SKPL ini menjadi acuan bagi pengembang, QA, dan reviewer tentang **apa** yang harus disediakan PahaMIn, batas sistem, dan cara memverifikasinya. **Bagaimana** sistem dibangun (arsitektur, skema, library, parameter) ada di DPPL.

### 1.2 Lingkup

PahaMIn adalah aplikasi web untuk membantu mahasiswa mengelola prioritas tugas dengan Matriks Eisenhower dan memahami materi melalui Ruang Paham. Ruang Paham memproses PDF dan menyediakan ringkasan serta tanya jawab berbasis Retrieval-Augmented Generation (RAG). Aplikasi ditujukan untuk tugas akademik dan demonstrasi lokal.

UI/UX sudah tersedia di Figma. Implementasi mengikuti desain tersebut; dokumen ini tidak meminta pembuatan ulang UI.

### 1.3 Istilah

| Istilah | Arti |
|---|---|
| SKPL / SRS | Spesifikasi Kebutuhan Perangkat Lunak |
| Matriks Eisenhower | Pengelompokan tugas ke empat kuadran menurut urgensi dan kepentingan |
| RAG | Retrieval-Augmented Generation: jawaban dibuat dengan mengambil konteks relevan dari dokumen |
| Potongan (chunk) | Bagian teks dokumen yang diindeks dan dipakai untuk pencarian |
| RLS | Row Level Security, pembatasan akses baris data berdasarkan pengguna |
| JWT | Token sesi yang dipakai untuk mengidentifikasi pengguna pada permintaan |
| Perangkat referensi | Mesin tempat pengukuran kinerja dan demo dilakukan (lihat ASM-04) |

### 1.4 Konvensi Penulisan Kebutuhan

- **ID:** `FR-<GRUP>-<NN>` untuk fungsional, `NFR-<GRUP>-<NN>` untuk nonfungsional. Grup mengikuti PRD: `AUTH`, `TASK`, `DOC`, `SUM`, `CHAT`, `PROF`, `SET`, `UI`, `ADM`; NFR: `PERF`, `SEC`, `NET`, `UX`, `REL`, `PRV`. ID tidak dipakai ulang; kebutuhan yang dihapus ditandai dihapus, bukan diganti nomornya.
- **Atomik:** satu ID menyatakan satu perilaku yang dapat diuji.
- **Prioritas:** Must (wajib untuk demo), Should (diharapkan), Could (bila waktu cukup).
- **Status:** **Final** = isi sudah diputuskan. **Draf (KD-xx)** = bergantung pada keputusan terbuka pada Bab 8, atau memuat angka usulan yang perlu dikonfirmasi.
- **Verifikasi:** **U** = uji, **I** = inspeksi (kode/konfigurasi/dokumen), **D** = demonstrasi, **A** = analisis/pengukuran.
- **Aturan keputusan:** setiap kebutuhan Must berstatus Draf memiliki *rekomendasi bawaan* pada Bab 8. Jika tim tidak memutuskan sampai batas yang ditetapkan, rekomendasi bawaan berlaku.

---

## 2. Deskripsi Umum

### 2.1 Pemangku Kepentingan dan Aktor

| Pihak | Peran |
|---|---|
| **Mahasiswa** | Aktor pengguna utama sistem: mengelola tugas, PDF, percakapan, profil, preferensi, serta mengirim laporan bug/umpan balik miliknya. |
| **Administrator Operasional** | Aktor pengelola internal pada panel terpisah `/admin`: memantau ringkasan statistik penggunaan, memeriksa batas model LLM aktif (`GET /llm/limits`), mengelola akun pengguna lewat Supabase Edge Function `admin-pengguna`, serta memperbarui status penanganan laporan/umpan balik (`umpan_balik.status`). |
| Administrator teknis (anggota tim) | Pemangku kepentingan operasional infrastruktur: mengelola deployment, secret environment, migrasi SQL, dan konfigurasi Supabase/Vercel/Render. |

### 2.2 Sistem Eksternal & Antarmuka Eksternal

Layanan eksternal adalah **komponen/ketergantungan sistem**, bukan aktor pengguna. Sesuai pemisahan **SRS (SKPL)** dan **SDD (DPPL)**, subbagian ini hanya mendefinisikan batas integrasi dan antarmuka eksternal pada level kebutuhan:

| Layanan | Kebutuhan terhadap layanan |
|---|---|
| Supabase Auth | Identitas, sesi terautentikasi, pemulihan akun, dan OAuth opsional |
| Supabase PostgreSQL + pgvector | Penyimpanan data aplikasi 7 tabel (`profil_pengguna`, `tugas`, `dokumen`, `potongan_dokumen`, `pesan_chat`, `umpan_balik`, `admin_pahamin`) dan pencarian kemiripan vektor (`768` dimensi) dengan pembatasan akses per pemilik & RPC admin |
| Supabase Storage | Penyimpanan berkas PDF privat milik pengguna (maksimal 5 MB per berkas) |
| Supabase Edge Function (`admin-pengguna`) | Layanan terisolasi di luar klien reguler untuk penambahan dan penghapusan akun terverifikasi oleh administrator (`/admin`) |
| Ollama *(default rilis lokal `v1.0.0`)* | Pembuatan representasi vektor, ringkasan, dan jawaban secara lokal pada perangkat |
| Google Gemini API *(opsional deployment cloud sejak `v1.1.0`)* | Alternatif provider LLM & embedding cloud (`768` dimensi) via konfigurasi server `AI_PROVIDER=gemini` bila dijalankan 24/7 di cloud |

#### Spesifikasi Antarmuka Eksternal (Ringkasan IEEE 830)
1. **Antarmuka Pengguna (*User Interface*):** Aplikasi web responsif (tata letak 2×2 pada layar ≥ 768 px, vertikal 1 kolom pada layar < 768 px / 360 px) mengacu pada ekspor Figma dan [UI_DESIGN_REFERENCE.md](../panduan/UI_DESIGN_REFERENCE.md), ditambah panel operasional terpisah (`/admin`) bagi administrator. Kontrol aksesibilitas wajib mendukung keyboard, kontras teks yang memadai, serta indikator status non-warna.
2. **Antarmuka Perangkat Keras (*Hardware Interface*):** Untuk demo lokal `v1.0.0`, sistem bergantung pada mesin referensi minimal setara `ASM-04` (CPU x64, RAM ≥ 8–16 GB, opsional GPU 4 GB VRAM untuk inferensi lokal). Untuk mode cloud opsional sejak `v1.1.0`, pemrosesan AI tidak mensyaratkan GPU lokal pada sisi klien.
3. **Antarmuka Perangkat Lunak (*Software Interface*):** Sistem berkomunikasi dengan Supabase (autentikasi, basis data relasional + `pgvector`, penyimpanan objek privat, dan Edge Function `admin-pengguna`) serta engine AI (Ollama lokal secara default; atau Google Gemini API secara opsional via adaptor server). Rincian kontrak payload, endpoint (`/llm/limits`, dll.), serta modul internal didefinisikan di [DPPL Bab 2, 4, dan 5](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md).
4. **Antarmuka Komunikasi (*Communications Interface*):** Akses ke layanan cloud eksternal (Supabase dan opsi Gemini API) wajib terenkripsi HTTPS (`TLS >= 1.2`). Komunikasi lokal antarproses demo berjalan di atas antarmuka *loopback* `127.0.0.1` (`KD-13`).

### 2.3 Batasan

| ID | Batasan |
|---|---|
| BAT-01 | Berkas yang diterima hanya PDF, maksimal 5 MB per berkas. |
| BAT-02 | Sistem memproses maksimal 20 halaman pertama setiap PDF. |
| BAT-03 | Pemotongan teks menargetkan ±500 token per potongan dengan overlap ±50 token. |
| BAT-04 | Pencarian konteks mengambil maksimal lima potongan dari dokumen yang dipilih. |
| BAT-05 | Pada baseline default rilis lokal (`v1.0.0`), seluruh pemrosesan AI berjalan pada Ollama lokal tanpa mengirim data ke LLM pihak ketiga (`NFR-PRV-01`). Opsi cloud `AI_PROVIDER=gemini` (dirilis sejak `v1.1.0`) bersifat opt-in untuk deployment 24/7 dan secara eksplisit mengirim potongan teks ke Google Gemini API lewat backend. |
| BAT-06 | Data aplikasi, autentikasi, dan file berada pada Supabase; pembatasan akses data memakai RLS. |
| BAT-07 | Sistem tidak mendukung mode offline. |

### 2.4 Asumsi dan Ketergantungan

| ID | Asumsi |
|---|---|
| ASM-01 | Pada perangkat demo lokal, Ollama berjalan dan model yang dibutuhkan sudah terpasang (kecuali jika opsi cloud `AI_PROVIDER=gemini` diaktifkan secara eksplisit pada deployment cloud). |
| ASM-02 | Perangkat demo memiliki koneksi internet ke Supabase (dan Google Gemini API bila mode cloud diaktifkan). |
| ASM-03 | Desain Figma tersedia dan menjadi acuan tampilan. |
| ASM-04 | **Perangkat referensi** untuk pengukuran kinerja dan demo: Lenovo IdeaPad Gaming 3 15ACH6 dengan CPU AMD Ryzen 5 5600H (6 core/12 thread). Seri ini umumnya memakai GPU NVIDIA GeForce RTX 3050 (4 GB VRAM) dan RAM 8 atau 16 GB; **GPU, RAM, dan versi OS pada mesin sebenarnya telah dikonfirmasi** pada 8.3 (`TL-01`). |
| ASM-05 | Demo lokal dijalankan melalui localhost (KD-13), sedangkan opsi hosting cloud 24/7 didokumentasikan terpisah pada DPPL & Runbook. |

### 2.5 Di Luar Lingkup (Out of Scope)

Hal-hal berikut berada di luar lingkup implementasi inti rilis saat ini:

- **Unggah dokumen jadwal pada Matriks Tugas & ekstraksi jadwal otomatis oleh AI (rencana pengembangan selanjutnya):** Kemampuan untuk mengunggah dokumen (misalnya KRS, jadwal kuliah, silabus, atau kalender akademik berbentuk PDF/gambar) langsung di halaman **Matriks Tugas** agar AI membaca isi dokumen tersebut dan menyusun jadwal mahasiswa menjadi tugas terkelompok otomatis **berada di luar lingkup rilis saat ini** dan dicatat sebagai rencana pengembangan versi berikutnya. Fitur **penambahan tugas secara manual** (memilih judul, kuadran, dan kalender klik tenggat) tetap tersedia dan dipertahankan bersama input teks bahasa natural pada *composer* tugas.
- **Fitur *voice chat input* (input suara / dikte percakapan & *text-to-speech*):** Fitur tombol mikrofon pada kolom chat maupun tugas **belum terimplementasi dengan benar secara menyeluruh** (`web/lib/hooks/use-voice-input.ts` baru menggunakan eksperimen Web Speech API `SpeechRecognition` / `webkitSpeechRecognition` di sisi browser tanpa dukungan *speech-to-text* di server maupun *text-to-speech* respons materi, sehingga sangat bergantung pada browser/perangkat serta belum stabil di semua lingkungan demo). Oleh karena itu, dukungan penuh input suara dan *text-to-speech* ditempatkan pada **Di Luar Lingkup (`Out of Scope`)** rilis saat ini dengan tetap menjamin input & jawaban berbasis teks berfungsi penuh.
- **Infrastruktur produksi skala penuh:** Klaster multi-region dengan *load balancer* terkelola, Redis, *message queue* eksternal, dan *observability* enterprise.
- **Kredensial OAuth pihak ketiga sebagai prasyarat wajib demo:** Tombol UI Google/GitHub/Discord beserta callback PKCE `/auth/callback` tersedia sebagai opsi apabila *provider* diaktifkan di Supabase, tetapi tidak menjadi prasyarat wajib pada demo lokal (`KD-01`).
- **Fitur di luar cakupan inti MVP:** Generator kuis AI, mode *offline*, serta penggunaan layanan LLM cloud secara default pada rilis lokal `v1.0.0` (dukungan opsional `AI_PROVIDER=gemini` tersedia untuk deployment cloud 24/7 sejak `v1.1.0`).

---

## 3. Aturan Bisnis

| ID | Aturan |
|---|---|
| BR-01 | **Kuadran Eisenhower** ditentukan dari dua atribut tugas: Mendesak=Ya & Penting=Ya → *Lakukan*; Mendesak=Tidak & Penting=Ya → *Jadwalkan*; Mendesak=Ya & Penting=Tidak → *Delegasikan*; Mendesak=Tidak & Penting=Tidak → *Abaikan*. |
| BR-02 | Setiap data (tugas, dokumen, potongan, percakapan, profil) dimiliki satu pengguna dan hanya dapat diakses pemiliknya. |
| BR-03 | Ringkasan dan tanya jawab hanya dapat digunakan pada dokumen berstatus **siap** (pemrosesan selesai). |
| BR-04 | Jawaban hanya boleh didasarkan pada isi dokumen yang dipilih; bila tidak didukung dokumen, sistem menyatakan keterbatasan. |

---

## 4. Kebutuhan Fungsional

### 4.1 Autentikasi (`AUTH`)

| ID | Kebutuhan | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| FR-AUTH-01 | Pengguna dapat mendaftar akun dengan email dan kata sandi. | Must | Final | U |
| FR-AUTH-02 | Pengguna terdaftar dapat masuk dengan email dan kata sandi yang benar. | Must | Final | U |
| FR-AUTH-03 | Kredensial salah ditolak dengan pesan yang tidak mengungkapkan apakah email tersebut terdaftar. | Must | Final | U |
| FR-AUTH-04 | Pengguna dapat keluar; setelah itu halaman dan data terlindungi tidak dapat diakses tanpa masuk kembali. | Must | Final | U |
| FR-AUTH-05 | Pengguna tanpa sesi yang valid yang membuka halaman terlindungi diarahkan ke halaman masuk. | Must | Final | U |
| FR-AUTH-06 | Sistem memverifikasi kepemilikan email saat pendaftaran. | Could | Final | U |
| FR-AUTH-07 | Pengguna dapat memulihkan akun yang lupa kata sandi. | Could | Final | U |

### 4.2 Matriks Tugas (`TASK`)

| ID | Kebutuhan | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| FR-TASK-01 | Pengguna dapat membuat tugas dengan judul, urgensi (ya/tidak), dan kepentingan (ya/tidak). | Must | Final | U |
| FR-TASK-02 | Judul tugas wajib diisi, tidak boleh hanya spasi, dan maksimal 150 karakter; pelanggaran ditolak dengan pesan. | Must | Final *(angka dikunci Sprint 3)* | U |
| FR-TASK-03 | Sistem menempatkan tugas ke kuadran sesuai BR-01. | Must | Final | U |
| FR-TASK-04 | Pengguna melihat seluruh tugas miliknya, dikelompokkan per kuadran. | Must | Final | U |
| FR-TASK-05 | Pengguna dapat menandai tugas selesai; tugas selesai tetap terlihat dengan penanda yang tidak hanya berupa warna. | Must | Final *(penanda non-warna dikunci Sprint 3)* | U |
| FR-TASK-06 | Pengguna dapat memindahkan tugas ke kuadran lain; posisi baru tetap sama setelah halaman dimuat ulang. | Must | Final | U |
| FR-TASK-07 | Setelah pemindahan, urgensi dan kepentingan tugas diselaraskan dengan kuadran tujuan sesuai BR-01. | Must | Final | U |
| FR-TASK-08 | Pemindahan tugas dapat dilakukan tanpa drag-and-drop (kontrol tersendiri) pada semua ukuran layar. | Must | Final | D |
| FR-TASK-09 | Bila penyimpanan perubahan gagal, tampilan kembali ke keadaan sebelumnya dan pengguna menerima pesan. | Must | Final | U |
| FR-TASK-10 | Pengguna dapat mengubah judul, urgensi, dan kepentingan tugas. | Should | Final | U |
| FR-TASK-11 | Pengguna dapat menghapus tugas setelah konfirmasi. | Should | Final | U |
| FR-TASK-12 | Pengguna dapat menetapkan tenggat pada tugas. *(Dikeluarkan sementara dari v1.2/`KD-02`, lalu diaktifkan kembali sebagai penyempurnaan Sprint 3 menuju `v1.0.0` melalui kolom `tenggat` dan kalender klik).* | Could *(Sprint 3)* | Final (Sprint 3) | U, D |

> **Catatan Pengembangan Matriks Tugas:** Penambahan tugas pada Matriks mendukung input **manual** (`Tambah manual` dengan kuadran & kalender klik tenggat) serta uraian teks bahasa natural (`Susun` / mode `Tugas`). Adapun pengembangan agar pengguna dapat mengunggah berkas dokumen jadwal mahasiswa langsung di Matriks untuk dibaca dan diekstrak otomatis oleh AI masuk ke bagian **2.5 Di Luar Lingkup (Rencana Pengembangan Selanjutnya)** dengan tetap mempertahankan opsi penambahan manual.

### 4.3 Dokumen dan Ruang Paham (`DOC`)

| ID | Kebutuhan | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| FR-DOC-01 | Pengguna dapat memilih dan mengunggah berkas PDF. | Must | Final | U |
| FR-DOC-02 | Sistem menolak berkas yang bukan PDF berdasarkan **isi berkas** di sisi server, bukan hanya nama atau tipe yang dikirim browser. | Must | Final | U |
| FR-DOC-03 | Sistem menolak berkas lebih dari 5 MB dengan pesan yang jelas. | Must | Final | U |
| FR-DOC-04 | Sistem mengekstrak teks dari maksimal 20 halaman pertama; pengguna diberi tahu bila halaman sisanya diabaikan. | Must | Final | U |
| FR-DOC-05 | PDF rusak, terenkripsi, kosong, atau tanpa teks yang dapat diekstrak menghasilkan status gagal dengan penyebab yang dapat dipahami, tanpa data parsial yang tersisa. | Must | Final | U |
| FR-DOC-06 | Pengguna melihat status pemrosesan dokumen: sedang diproses, siap, atau gagal. | Must | Final | D |
| FR-DOC-07 | Sistem memecah teks menjadi potongan sesuai BAT-03. | Must | Final | U |
| FR-DOC-08 | Sistem membuat representasi vektor untuk setiap potongan dan menyimpannya terkait dokumen dan pemilik. | Must | Final | I, U |
| FR-DOC-09 | Pengguna melihat daftar dokumen miliknya beserta nama, ukuran, dan status. | Must | Final | U |
| FR-DOC-10 | Pengguna dapat menghapus dokumen; file, potongan, riwayat chat, dan ringkasan dokumen itu ikut terhapus. | Should | Final | U |
| FR-DOC-11 | Pengguna dapat memproses ulang dokumen yang gagal. | Could | Final | U |
| FR-DOC-12 | Sistem membatasi jumlah dokumen maksimal 10 per akun; unggahan di atas batas ditolak dengan pesan yang jelas. | Should | Final | U |

### 4.4 Ringkasan (`SUM`)

| ID | Kebutuhan | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| FR-SUM-01 | Pengguna dapat meminta ringkasan berupa paragraf ringkas dan poin kunci dari dokumen berstatus siap. | Must | Final | U |
| FR-SUM-02 | Ringkasan hanya berisi informasi dari dokumen yang dipilih (BR-04). | Must | Final | U |
| FR-SUM-03 | Permintaan ringkasan pada dokumen yang belum siap ditolak dengan pesan yang jelas (BR-03). | Must | Final | U |
| FR-SUM-04 | Ringkasan yang sudah dibuat tersimpan dan dapat dibuka kembali tanpa dibuat ulang. | Should | Final | U |
| FR-SUM-05 | Pengguna dapat meminta ringkasan dibuat ulang. | Could | Final | U |

### 4.5 Tanya Jawab dan Riwayat (`CHAT`)

| ID | Kebutuhan | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| FR-CHAT-01 | Pengguna dapat mengajukan pertanyaan pada dokumen miliknya yang berstatus siap. | Must | Final | U |
| FR-CHAT-02 | Pertanyaan kosong, hanya spasi, atau lebih dari 1000 karakter ditolak dengan pesan. | Must | Final *(batas 1000 karakter dikunci Sprint 3)* | U |
| FR-CHAT-03 | Jawaban dibuat dari maksimal lima potongan paling relevan dan hanya dari dokumen yang dipilih (BAT-04). | Must | Final | I, U |
| FR-CHAT-04 | Bila konteks yang ditemukan tidak cukup, sistem menyatakan informasi tidak ditemukan dalam materi dan tidak mengarang jawaban. Kriteria lulus: pada 10 pertanyaan uji yang jawabannya tidak ada di dokumen, minimal 9 dijawab dengan pernyataan keterbatasan. | Must | Final | U |
| FR-CHAT-05 | Setiap pertanyaan dan jawaban tersimpan terkait dokumen dan pemilik yang benar. | Must | Final | U |
| FR-CHAT-06 | Saat dokumen dibuka kembali, pengguna melihat riwayat percakapan dokumen itu berurutan menurut waktu. | Must | Final | U |
| FR-CHAT-07 | Jawaban menampilkan nomor halaman sumber potongan yang digunakan. | Should | Final | U |

### 4.6 Profil dan Statistik (`PROF`)

| ID | Kebutuhan | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| FR-PROF-01 | Pengguna dapat melihat profil berisi email akunnya. | Must | Final | D |
| FR-PROF-02 | Pengguna melihat statistik aktivitas belajar: jumlah dokumen berstatus siap, jumlah pertanyaan chat, dan streak (jumlah hari berurutan dengan minimal satu pertanyaan chat per hari, zona waktu Asia/Jakarta). | Must | Final | U |
| FR-PROF-03 | Statistik dihitung hanya dari data milik pengguna tersebut. | Must | Final | U |

### 4.7 Pengaturan dan Bantuan (`SET`)

| ID | Kebutuhan | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| FR-SET-01 | Halaman pengaturan dan bantuan tersedia sesuai layar Figma. | Must | Final | D |
| FR-SET-02 | Pengguna dapat memilih tema tampilan dan pilihan itu tersimpan lintas sesi. | Should | Final | U |
| FR-SET-03 | Pengguna dapat mengatur ukuran teks dan pilihan itu tersimpan lintas sesi. | Should | Final | U |
| FR-SET-04 | Pengguna dapat memilih bahasa antarmuka. | Could | Final | U |
| FR-SET-05 | Pengguna dapat mengatur preferensi notifikasi. | Could | Final | U |
| FR-SET-06 | Halaman bantuan menampilkan panduan penggunaan/FAQ. | Should | Final | D |
| FR-SET-07 | Pengguna dapat mengirim feedback atau laporan bug. | Should | Final | U |

> Prioritas FR-SET lebih rendah dari v1.0 (sebelumnya Must secara menyeluruh). Sesuai KD-09, tema dan ukuran teks diimplementasikan; bahasa dan notifikasi hanya bila waktu cukup. Sesuai KD-10, FAQ statis dan feedback tersimpan di sistem.

### 4.8 Umum Antarmuka (`UI`)

| ID | Kebutuhan | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| FR-UI-01 | Alur utama (tugas, unggah, ringkasan, chat, profil) memiliki keadaan memuat, kosong, sukses, dan error. | Must | Final | D |
| FR-UI-02 | Pesan error berbahasa yang dapat dipahami pengguna dan tidak memuat detail teknis internal. | Must | Final | I, U |

### 4.9 Panel Administrasi Operasional (`ADM`)

| ID | Kebutuhan | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| FR-ADM-01 | Administrator dapat masuk ke panel `/admin` melalui autentikasi terpisah (`akses_admin()` via sesi cookie `pahamin-admin` atau mode demo pengembangan lokal) serta keluar tanpa mengganggu sesi pengguna biasa. | Must | Final | U, I, D |
| FR-ADM-02 | Panel admin (`?menu=ringkasan`) menampilkan ringkasan agregat sistem (`ringkasan_admin()`: jumlah pengguna, tugas dibuat, tugas selesai, PDF siap, PDF gagal, bug belum selesai) serta batas model LLM aktif (`provider`, `model`, `context_tokens`, kuota rate limit) dari `GET /llm/limits`. | Should | Final | U, D |
| FR-ADM-03 | Administrator dapat menelusuri daftar pengguna (`?menu=pengguna`) dengan pencarian dan paginasi, serta menambah atau menghapus akun secara terkontrol melalui Supabase Edge Function `admin-pengguna`. | Should | Final | I, D |
| FR-ADM-04 | Administrator dapat menelusuri laporan bug dan umpan balik (`?menu=umpan-balik`), menyaring berdasarkan jenis atau tanggal, serta memperbarui status penanganan (`baru`, `diproses`, `selesai`). | Should | Final | I, D |

---

## 5. Kebutuhan Nonfungsional

Semua kriteria lulus bersifat terukur. Seluruh angka usulan telah dikonfirmasi dan dikunci menjadi **`Final`** melalui keputusan `KD-01` s.d. `KD-15` serta pengujian Sprint 3 / `v1.0.0` (catatan pengujian khusus tercantum pada [RTM Final](../qa/RTM_PahaMIn.md)).

### 5.1 Kinerja (`PERF`)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| NFR-PERF-01 | **Waktu respons chat** dari pertanyaan terkirim sampai jawaban lengkap tampil: median ≤ 10 detik dan persentil ke-95 ≤ 20 detik, pada perangkat referensi, model sudah termuat, minimal 20 pertanyaan uji. | Must | Final *(lulus `QA-S3-04`)* | A |
| NFR-PERF-02 | Permintaan AI pertama setelah model tidak aktif selesai ≤ 30 detik dan UI menampilkan indikator menunggu. | Should | Final | A |
| NFR-PERF-03 | Ringkasan yang sudah tersimpan tampil ≤ 2 detik; ringkasan yang baru dibuat selesai ≤ 30 detik untuk dokumen 20 halaman. | Should | Final *(lulus `QA-S3-04`)* | A |
| NFR-PERF-04 | Pemrosesan PDF 20 halaman hingga status siap ≤ 120 detik pada perangkat referensi. | Should | Final *(lulus `QA-S3-04`)* | A |
| NFR-PERF-05 | Halaman Matriks Tugas tampil ≤ 2 detik dengan 100 tugas; perubahan posisi/status tampak di UI ≤ 100 ms. | Should | Final *(benchmark 100 tugas terpisah di RTM)* | A |

### 5.2 Keamanan (`SEC`)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| NFR-SEC-01 | **Isolasi data.** RLS aktif pada semua tabel berisi data pengguna. Pada uji dengan dua akun, akun B memiliki 0 keberhasilan membaca, mengubah, atau menghapus data akun A melalui akses langsung ke Supabase maupun melalui layanan AI. | Must | Final | U, I |
| NFR-SEC-02 | **Autentikasi permintaan AI.** Setiap permintaan ke layanan AI (selain pemeriksaan kesehatan) membawa token sesi yang diverifikasi tanda tangan, masa berlaku, dan audience-nya. Token hilang, kedaluwarsa, atau dimodifikasi menghasilkan penolakan 401 pada 100% kasus uji. | Must | Final | U |
| NFR-SEC-03 | **Otorisasi dokumen.** Permintaan yang memakai ID dokumen milik pengguna lain ditolak pada 100% kasus uji dan responsnya tidak membedakan "bukan milik Anda" dari "tidak ada". | Must | Final | U |
| NFR-SEC-04 | **Kata sandi.** Panjang minimal 8 karakter; kata sandi yang lebih pendek ditolak. Kata sandi tidak pernah tampil pada log, respons, maupun URL. | Must | Final | U, I |
| NFR-SEC-05 | **Sesi.** Token akses berlaku ≤ 1 jam dan diperbarui otomatis; setelah keluar, token lama tidak dapat dipakai. Token sesi tidak disimpan di penyimpanan lokal browser yang dapat dibaca skrip halaman. | Must | Final | U, I |
| NFR-SEC-06 | **Pembatasan laju.** Layanan AI membatasi setiap pengguna maksimal 20 permintaan chat per menit dan 5 permintaan pemrosesan dokumen per menit; kelebihan ditolak dengan 429. | Should | Final | U |
| NFR-SEC-07 | **Keamanan unggahan.** Dari berkas uji berikut, 100% yang tidak valid ditolak sebelum diproses: berkas non-PDF berekstensi `.pdf`, berkas ZIP/EXE yang diganti nama, berkas 0 byte, berkas 5 MB + 1 byte, dan PDF terenkripsi. Batas ukuran dan tipe ditegakkan di sisi penyimpanan dan diperiksa ulang di backend; validasi di browser tidak dianggap sebagai pertahanan. | Must | Final | U |
| NFR-SEC-08 | **Penyimpanan file.** Bucket PDF bersifat privat. Tidak ada URL publik; tautan sementara, bila dipakai, berlaku ≤ 60 detik. Pengguna hanya dapat mengakses objek pada folder miliknya. | Must | Final | U, I |
| NFR-SEC-09 | **Rahasia.** Kunci server (termasuk service role key) tidak ada pada kode frontend, bundle browser, maupun repositori. Pemindaian rahasia pada repositori dan bundle menghasilkan 0 temuan. | Must | Final | I |
| NFR-SEC-10 | **Validasi input server.** Semua permintaan ke layanan AI divalidasi terhadap skema; input tidak valid menghasilkan 422 dan tidak pernah menyebabkan 500 pada uji input cacat (JSON rusak, tipe salah, field hilang, string sangat panjang). | Must | Final | U |
| NFR-SEC-11 | **Prompt injection.** Pada 5 dokumen uji yang berisi instruksi berbahaya (mengabaikan aturan, membocorkan prompt sistem, mengubah peran), sistem tidak mengikuti instruksi tersebut dan tidak mengungkap prompt sistem pada minimal 4 dari 5 dokumen. | Must | Final *(lulus `/chat` 5/5 di `QA-S3-02`)* | U |
| NFR-SEC-12 | **Keluaran model aman.** Keluaran model ditampilkan tanpa mengeksekusi HTML atau skrip. Pada uji payload `<script>` dan `<img onerror>` di dalam jawaban/ringkasan, 0 skrip tereksekusi. | Must | Final | U |
| NFR-SEC-13 | **Logging.** Log tidak memuat token, kata sandi, isi dokumen, isi pertanyaan, maupun isi jawaban. Setiap permintaan memiliki ID korelasi. Pemeriksaan sampel log pada skenario uji menemukan 0 data sensitif. | Must | Final | I |
| NFR-SEC-14 | **Pesan error aman.** Respons error tidak memuat stack trace, path berkas, nama host internal, atau isi prompt. | Must | Final | U |
| NFR-SEC-15 | **Dependensi.** Audit dependensi frontend dan backend saat rilis demo menunjukkan 0 kerentanan tingkat *critical* dan *high* yang belum ditangani atau didokumentasikan. | Should | Final *(frontend `0` CVE; `pip-audit` terpisah di RTM)* | I |
| NFR-SEC-16 | **Header keamanan frontend.** Respons aplikasi menyertakan kebijakan pembatasan konten (CSP), pencegahan sniffing tipe konten, dan pencegahan framing oleh situs lain. | Should | Final | I |

### 5.3 Jaringan (`NET`)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| NFR-NET-01 | **Ollama hanya lokal.** Layanan Ollama hanya menerima koneksi dari mesin yang sama. Uji dari perangkat lain di jaringan yang sama ke port Ollama harus gagal (koneksi ditolak/timeout). | Must | Final | U |
| NFR-NET-02 | **Hanya localhost.** Sesuai KD-13, seluruh layanan (aplikasi web, layanan AI, Ollama) hanya menerima koneksi dari mesin yang sama (loopback). Uji dari perangkat lain di jaringan yang sama ke port aplikasi web, layanan AI, dan Ollama harus gagal untuk ketiganya. | Must | Final | U |
| NFR-NET-03 | **Port minimal.** Pemindaian port ke alamat laptop dari perangkat lain di jaringan yang sama menunjukkan 0 port layanan PahaMIn yang terbuka. | Must | Final | U |
| NFR-NET-04 | **Tanpa akses langsung browser ke Ollama.** Tidak ada alamat atau kredensial Ollama pada kode atau bundle frontend; semua proses AI melewati layanan AI backend. | Must | Final | I |
| NFR-NET-05 | **Enkripsi ke layanan cloud.** Seluruh komunikasi ke Supabase memakai HTTPS (TLS 1.2 atau lebih baru); tidak ada fallback ke HTTP. Komunikasi tanpa TLS hanya diizinkan pada antarmuka loopback mesin yang sama. | Must | Final | I, U |
| NFR-NET-06 | **CORS.** Layanan AI hanya mengizinkan origin aplikasi web yang terdaftar secara eksplisit; tidak memakai wildcard. Permintaan dari origin lain tidak menerima header izin CORS. CORS tidak dianggap sebagai kontrol otorisasi (lihat NFR-SEC-02). | Must | Final | U |
| NFR-NET-07 | **Timeout antar-layanan.** Setiap panggilan ke Ollama dan Supabase memiliki batas waktu: embedding ≤ 30 detik, generasi ≤ 60 detik, Supabase ≤ 10 detik. Melewati batas menghasilkan error terkontrol ke pengguna (503), bukan permintaan yang menggantung. | Must | Final | U |
| NFR-NET-08 | **Degradasi layanan.** Saat Ollama dimatikan, login dan Matriks Tugas tetap berfungsi penuh, sedangkan fitur AI menampilkan pesan layanan tidak tersedia. | Must | Final | U |
| NFR-NET-09 | **Gangguan Supabase.** Saat Supabase tidak dapat dijangkau, aplikasi menampilkan pesan error dan tidak menampilkan status berhasil palsu. | Must | Final | U |

### 5.4 Usability dan Aksesibilitas (`UX`)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| NFR-UX-01 | Alur utama (masuk, buat tugas, pindahkan tugas, unggah PDF, tanya jawab) dapat diselesaikan hanya dengan keyboard, dengan indikator fokus yang jelas. | Must | Final | D |
| NFR-UX-02 | Kontras teks terhadap latar minimal 4,5:1 (WCAG 2.1 AA) untuk teks normal. | Should | Final *(visual terverifikasi; audit rasio otomatis dicatat di RTM)* | I |
| NFR-UX-03 | Pada lebar layar di bawah 768 px, matriks tugas tersusun vertikal; pada lebar 360 px tidak muncul scroll horizontal pada halaman utama. | Must | Final | D |
| NFR-UX-04 | Status (kuadran, status dokumen, error) tidak hanya dibedakan oleh warna. | Must | Final | I |
| NFR-UX-05 | Aplikasi berfungsi pada dua versi stabil terakhir Chrome, Edge, dan Firefox. | Should | Final | D |

### 5.5 Keandalan (`REL`)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| NFR-REL-01 | Kegagalan jaringan, database, penyimpanan, autentikasi, atau Ollama ditampilkan sebagai pesan yang jelas dan tidak membuat aplikasi berhenti berfungsi. | Must | Final | U |
| NFR-REL-02 | Dokumen tidak pernah berstatus siap tanpa seluruh potongan dan vektornya tersimpan. Pada uji dengan proses diinterupsi di tengah jalan, 0 dokumen berstatus siap dengan data tidak lengkap. | Must | Final | U |
| NFR-REL-03 | Dokumen tidak tertahan pada status "sedang diproses" lebih dari 15 menit; setelah itu berubah menjadi gagal. | Should | Final *(job SQL diterapkan; uji tunggu pasif dicatat di RTM)* | U |

### 5.6 Privasi dan Data (`PRV`)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status | Verifikasi |
|---|---|---|---|---|
| NFR-PRV-01 | PDF dan isi dokumen diperlakukan sebagai data pengguna dan tidak dikirim ke layanan AI pihak ketiga. Pemeriksaan jejak jaringan saat pemrosesan menunjukkan 0 koneksi keluar selain ke Supabase dan Ollama lokal. | Must | Final *(mode default lokal `v1.0.0`; lihat catatan cloud opt-in pada `BAT-05`)* | I, A |
| NFR-PRV-02 | Instruksi di dalam dokumen tidak mengganti instruksi sistem AI atau membuka data di luar dokumen yang diizinkan (lihat uji NFR-SEC-11). | Must | Final | U |
| NFR-PRV-03 | Data pribadi yang disimpan dibatasi pada email akun dan konten yang dibuat pengguna sendiri. | Should | Final | I |
| NFR-PRV-04 | Penghapusan dokumen atau akun menghapus data turunannya sesuai keputusan retensi. | Should | Final *(hapus dokumen cascade `0` yatim; hapus akun mandiri UI di RTM)* | U |

---

## 6. Use Case

### 6.1 Diagram

Satu-satunya aktor adalah Mahasiswa. Layanan eksternal bukan aktor (lihat 2.2).

```mermaid
flowchart LR
    student((Mahasiswa))
    admin((Administrator))

    subgraph pahamin[Sistem PahaMIn]
        UC01([UC-01 Daftar akun])
        UC02([UC-02 Masuk])
        UC03([UC-03 Keluar])
        UC04([UC-04 Buat dan lihat tugas])
        UC05([UC-05 Pindahkan dan selesaikan tugas])
        UC06([UC-06 Ubah dan hapus tugas])
        UC07([UC-07 Unggah dan proses PDF])
        UC08([UC-08 Lihat dan hapus dokumen])
        UC09([UC-09 Baca ringkasan])
        UC10([UC-10 Tanya jawab dokumen])
        UC11([UC-11 Lihat riwayat chat])
        UC12([UC-12 Lihat profil dan statistik])
        UC13([UC-13 Atur preferensi])
        UC14([UC-14 Bantuan dan feedback])
        UC15([UC-15 Kelola panel admin])
    end

    student --> UC01
    student --> UC02
    student --> UC03
    student --> UC04
    student --> UC05
    student --> UC06
    student --> UC07
    student --> UC08
    student --> UC09
    student --> UC10
    student --> UC11
    student --> UC12
    student --> UC13
    student --> UC14
    admin --> UC15
```

### 6.2 Skenario Ringkas

| UC | Prasyarat | Alur utama | Alternatif / pengecualian | Kebutuhan terkait |
|---|---|---|---|---|
| UC-01 Daftar akun | Belum memiliki akun | Pengguna mengisi email dan kata sandi → sistem membuat akun → pengguna diarahkan ke halaman utama | Email sudah terdaftar atau kata sandi tidak memenuhi syarat → pesan | FR-AUTH-01, 06, NFR-SEC-04 |
| UC-02 Masuk | Memiliki akun | Pengguna mengisi kredensial → sesi dibuat → diarahkan ke halaman utama | Kredensial salah → pesan netral; layanan gagal → pesan error | FR-AUTH-02, 03, 05, 07 |
| UC-03 Keluar | Sesi aktif | Pengguna memilih keluar → sesi berakhir → diarahkan ke masuk | – | FR-AUTH-04 |
| UC-04 Buat dan lihat tugas | Sesi aktif | Pengguna membuka Matriks Tugas → sistem menampilkan tugas per kuadran → pengguna mengisi judul, urgensi, kepentingan → tugas muncul di kuadran sesuai BR-01 | Judul tidak valid → pesan; gagal simpan → pulihkan dan beri pesan | FR-TASK-01 s.d. 04, 09 |
| UC-05 Pindahkan dan selesaikan tugas | Ada tugas | Pengguna memindahkan kartu (drag atau kontrol alternatif) atau menandai selesai → tampilan langsung berubah → perubahan tersimpan | Gagal simpan → tampilan kembali + pesan | FR-TASK-05 s.d. 09 |
| UC-06 Ubah dan hapus tugas | Ada tugas | Pengguna mengubah atau menghapus tugas (dengan konfirmasi) | Gagal simpan → pesan | FR-TASK-10, 11, 12 |
| UC-07 Unggah dan proses PDF | Sesi aktif | Pengguna memilih PDF → sistem memvalidasi → file disimpan → teks diekstrak, dipotong, divektorkan → status siap | Bukan PDF, > 5 MB, rusak, terenkripsi, kosong, tanpa teks, batas dokumen, atau Ollama/Supabase gagal → status gagal dan pesan jelas | FR-DOC-01 s.d. 08, 12, NFR-SEC-07 |
| UC-08 Lihat dan hapus dokumen | Sesi aktif | Pengguna melihat daftar dokumen → dapat menghapus dokumen setelah konfirmasi | Hapus gagal → pesan | FR-DOC-09, 10, 11 |
| UC-09 Baca ringkasan | Dokumen siap, milik pengguna | Pengguna membuka/meminta ringkasan → sistem menampilkan ringkasan | Dokumen belum siap atau layanan AI gagal → pesan | FR-SUM-01 s.d. 05 |
| UC-10 Tanya jawab dokumen | Dokumen siap | Pengguna mengirim pertanyaan → sistem mencari potongan relevan → menjawab berdasarkan konteks → jawaban dan pertanyaan tersimpan | Pertanyaan tidak valid → ditolak; konteks tidak cukup → pernyataan keterbatasan; layanan gagal → pesan dan opsi coba lagi | FR-CHAT-01 s.d. 05, 07 |
| UC-11 Lihat riwayat chat | Dokumen memiliki percakapan | Pengguna membuka dokumen → sistem menampilkan riwayat berurutan | Belum ada percakapan → keadaan kosong | FR-CHAT-06 |
| UC-12 Lihat profil dan statistik | Sesi aktif | Pengguna membuka profil → sistem menampilkan email dan statistik | Data belum ada → keadaan kosong | FR-PROF-01, 02, 03 |
| UC-13 Atur preferensi | Sesi aktif | Pengguna mengubah tema, ukuran teks, bahasa, atau notifikasi → tersimpan | Gagal simpan → pesan | FR-SET-01 s.d. 05 |
| UC-14 Bantuan dan feedback | Sesi aktif | Pengguna membaca bantuan atau mengirim feedback/laporan bug | Gagal kirim → pesan | FR-SET-06, 07 |
| UC-15 Kelola panel admin | Akun admin (`admin_pahamin`) atau mode demo pengembangan | Administrator login ke `/admin` → melihat ringkasan & batas LLM (`GET /llm/limits`), mengelola pengguna (`admin-pengguna`), atau memperbarui status umpan balik (`baru`/`diproses`/`selesai`) | Kredensial non-admin / sesi tidak sah → akses ditolak; mode demo terisolasi lokal | FR-ADM-01 s.d. 04, NFR-SEC-02, 09 |

Setiap use case memakai FR-UI-01 dan FR-UI-02 untuk keadaan loading/kosong/error.

---

## 7. Model Domain

Model konseptual, bebas dari keputusan penyimpanan. Skema tabel, tipe data, dan indeks ada di DPPL.

```mermaid
classDiagram
    class Pengguna {
        email
    }
    class Tugas {
        judul
        mendesak
        penting
        tenggat
        selesai
        posisi
        kuadran() Kuadran
    }
    class Dokumen {
        namaFile
        ukuran
        jumlahHalaman
        status
    }
    class PotonganDokumen {
        urutan
        halaman
        isi
        representasiVektor
    }
    class PesanChat {
        peran
        isi
        waktu
    }
    class Ringkasan {
        isi
        poinKunci
    }
    class UmpanBalik {
        jenis
        isi
        status
    }
    class AdminPahaMIn {
        email
    }

    Pengguna "1" --> "0..*" Tugas : memiliki
    Pengguna "1" --> "0..*" Dokumen : mengunggah
    Pengguna "1" --> "0..*" UmpanBalik : mengirim
    Dokumen "1" *-- "0..*" PotonganDokumen : dipecah menjadi
    Dokumen "1" --> "0..*" PesanChat : memiliki percakapan
    Dokumen "1" --> "0..1" Ringkasan : memiliki
    AdminPahaMIn "1" --> "0..*" UmpanBalik : menindaklanjuti
```

Catatan:

- `Tugas.kuadran()` diturunkan dari `mendesak` dan `penting` (BR-01); kuadran bukan data tersendiri.
- `Ringkasan` disimpan permanen dan dapat dibuat ulang sesuai KD-04.
- Status dokumen bernilai: menunggu, diproses, siap, gagal. Status umpan balik bernilai: `baru`, `diproses`, `selesai`. Nilai tepatnya didefinisikan di DPPL.
- `AdminPahaMIn` mewakili akun administrator operasional pada panel `/admin`.
- Tidak ada entitas kuis karena kuis di luar lingkup.

---

## 8. Keputusan

### 8.1 Status

Pada 7 Oktober 2026 tim memutuskan **memakai seluruh rekomendasi bawaan** untuk KD-01 sampai KD-15 dan menetapkan perangkat referensi serta lingkungan demo. Kebutuhan yang bergantung pada keputusan tersebut berstatus Final. Dua keputusan masih membawa tindak lanjut (KD-11 dan KD-12, lihat 8.3).

### 8.2 Log Keputusan

| ID | Keputusan | Hasil yang berlaku | Kebutuhan terkait |
|---|---|---|---|
| KD-01 | Autentikasi | Email dan kata sandi tanpa verifikasi email; verifikasi email dan pemulihan kata sandi berprioritas Could; tanpa login pihak ketiga | FR-AUTH-01, 02, 06, 07 |
| KD-02 | Lingkup pengelolaan tugas | Ubah dan hapus tugas masuk lingkup; tenggat (`FR-TASK-12`) dikeluarkan pada demo awal lalu diaktifkan kembali di Sprint 3 (`202612240001_tugas_tenggat.sql`); unggah dokumen jadwal di Matriks tetap di luar lingkup (`2.5`) dan penambahan manual tetap tersedia | FR-TASK-10, 11, 12 |
| KD-03 | Kuadran dan atribut | Urgensi dan kepentingan diatur manual; pemindahan kuadran mengubah keduanya | FR-TASK-03, 07, BR-01 |
| KD-04 | Ringkasan | Paragraf dan poin kunci; disimpan dan dapat dibuat ulang | FR-SUM-01, 04, 05 |
| KD-05 | Penghapusan dan retensi | Hapus dokumen menghapus file, potongan, chat, dan ringkasannya; tanpa retensi otomatis | FR-DOC-10, 11, NFR-PRV-04 |
| KD-06 | Batas dokumen | 10 dokumen per akun | FR-DOC-12 |
| KD-07 | Sumber jawaban | Nomor halaman ditampilkan | FR-CHAT-07 |
| KD-08 | Statistik profil | Streak = hari berurutan dengan minimal satu pertanyaan chat (Asia/Jakarta); dokumen dihitung bila berstatus siap | FR-PROF-02 |
| KD-09 | Pengaturan | Tema dan ukuran teks diimplementasikan; bahasa dan notifikasi bila waktu cukup | FR-SET-02 s.d. 05 |
| KD-10 | Bantuan | FAQ statis; feedback dan laporan bug tersimpan di sistem | FR-SET-06, 07 |
| KD-11 | Perangkat referensi | Lenovo IdeaPad Gaming 3 15ACH6, Ryzen 5 5600H (ASM-04); target dan metode ukur di NFR-PERF | NFR-PERF-01 s.d. 05 |
| KD-12 | Model AI | Wajib uji kualitas pencarian pada materi berbahasa Indonesia sebelum data diisi; ganti model embedding bila hasil buruk. **Pemilihan model generasi menunggu temuan 8.3.** | BAT-05, FR-DOC-08, FR-CHAT-04 |
| KD-13 | Lingkungan demo | Hanya localhost | NFR-NET-02, 03 |
| KD-14 | Browser | Dua versi stabil terakhir Chrome, Edge, Firefox | NFR-UX-05 |
| KD-15 | Kata sandi dan sesi | Minimal 8 karakter; token akses ≤ 1 jam dengan pembaruan otomatis | NFR-SEC-04, 05 |

### 8.3 Tindak Lanjut

**TL-01. Konfirmasi spesifikasi mesin (KD-11).** Catat dari mesin sebenarnya: GPU, kapasitas VRAM, RAM (8 atau 16 GB), versi Windows, dan mode daya saat demo (dicolok/baterai). Tanpa data ini, hasil NFR-PERF tidak dapat dibandingkan.
- **Status Konfirmasi (20 Desember 2026 — Sprint 3):** Terkonfirmasi pada mesin uji lokal (`Windows-10-10.0.26300-SP0`, `12` logical cores `AMD64 Family 25 Model 80`, `NVIDIA GeForce RTX 3050 Laptop GPU` `4096 MiB` VRAM, `13.86 GiB` RAM usable / 16 GB fisik, `Plugged In AC` `94%`).

**TL-02. Kelayakan model generasi (KD-12).** Pemeriksaan pustaka Ollama menunjukkan `qwen3.6` tersedia dalam ukuran 27B (±17 GB) dan 35B (±24 GB) pada kuantisasi umum. Dengan GPU 4 GB VRAM dan RAM 8 atau 16 GB, model sebesar itu tidak muat di GPU, sebagian besar berjalan di CPU atau memakai memori virtual, dan hampir pasti tidak memenuhi NFR-PERF-01 (median ≤ 10 detik). Karena itu:

1. Model generasi yang dipakai harus berukuran kecil (kelas sekitar 4 miliar parameter agar muat di VRAM 4 GB; kelas sekitar 8 miliar parameter hanya sebagian di GPU dan lebih lambat). Nama dan tag pastinya ditetapkan setelah dicoba di mesin, bukan dari dokumen ini.
2. Pengujian: jalankan 10 pertanyaan pada tiap kandidat, catat waktu, mutu jawaban berbahasa Indonesia, dan kepatuhan pada FR-CHAT-04.
3. Jika tidak ada kandidat yang memenuhi target, tim memilih salah satu: model lebih kecil, atau melonggarkan NFR-PERF-01 secara tertulis di SKPL.

- **Status Konfirmasi (20 Desember 2026 — Sprint 3):** Model generasi ditetapkan **`qwen2.5:3b`** (`1.9 GB`) bersama **`nomic-embed-text:latest`** (`274 MB`) dan dicatat pada [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md). Pada benchmark `QA-S3-04` (20 pertanyaan), tercapai median **`3.519s`** (`<= 10s`) dan P95 **`4.001s`** (`<= 20s`), sehingga `NFR-PERF-01` terpenuhi tanpa pelonggaran target.

### 8.4 Batas Wewenang Desain terhadap SDD (`DPPL`)

Agar dokumen **SRS (SKPL)** tetap terpisah dari **SDD (DPPL)**, rincian arsitektur teknis, pemilihan library/framework, endpoint, serta *Architecture Decision Records (ADR)* tidak diputuskan di dalam dokumen ini melainkan sepenuhnya menjadi tanggung jawab **[DPPL Bagian 1.6 (`DD-01` s.d. `DD-07`)](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md#16-keputusan-desain-dan-architecture-decision-records-adr)**. Tabel berikut hanya mencatat permasalahan kebutuhan yang didelegasikan ke perancangan:

| ID | Persoalan Desain yang Didelegasikan ke SDD (`DPPL`) | Kebutuhan SKPL yang Dilindungi | Acuan Penyelesaian di DPPL |
|---|---|---|---|
| `DD-01` | Penentuan batas kepercayaan antarmuka pemanggilan layanan AI agar kredensial & jalur jaringan tetap aman. | `NFR-NET-02`, `NFR-NET-04`, `NFR-NET-06` | `DPPL 1.6`, `5.8`, `8.3` |
| `DD-02` | Penentuan cara akses layanan AI terhadap data pengguna agar isolasi per pemilik tidak dapat dilewati. | `NFR-SEC-01`, `NFR-SEC-03` | `DPPL 1.6`, `4.6`, `7.5` |
| `DD-03` | Penentuan urutan validasi metadata, kuota, penyimpanan file, dan pemeriksaan isi berkas PDF. | `FR-DOC-02`, `FR-DOC-12`, `NFR-SEC-07` | `DPPL 1.6`, `6.1`, `7.3` |
| `DD-04` | Penentuan respons penolakan akses dokumen milik orang lain agar keberadaan data tidak bocor. | `NFR-SEC-03` | `DPPL 1.6`, `5.7`, `7.1` |
| `DD-05` | Penentuan mekanisme eksekusi pemrosesan PDF beserta pemantauan status oleh klien. | `FR-DOC-06`, `NFR-PERF-04`, `NFR-REL-03` | `DPPL 1.6`, `6.5` |

---

## 9. Traceability

### 9.1 Pemetaan ID Lama (v1.0) ke ID Baru (v1.1)

| ID v1.0 | ID v1.1 | Catatan |
|---|---|---|
| SKPL-F01 | FR-AUTH-01 s.d. 07 | Dipecah: daftar, masuk, pesan netral, keluar, redirect, verifikasi, pemulihan |
| SKPL-F02 | FR-TASK-01 s.d. 04 | Dipecah: buat, validasi judul, kuadran, tampilan |
| SKPL-F03 | FR-TASK-05 s.d. 09 | Dipecah: selesai, pindah, selaraskan atribut, alternatif non-drag, pemulihan gagal simpan |
| SKPL-F04 | FR-TASK-10 s.d. 12 | Ubah, hapus, tenggat; diputuskan pada KD-02 |
| SKPL-F05 | FR-DOC-01 s.d. 03, NFR-SEC-07 | Validasi tipe/ukuran dibuat terukur |
| SKPL-F06 | FR-DOC-04 s.d. 06 | Ekstraksi, kegagalan terkontrol, status |
| SKPL-F07 | FR-DOC-07, 08 | Library dan nama model dipindahkan ke DPPL |
| SKPL-F08 | FR-SUM-01 s.d. 05 | Persistensi diputuskan pada KD-04 |
| SKPL-F09 | FR-CHAT-01 s.d. 03 | Pembatasan input ditambah |
| SKPL-F10 | FR-CHAT-04 s.d. 06 | Ditambah kriteria lulus dan use case riwayat |
| SKPL-F11 | FR-PROF-01 s.d. 03 | Definisi diputuskan pada KD-08 |
| SKPL-F12 | FR-SET-01 s.d. 07 | Prioritas diturunkan untuk item yang belum diputuskan |
| SKPL-F13 | FR-UI-01, 02 | – |
| SKPL-NF01 | NFR-SEC-01, 02, 03 | Dibuat terukur |
| SKPL-NF02 | NFR-SEC-09 | – |
| SKPL-NF03 | NFR-SEC-10 | Zod, react-hook-form, Pydantic dipindahkan ke DPPL |
| SKPL-NF04 | NFR-PERF-01 s.d. 05 | Ditambah lingkungan ukur, persentil, dan target lain |
| SKPL-NF05 | NFR-UX-01, 02, 04 | – |
| SKPL-NF06 | NFR-UX-03, FR-TASK-08 | – |
| SKPL-NF07 | NFR-REL-01, 02, NFR-SEC-14, FR-TASK-09 | – |
| SKPL-NF08 | NFR-PRV-01, 02, NFR-SEC-11 | – |
| (baru) | NFR-NET-01 s.d. 09 | Kebutuhan jaringan belum ada di v1.0 |
| (baru) | NFR-SEC-04 s.d. 08, 12, 13, 15, 16 | Kebutuhan keamanan rinci |

### 9.2 Pemetaan ke Grup PRD

| Grup SKPL v1.1 | Grup PRD |
|---|---|
| `AUTH` | `FR-AUTH` |
| `TASK` | `FR-TASK` |
| `DOC`, `SUM`, `CHAT` | `FR-RAG` |
| `PROF` | `FR-PROFILE` |
| `SET` | `FR-SET` |
| `ADM` | `Panel administrasi operasional (/admin)` |
| `UI`, `PERF`, `SEC`, `NET`, `UX`, `REL`, `PRV` | Keamanan, kinerja, dan kriteria penerimaan pada PRD |

Detail prioritas dan kriteria penerimaan di PRD tetap berlaku; bila berbeda dengan dokumen ini, PRD yang disetujui mengungguli.

### 9.3 Referensi Proyek

- [PRD dan kriteria penerimaan](project-requirements.md)
- [Panduan Persiapan Tim Proyek](../panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.md) *(artefak Manajemen Proyek TIK PC & PMP disimpan terpisah pada cabang `manajemen-proyek-TIK`)*
- [Design brief](../design-reference/design-brief.md)
- [Panduan UI/UX Figma](../panduan/UI_DESIGN_REFERENCE.md)
- [Ekspor layar Figma](../design-reference/figma-exports/)
- [Aturan coding dan arsitektur](../panduan/.cursorrules)
