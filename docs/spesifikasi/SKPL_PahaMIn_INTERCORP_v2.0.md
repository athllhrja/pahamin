# Spesifikasi Kebutuhan Perangkat Lunak PahaMIn

| Informasi | Nilai |
|---|---|
| Nama sistem | PahaMIn (*Partner Belajar Mahasiswa Indonesia*) |
| Tim | INTERCORP |
| Jenis dokumen | SKPL / Software Requirements Specification (IEEE 830 / ISO 29148) |
| Versi | 2.0 |
| Status | Baseline Blueprint v2.0 (`P0 + P1 + P2` — Menggantikan `v1.4` untuk Pengembangan Berikutnya) |
| Tanggal | 26 Desember 2026 |
| Acuan kebutuhan utama | [PRD PahaMIn v2.1](project-requirements.md) |
| Acuan baseline sebelumnya | [SKPL v1.4 (`v1.2.0`)](SKPL_PahaMIn_INTERCORP_v1.4.md) |

### Riwayat Revisi

| Versi | Tanggal | Penulis / PIC | Perubahan |
|---|---|---|---|
| 1.0 – 1.3 | 1–7 Okt 2026 | Tim INTERCORP | Penyusunan awal, pemecahan atomik FR/NFR, penetapan `KD-01`–`KD-15`, dan pendelegasian `DD-01`–`DD-05` ke DPPL |
| 1.4 | 20–26 Des 2026 | Tim INTERCORP | Baseline Sprint 3 (`v1.0.0`), cloud opsional (`v1.1.0`), integrasi `/admin` (`v1.2.0`), `59 FR`, `42 NFR`, `15 UC`, `4 BR`, konfirmasi `TL-01`/`TL-02` |
| **2.0** | **26 Des 2026** | **Tim INTERCORP (Business & Requirements Analysis)** | **Pembaruan menyeluruh Business Scope & Business Rules:** (1) memperdalam aturan bisnis menjadi **21 `BR-*`** (`BR-01`–`BR-21`), lengkap dengan **6 *Decision Table*** (`DT-01`–`DT-06`) dan **4 *State Transition Table*** (`STT-01`–`STT-04`); (2) mengharmonisasi fitur rilis `v1.2.0` yang belum bernomor (`FR-TASK-13`, `14`, `FR-CHAT-08`, `FR-PROF-04`); (3) menambahkan cakupan akademik, siklus tugas, arsip/versi dokumen, produktivitas, ekstraksi AI, notifikasi aktif, dan kedaulatan privasi (**+28 `FR-*` → 87 FR**, **+12 `NFR-*` → 54 NFR**, **+7 `UC-*` → 22 UC**); (4) membersihkan istilah teknis implementasi dari SRS (termasuk *refrase* `FR-ADM-01..04`); (5) menyelaraskan `FR-PROF-02`, kebijakan sandi `BR-19`, batas chat konsisten, profil jaringan Lokal vs Cloud (`NFR-PRV-06`), serta *Optimistic Locking* (`BR-21`); dan (6) membangun traceability penuh `Business Goal → BR → FR/NFR`. |

PRD `v2.1` dan dokumen SKPL `v2.0` ini merupakan sumber kebenaran kebutuhan fungsional, nonfungsional, dan aturan bisnis PahaMIn.

## Daftar Isi

1. [Pendahuluan](#1-pendahuluan)
2. [Deskripsi Umum](#2-deskripsi-umum)
3. [Aturan Bisnis & Pemodelan Keputusan](#3-aturan-bisnis--pemodelan-keputusan)
4. [Kebutuhan Fungsional (`87 FR`)](#4-kebutuhan-fungsional)
5. [Kebutuhan Nonfungsional (`54 NFR`)](#5-kebutuhan-nonfungsional)
6. [Use Case (`22 UC`)](#6-use-case)
7. [Model Domain Konseptual](#7-model-domain)
8. [Keputusan & Delegasi Perancangan](#8-keputusan)
9. [Traceability (`Goal → BR → FR/NFR`)](#9-traceability)

---

## 1. Pendahuluan

### 1.1 Tujuan

SKPL `v2.0` menjadi kontrak acuan resmi bagi analis, perancang sistem, pengembang, dan tim QA mengenai **apa** yang harus disediakan oleh PahaMIn, aturan operasional bisnis yang mengikatnya, batas ruang lingkup, serta kriteria penerimaan yang terukur. **Bagaimana** sistem diimplementasikan (skema tabel, endpoint API, library, maupun kode UI) didefinisikan secara terpisah di **[DPPL v2.0](../perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md)**.

### 1.2 Lingkup

PahaMIn adalah aplikasi web untuk membantu mahasiswa mengelola prioritas tugas akademik melalui **Matriks Eisenhower**, mengorganisasi **periode semester, mata kuliah, dan agenda akademik**, memantau **produktivitas dan pengingat belajar**, serta memahami materi PDF dan mengekstrak draf tugas/jadwal melalui **Ruang Paham** berbasis *Retrieval-Augmented Generation* (RAG).

UI/UX inti mengacu pada desain Figma yang telah disetujui; antarmuka fitur baru `v2.0` wajib menjaga keselarasan dengan sistem desain tersebut sesuai `docs/panduan/UI_DESIGN_REFERENCE.md`.

### 1.3 Istilah

| Istilah | Arti |
|---|---|
| SKPL / SRS | Spesifikasi Kebutuhan Perangkat Lunak |
| Matriks Eisenhower | Pengelompokan tugas ke empat kuadran menurut urgensi dan kepentingan (`Lakukan/Do`, `Jadwalkan/Decide`, `Delegasikan/Delegate`, `Abaikan/Delete`) |
| RAG | *Retrieval-Augmented Generation*: pembangkitan jawaban berdasarkan konteks relevan yang diambil dari dokumen pengguna |
| Potongan (*Chunk*) | Bagian teks dokumen berindeks vektor yang menjadi unit dasar pencarian semantik |
| *Human-in-the-Loop* (HITL) | Prinsip bahwa keluaran AI yang mengubah komitmen tugas/jadwal wajib berstatus draf hingga disetujui pengguna |
| *Optimistic Locking* | Mekanisme pengendalian konkurensi yang menolak penyimpanan kedua bila data di server telah berubah lebih baru sejak terakhir dibaca |
| RLS | *Row Level Security*: pembatasan akses data per baris berdasarkan identitas pemilik |
| Perangkat referensi | Mesin uji acuan untuk pengukuran kinerja lokal (`ASM-04` / `TL-01`) |

### 1.4 Konvensi Penulisan Kebutuhan

- **ID:** `FR-<GRUP>-<NN>` untuk fungsional dan `NFR-<GRUP>-<NN>` untuk nonfungsional. Grup: `AUTH`, `TASK`, `ACAD`, `DOC`, `SUM`, `CHAT`, `AI`, `PROF`, `PROD`, `SET`, `UI`, `PRIV`, `ADM`; NFR: `PERF`, `SEC`, `NET`, `UX`, `REL`, `PRV`. Seluruh ID lama `v1.4` dipertahankan utuh tanpa penomoran ulang.
- **Atomik:** Setiap ID menyatakan satu perilaku utama yang dapat diuji beserta kondisi dan hasil yang diharapkan.
- **Prioritas MoSCoW & Fase (`P0`–`P3`):**
  - **Prioritas:** `Must Have`, `Should Have`, `Could Have`, atau `Won't Have`.
  - **Fase & Status Implementasi:**
    - `Final (Terimplementasi v1.2.0)` — kebutuhan dasar yang telah tersedia pada rilis `v1.2.0` (dengan catatan penyesuaian bila ada selisih audit).
    - `Target v2.0 (P0)` — perbaikan kritis, harmonisasi fitur tersirat, konsistensi aturan, keamanan, dan privasi wajib sebelum rilis `v2.0`.
    - `Target v2.0 (P1)` — ekspansi fitur akademik, siklus tugas, arsip dokumen, ekstraksi AI, pengingat aktif, dan produktivitas inti.
    - `Planned (P2)` — peningkatan lanjutan pada baseline `v2.0` (kalender terpadu lanjutan, prasyarat asiklik, pengulangan ringan, versi PDF, rekomendasi jadwal AI, ekspor data, dan lokalisasi bahasa).
- **Verifikasi:** **U** = Uji (Unit/Integrasi/Sistem), **I** = Inspeksi (Konfigurasi/Kode/Dokumen), **D** = Demonstrasi, **A** = Analisis/Pengukuran.

---

## 2. Deskripsi Umum

### 2.1 Pemangku Kepentingan dan Aktor

| Pihak | Peran |
|---|---|
| **Mahasiswa** | Aktor pengguna utama: mengelola akun, tugas Matriks, periode semester, mata kuliah, kalender akademik, dokumen PDF, ringkasan, percakapan RAG, ekstraksi/rekomendasi AI, profil produktivitas, preferensi/notifikasi, laporan umpan balik, serta penghapusan akun mandiri. |
| **Administrator Operasional** | Aktor pengelola internal pada antarmuka terpisah: memantau metrik agregat sistem, memantau konfigurasi batas layanan AI aktif, mengelola daftar akun pengguna secara terkontrol, dan menindaklanjuti status laporan/umpan balik tanpa akses ke konten belajar pribadi mahasiswa. |
| **Administrator Teknis** | Pemangku kepentingan infrastruktur (non-aktor aplikasi harian): mengelola deployment, migrasi database, secret server, dan pemilihan mode penyedia AI (Lokal vs Cloud). |

### 2.2 Sistem Eksternal & Antarmuka Eksternal

Layanan eksternal merupakan komponen ketergantungan sistem, bukan aktor pengguna:

| Layanan | Kebutuhan terhadap layanan |
|---|---|
| Layanan Autentikasi Terkelola | Identitas pengguna, pengelolaan sesi terautentikasi, pemulihan akun, dan login sosial opsional. |
| Basis Data Relasional & Pencarian Vektor | Penyimpanan data domain pribadi dan akademik yang terisolasi per pemilik beserta pencarian kemiripan vektor semantik (`768` dimensi). |
| Penyimpanan Objek Privat | Penyimpanan berkas PDF milik pengguna dengan akses privat terisolasi per pemilik. |
| Layanan Fungsi Terisolasi Server | Operasi administrasi akun yang membutuhkan hak istimewa terisolasi (termasuk pembuatan/penghapusan akun dan pembersihan berkas otomatis saat hapus akun mandiri). |
| Penyedia AI Lokal *(Default Profil Lokal)* | Pembuatan embedding, ringkasan, jawaban RAG, dan ekstraksi teks secara lokal tanpa keluar dari lingkungan host. |
| Penyedia AI Cloud *(Opsional Profil Cloud 24/7)* | Alternatif penyedia embedding dan generasi LLM melalui koneksi HTTPS terenkripsi bila deployment berjalan 24/7 tanpa perangkat keras GPU lokal. |

#### Spesifikasi Antarmuka Eksternal (Ringkasan IEEE 830)
1. **Antarmuka Pengguna:** Aplikasi web responsif (tata letak Matriks 2×2 pada layar ≥ 768 px dan vertikal 1 kolom pada layar < 768 px / 360 px) mengacu pada desain Figma, ditambah antarmuka operasional terpisah bagi Administrator. Wajib mendukung navigasi keyboard penuh, indikator fokus terlihat, kontras WCAG 2.1 AA (`>= 4,5:1`), serta indikator non-warna.
2. **Antarmuka Perangkat Keras:** Mode lokal mengacu pada spesifikasi mesin referensi `ASM-04` (`TL-01`); mode cloud tidak mensyaratkan GPU lokal pada sisi klien maupun server web.
3. **Antarmuka Perangkat Lunak:** Aplikasi antarmuka berkomunikasi langsung dengan layanan autentikasi, basis data, dan penyimpanan objek terisolasi untuk CRUD data akademik/tugas/profil; seluruh pemrosesan PDF, pencarian vektor terorkestrasi, dan pemanggilan LLM wajib melalui layanan backend AI terpisah (`DD-01`–`DD-07`).
4. **Antarmuka Komunikasi:** Seluruh komunikasi ke layanan cloud eksternal wajib menggunakan HTTPS (`TLS >= 1.2`). Pada Profil Lokal, komunikasi antarkomponen di perangkat yang sama berjalan melalui antarmuka *loopback*.

### 2.3 Batasan

| ID | Batasan |
|---|---|
| BAT-01 | Berkas yang diterima hanya PDF valid berdasarkan pemeriksaan isi di server, ukuran maksimal 5 MB per berkas. |
| BAT-02 | Sistem mengekstrak maksimal 20 halaman pertama dari setiap berkas PDF. |
| BAT-03 | Pemotongan teks menargetkan ±500 token per potongan dengan overlap ±50 token di dalam batas halaman agar nomor halaman akurat. |
| BAT-04 | Pencarian konteks RAG mengambil maksimal 5 potongan dari satu dokumen aktif yang dipilih. |
| BAT-05 | **Profil Privasi Penyedia AI:** Pada Profil Lokal, seluruh pemrosesan AI berjalan lokal tanpa mengirim data ke LLM pihak ketiga (`NFR-PRV-01`). Pada Profil Cloud opsional, potongan teks dan pertanyaan dikirim terenkripsi ke penyedia AI cloud setelah transparansi dan persetujuan pengguna (`BR-20`, `NFR-PRV-06`). |
| BAT-06 | Pembatasan akses seluruh data aplikasi dan berkas PDF wajib ditegakkan di lapisan penyimpanan/basis data berbasis kepemilikan pengguna (`BR-02`), terpisah dari batas akses Administrator (`BR-10`). |
| BAT-07 | Sistem tidak mendukung mode offline penuh. |
| BAT-08 | Batas panjang pertanyaan chat maupun uraian input tugas natural adalah maksimal **1000 karakter** non-spasi secara konsisten antara antarmuka pengguna dan server (`BR-17`). |
| BAT-09 | Batas kuota dokumen **aktif** adalah maksimal **10 dokumen** per akun; dokumen berstatus arsip keluar dari kuota aktif dengan batas kapasitas total arsip per akun sebesar **30 dokumen**. |

### 2.4 Asumsi dan Ketergantungan

| ID | Asumsi |
|---|---|
| ASM-01 | Pada Profil Lokal, layanan AI lokal beserta model embedding dan generasi yang ditetapkan (`TL-02`) tersedia dan aktif. |
| ASM-02 | Perangkat pengguna memiliki konektivitas internet ke layanan data cloud (dan layanan AI cloud apabila deployment menggunakan Profil Cloud). |
| ASM-03 | Ekspor desain Figma yang disetujui menjadi acuan visual dasar; layar fitur baru `v2.0` dirancang mengikuti token dan pola shell Figma sebelum implementasi. |
| ASM-04 | Perangkat referensi lokal (`TL-01`): Lenovo IdeaPad Gaming 3 15ACH6 (CPU AMD Ryzen 5 5600H, GPU NVIDIA GeForce RTX 3050 4 GB VRAM, RAM 16 GB, AC Power). |
| ASM-05 | Zona waktu default perhitungan tanggal tenggat, periode akademik, pengingat, dan *streak* belajar adalah `Asia/Jakarta` (WIB) kecuali pengguna mengonfigurasi zona waktu lain pada rilis mendatang. |

### 2.5 Di Luar Lingkup (*Out of Scope*)

Hal-hal berikut tetap berada **di luar lingkup** spesifikasi `SKPL v2.0`:
- **Generator kuis dan penilaian otomatis:** Pembuatan soal latihan otomatis, bank soal, atau penilaian ujian oleh AI dilarang masuk fitur produk (termasuk penghapusan sisa prompt kuis dari antarmuka maupun logika retrieval).
- **Fitur *voice chat input* penuh & *text-to-speech*:** Input suara eksperimental browser belum cukup andal lintas perangkat dan dukungan STT/TTS server tidak menjadi cakupan rilis ini; seluruh alur utama wajib berfungsi penuh melalui teks.
- **SIAKAD & Kolaborasi Tim:** Pengelolaan KRS resmi, SKS, presensi, IPK/transkrip, portal akademik kampus eksternal, maupun berbagi tugas/dokumen antarpengguna.
- **Manajemen Proyek Kompleks:** *Gantt chart*, *critical path*, atau rantai dependensi bertingkat banyak (dibatasi maksimal 1 prasyarat tunggal asiklik pada `FR-TASK-19`).
- **Mode offline penuh & infrastruktur terdistribusi enterprise** (klaster multi-region, broker pesan eksternal).

---

## 3. Aturan Bisnis & Pemodelan Keputusan

### 3.1 Katalog Aturan Bisnis (`BR-01` s.d. `BR-21`)

| ID | Business Rule | Condition | Expected Behavior | Exception | Related FR | Verification |
|---|---|---|---|---|---|---|
| **BR-01** | Penentuan & Penyelarasan Kuadran Eisenhower | Tugas dibuat, dipindahkan antar-kuadran, atau diubah atribut `(mendesak, penting)` | Menempatkan tugas ke kuadran `Do` (Mendesak+Penting), `Decide` (Tidak Mendesak+Penting), `Delegate` (Mendesak+Tidak Penting), atau `Delete` (Tidak Mendesak+Tidak Penting); pemindahan kuadran menyelaraskan kedua atribut secara atomik; urutan prioritas internal memprioritaskan `Do > Decide > tenggat terdekat > urutan posisi` | Tidak ada (kuadran selalu diturunkan, bukan data terpisah) | `FR-TASK-01`, `03`, `06`, `07`, `10`, `13`, `FR-AI-02` | `U`, `I` |
| **BR-02** | Kepemilikan Tunggal & Isolasi Data Pengguna | Setiap operasi baca/tulis atas profil, tugas, dokumen, potongan, chat, semester, mata kuliah, agenda, notifikasi, & riwayat | Hanya pemilik terautentikasi yang dapat mengakses atau mengubah datanya sendiri; permintaan memakai ID milik pengguna lain mengembalikan penolakan identik dengan "tidak ditemukan" | Laporan umpan balik yang dikirim pengguna dapat dibaca oleh Administrator untuk ditindaklanjuti | `FR-AUTH-05`, `FR-TASK-*`, `FR-DOC-*`, `FR-ACAD-*`, `FR-PROF-*`, `FR-PROD-*`, `FR-PRIV-*` | `U`, `I` |
| **BR-03** | Prasyarat Status Dokumen Siap untuk AI | Pengguna meminta ringkasan baru, tanya jawab RAG, atau ekstraksi tugas/jadwal dari dokumen | Pemrosesan AI hanya diizinkan pada dokumen berstatus `Siap` (seluruh potongan dan vektor tersimpan utuh); dokumen berstatus lain ditolak | Membaca ringkasan yang sudah tersimpan tetap diizinkan pada dokumen berstatus `Diarsipkan` | `FR-DOC-06`, `FR-SUM-01`, `03`, `FR-CHAT-01`, `FR-AI-01` | `U` |
| **BR-04** | Grounding Konteks & Anti-Halusinasi AI | Pembuatan ringkasan atau jawaban pertanyaan pada dokumen berstatus `Siap` | Ringkasan dan jawaban hanya bersumber dari isi dokumen aktif yang dipilih; bila konteks di bawah ambang atau tidak memuat bukti, sistem menyatakan informasi tidak ditemukan dan tidak mengarang | Tidak ada (pertanyaan pengetahuan umum di luar dokumen dilarang dijawab sebagai isi dokumen) | `FR-SUM-02`, `FR-CHAT-03`, `04`, `07`, `08`, `09` | `U` |
| **BR-05** | Validitas Tanggal Akademik & Tenggat Tugas | Penetapan atau pengubahan tenggat tugas, rentang periode semester, atau waktu agenda akademik | Semua tanggal harus berformat kalender valid (`Asia/Jakarta`); `tanggal_selesai > tanggal_mulai` pada semester; `waktu_selesai >= waktu_mulai` pada agenda; `waktu_selesai_tugas >= waktu_dibuat`; pembuatan tugas baru dengan `tenggat < hari ini` ditolak kecuali dikonfirmasi eksplisit sebagai catatan retrospektif | Tugas tanpa tenggat diizinkan; pengubahan judul/kuadran pada tugas lama yang sudah memiliki tenggat lampau tetap sah tanpa memaksa perubahan tanggal | `FR-TASK-12`, `13`, `16`, `17`, `20`, `FR-ACAD-01`, `03`, `FR-AI-01` | `U` |
| **BR-06** | Siklus Hidup & Transisi Status Tugas | Perubahan progres status tugas (`Belum Mulai`, `Sedang Dikerjakan`, `Selesai`, `Diarsipkan`) | Hanya mengizinkan transisi sah (`STT-01`); transisi ke `Selesai` mencatat waktu penyelesaian otomatis; pembukaan kembali ke aktif menghapus waktu penyelesaian; pengarsipan mengeluarkan tugas dari papan aktif tanpa menghilangkan data historis | Mengarsipkan langsung tugas aktif (`Belum Mulai`/`Sedang Dikerjakan`) memerlukan konfirmasi eksplisit pengguna | `FR-TASK-05`, `06`, `09`, `15`, `20`, `FR-PROD-01` | `U`, `D` |
| **BR-07** | Identifikasi & Penanganan Tugas Terlambat | Tugas aktif (`Belum Mulai` atau `Sedang Dikerjakan`) dengan `tenggat < tanggal hari ini (Asia/Jakarta)` | Tugas ditandai `Terlambat` menggunakan ikon + teks non-warna dan menyediakan opsi *reschedule*; tugas `Decide` yang terlambat dapat menampilkan saran eskalasi ke `Do` menunggu konfirmasi pengguna | Tugas berstatus `Selesai`/`Diarsipkan` serta tugas kuadran `Delete` tidak memicu saran eskalasi ke `Do` | `FR-TASK-16`, `FR-PROD-01` | `U`, `D` |
| **BR-08** | Integritas Prasyarat Antartugas | Penetapan tugas prasyarat, penyelesaian tugas yang terblokir, atau penghapusan tugas prasyarat | Maksimal `1` tugas prasyarat milik pemilik sama; menolak ketergantungan diri sendiri dan rantai melingkar (*cycle*); memperingatkan pengguna jika hendak menyelesaikan tugas saat prasyarat belum selesai; menghapus prasyarat melepaskan tautan pada tugas anak tanpa menghapus tugas anak | Pengguna tetap dapat menandai selesai tugas terblokir setelah mengonfirmasi dialog *override* eksplisit | `FR-TASK-19`, `FR-AI-02` | `U` |
| **BR-09** | Integritas Relasi & Siklus Hidup Tugas–Dokumen | Penautan/penghapusan/pembaruan versi dokumen atau penghapusan mata kuliah yang tertaut ke tugas/chat | Menghapus dokumen atau mata kuliah hanya melepaskan relasi pada tugas terkait dan tidak menghapus kartu tugas; memperbarui versi PDF mengganti vektor/ringkasan dengan versi baru dan menandai pesan chat lama sebagai riwayat versi sebelumnya | Penghapusan akun menyeluruh (`BR-11`) menghapus seluruh data milik pengguna | `FR-TASK-18`, `FR-DOC-10`, `13`, `15`, `FR-ACAD-02` | `U` |
| **BR-10** | Pemisahan Kewenangan & Privasi Akses Admin | Permintaan baca/kelola oleh Administrator Operasional | Admin hanya dapat melihat statistik agregat, daftar akun dasar, konfigurasi batas model AI, & laporan umpan balik; dilarang membaca isi PDF, potongan teks, riwayat percakapan, atau daftar tugas pribadi mahasiswa | Teks yang secara sukarela ditulis mahasiswa dalam laporan umpan balik dapat dibaca admin untuk penanganan | `FR-ADM-01..04` | `I`, `U` |
| **BR-11** | Penghapusan Berantai, Pengarsipan & Pemulihan | Penghapusan dokumen, pengarsipan dokumen, penghapusan akun oleh admin, atau penghapusan akun mandiri | Hapus dokumen menghapus berkas fisik sebelum menghapus metadata berantai; arsip dokumen membebaskan kuota aktif tanpa kehilangan ringkasan; hapus akun mandiri membersihkan otomatis seluruh PDF di penyimpanan lalu menghapus akun & seluruh data turunan | Admin ditolak menghapus sesama admin atau akun yang masih memiliki berkas PDF aktif | `FR-DOC-10`, `14`, `FR-ADM-03`, `FR-PRIV-02` | `U` |
| **BR-12** | Pemicuan & Pengendalian Pengingat | Evaluasi pengingat harian / pembukaan sesi saat preferensi `taskReminder` atau `streakNotification` aktif | Menghasilkan maks `1` pengingat per `(pengguna, target, jenis, tanggal lokal)` untuk tugas mendekati tenggat/terlambat dan streak aktif yang belum terisi hari ini; tugas `Selesai`/`Diarsipkan` tidak memicu pengingat | Mematikan preferensi pengingat menghentikan pemicuan baru seketika tanpa menghapus riwayat lama | `FR-SET-05`, `08`, `FR-TASK-16` | `U` |
| **BR-13** | Idempotensi, Konkurensi & Dokumen Gagal | Permintaan proses/ulang dokumen PDF atau proses macet melebihi batas waktu | Menolak proses ganda bersamaan pada dokumen `Sedang Diproses`/`Siap`; gagal validasi berkas menghapus file fisik dan mengarahkan unggah ulang PDF valid; gagal layanan AI mempertahankan file agar dapat diulang langsung; proses macet `> 10` menit (maks 15 menit) diubah menjadi `Gagal (Timeout)` | Mengunggah berkas PDF pengganti valid pada dokumen gagal permanen mengembalikannya ke antrean `Menunggu` | `FR-DOC-05`, `06`, `11`, `16`, `17` | `U` |
| **BR-14** | Degradasi Terkendali & Pemulihan Gagal AI | Layanan AI tidak tersedia, timeout, kelebihan kuota, atau gagal menghasilkan format terstruktur | Fitur non-AI (Auth, Matriks, Kalender, Profil) & baca riwayat/ringkasan tersimpan tetap aktif 100%; JSON ringkasan gagal diulang maks `1x` tanpa menimpa cache lama; parsing tugas fallback lokal wajib melabeli `"Mode lokal"`; error aman tanpa detail internal | Pembacaan cache ringkasan & riwayat chat lama tetap berhasil saat layanan AI mati | `FR-TASK-13`, `FR-UI-01`, `02` | `U` |
| **BR-15** | Verifikasi Keluaran AI & *Human-in-the-Loop* | Penyajian sitasi RAG, ringkasan, ekstraksi PDF, pemilahan tugas natural, & rekomendasi prioritas | Sitasi halaman wajib berasal deterministik dari potongan terambil; jalur/prompt kuis terlarang dinonaktifkan; seluruh hasil ekstraksi/pemilahan/rekomendasi berstatus **Draf** hingga disetujui pengguna; semua konteks diisolasi terhadap injeksi prompt & XSS | Riwayat tanya jawab & ringkasan dokumen tetap tersimpan otomatis per dokumen | `FR-CHAT-04`, `07`, `08`, `09`, `FR-TASK-13`, `FR-AI-01`, `02` | `U`, `I` |
| **BR-16** | Konsistensi Provider & Ruang Vektor Dokumen | Pencarian kemiripan vektor dijalankan pada dokumen terindeks | Sistem mencocokkan identitas `(provider_embedding, model_embedding)` dokumen terhadap konfigurasi aktif; ketidakcocokan menolak query RAG secara aman dengan arahan *indeks ulang* alih-alih mencampur ruang vektor berbeda | Membaca ringkasan tersimpan dan riwayat percakapan lama tetap diizinkan | `FR-DOC-08`, `17` | `U` |
| **BR-17** | Penegakan Kuota, Kapasitas & Laju Pemrosesan | Unggah PDF, kirim pertanyaan, regenerasi ringkasan, & ekstraksi AI | Menegakkan batas `<= 5 MB`, `<= 20` halaman, `<= 10` dokumen aktif (`<= 30` arsip), input chat `1..1000` karakter identik di UI dan API, serta pembatasan laju `20` chat/menit dan `5` pemrosesan/generasi AI/menit | Membaca ringkasan tersimpan (`cached`) tidak memakan kuota pembatasan laju generasi AI | `FR-DOC-03`, `04`, `12`, `14`, `FR-CHAT-02`, `FR-SUM-05` | `U` |
| **BR-18** | Keselarasan Data Akademik & Matriks Tugas | Tugas, dokumen, & agenda dihubungkan dengan mata kuliah dan periode semester | Filter semester aktif mengelompokkan tugas, dokumen, & agenda periode berjalan; Kalender menandai hari padat bila tenggat tugas aktif `>= ambang` (default 3) berdekatan (`<= 2` hari) dengan ujian | Tugas/dokumen tanpa mata kuliah tetap dikelola di papan umum | `FR-ACAD-01..04`, `FR-DOC-13`, `FR-PROD-02`, `FR-AI-01`, `02` | `U`, `D` |
| **BR-19** | Kebijakan Kata Sandi & Keamanan Akun | Pendaftaran baru, atur ulang sandi, & pembuatan akun oleh administrator | Kata sandi wajib `8..72` karakter dan memuat minimal `1` huruf besar, `1` huruf kecil, serta `1` angka di seluruh formulir dan API; pesan gagal login netral tanpa membocorkan status email | Akun login pihak ketiga (OAuth) tidak memakai kata sandi lokal aplikasi | `FR-AUTH-01`, `03`, `07`, `FR-ADM-03` | `U` |
| **BR-20** | Transparansi & Persetujuan AI Lokal vs Cloud | Penggunaan fitur pemrosesan/chat AI pada Profil Lokal vs Profil Cloud | Menampilkan indikator mode pemrosesan aktif secara akurat; pada mode cloud, pemrosesan dokumen pertama pengguna ditahan hingga menyetujui pemberitahuan pengiriman teks terenkripsi ke layanan cloud | Pada Profil Lokal, `0` data dokumen dikirim ke layanan AI eksternal | `FR-SET-06`, `FR-PRIV-03` | `I`, `D` |
| **BR-21** | Pengendalian Konkurensi Optimistik Data Tugas (*Optimistic Locking*) | Dua sesi/proses mengubah atau mengurutkan tugas yang sama secara bersamaan | Pembaruan tugas membawa penanda versi/waktu pembaruan terakhir; bila data di server sudah berubah lebih baru, **penyimpanan kedua ditolak** dengan pemulihan tampilan & instruksi muat ulang data terbaru | Penambahan tugas baru dan perubahan pada tugas dengan ID berbeda tetap berjalan independen | `FR-TASK-06`, `09`, `10`, `15` | `U` |

### 3.2 Decision Tables (`DT-01` s.d. `DT-06`)

#### DT-01 — Kuadran Eisenhower & Eskalasi Keterlambatan (`BR-01`, `BR-07`)

| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 | R6 | R7 |
|---|---|---|---|---|---|---|---|
| `mendesak == Ya` | Ya | Ya | Tidak | Tidak | Ya | Tidak | — |
| `penting == Ya` | Ya | Ya | Ya | Ya | Tidak | Tidak | — |
| `status IN (Belum Mulai, Sedang Dikerjakan)` | Ya | Ya | Ya | Ya | Ya | Ya | Tidak (`Selesai`/`Diarsipkan`) |
| `tenggat != kosong AND tenggat < hari_ini` | Tidak | Ya | Tidak | Ya | Ya | Ya | Ya |
| **Aksi:** Kuadran tujuan | `Do` | `Do` | `Decide` | `Decide` | `Delegate` | `Delete` | Sesuai flag (`Do..Delete`) |
| **Aksi:** Tampilkan label non-warna `Terlambat` + opsi *Reschedule* | — | **X** | — | **X** | **X** | **X** | — |
| **Aksi:** Tampilkan saran eskalasi ke `Do` (menunggu konfirmasi) | — | — | — | **X** | — | — | — |

#### DT-02 — Klasifikasi Kegagalan Dokumen & Kelayakan *Retry* (`BR-13`)

| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Status saat ini `Sedang Diproses` / `Siap` | Ya | Tidak | Tidak | Tidak | Tidak |
| Kategori kejadian | Permintaan proses ganda | Gagal Validasi (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`, `>5MB`) | Gagal Sementara (`UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`) | Macet > 10–15 mnt (`TIMEOUT`) | Unggah berkas pengganti valid |
| **Aksi:** Tolak proses ganda (`409`) | **X** | — | — | — | — |
| **Aksi:** Hapus berkas penyimpanan & potongan parsial | — | **X** *(berkas + potongan)* | **X** *(potongan saja)* | **X** *(potongan saja)* | — |
| **Aksi:** Status akhir & tombol UI | Tetap | `Gagal` (Permanen) → **"Unggah ulang PDF valid"** | `Gagal` (Sementara) → **"Coba lagi"** | `Gagal` (`TIMEOUT`) → **"Coba lagi"** | `Menunggu` → proses baru |

#### DT-03 — Jalur Retrieval RAG & Kompatibilitas Provider (`BR-04`, `BR-15`, `BR-16`)

| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 | R6 |
|---|---|---|---|---|---|---|
| Dokumen berstatus `Siap` | Tidak | Ya | Ya | Ya | Ya | Ya |
| Provider & model embedding cocok | — | Tidak | Ya | Ya | Ya | Ya |
| Query merupakan injeksi/permintaan kuis luar cakupan | — | — | Ya | Tidak | Tidak | Tidak |
| Jenis & skor retrieval | — | — | — | Ikhtisar sah (*overview*) | Kemiripan `>= 0,65` | Kemiripan `< 0,65` & *Keyword* cocok / Kosong |
| **Aksi:** Hasil sistem | Tolak `409` | Tolak (`EMBED_MISMATCH`, arahkan *re-index*) | Nonaktifkan *overview*; hanya cek vektor ketat / tolak `insufficient` | Sampling maks 5 potongan | Top-5 potongan `>= 0,65` + LLM | Ambil maks 5 jika cocok; lewati LLM & kembalikan `insufficient_context` jika kosong |

#### DT-04 — Pemicuan Pengingat Aktif (`BR-12`)

| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Preferensi pengingat aktif | Tidak | Ya (`taskReminder`) | Ya (`taskReminder`) | Ya | Ya (`streakNotification`) |
| Target & kondisi | — | Tugas aktif, `0 <= (tenggat - hari_ini) <= ambang` | Tugas aktif, `tenggat < hari_ini` | Tugas `Selesai`/`Diarsipkan` | `streak >= 1` & belum aktif hari ini |
| Sudah ada pengingat hari ini untuk target | — | Tidak / Ya | Tidak | — | Tidak |
| **Aksi:** Hasil | 0 notifikasi | 1 notifikasi *"Mendekati Tenggat"* jika belum ada (0 jika sudah) | 1 notifikasi *"Tugas Terlambat"* | 0 notifikasi baru | 1 notifikasi *"Jaga Streak Hari Ini"* |

#### DT-05 — Hapus Akun Mandiri vs Administrator (`BR-10`, `BR-11`)

| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Aktor pemanggil | Mahasiswa | Mahasiswa | Administrator | Administrator | Administrator |
| Konfirmasi kredensial/persetujuan sah | Ya | Tidak | Ya | Ya | Ya |
| Target adalah akun Admin | — | — | Ya | Tidak | Tidak |
| Target masih punya PDF di penyimpanan | Ya/Tidak | — | — | Ya | Tidak |
| **Aksi:** Hasil | Hapus otomatis PDF + hapus akun & data cascade | Tolak aman | Tolak (`"Akun admin dilindungi"`) | Tolak (`"Hapus PDF dahulu"`) | Hapus akun & data cascade |

#### DT-06 — Validitas Tanggal & Deteksi Kepadatan Jadwal (`BR-05`, `BR-18`)

| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Operasi | Buat/ubah tenggat | Buat tugas baru | Edit tugas lama | Buat/ubah semester | Evaluasi tanggal `T` |
| Kondisi tanggal | Format tidak valid | `tenggat < hari_ini` (konfirmasi: Tidak / Ya) | `tenggat < hari_ini` | `selesai <= mulai` | Ujian pada `[T, T+2]` & `>= 3` tugas aktif di `T` |
| **Aksi:** Hasil | Tolak `422` | Tolak jika tanpa konfirmasi / Simpan jika dikonfirmasi retrospektif | Izinkan edit + tandai `Terlambat` | Tolak `422` | Tampilkan penanda kepadatan beban |

### 3.3 State Transition Tables (`STT-01` s.d. `STT-04`)

#### STT-01 — Task Lifecycle

| Status Awal | Pemicu | Kondisi / Penjaga (*Guard*) | Status Tujuan | Efek Samping |
|---|---|---|---|---|
| `[Baru]` | Tambah tugas / Konfirmasi draf | Judul valid; tanggal valid (`BR-05`) | `Belum Mulai` | Set kuadran (`BR-01`), `posisi` akhir, `waktu_selesai = kosong` |
| `Belum Mulai` ↔ `Sedang Dikerjakan` | Ubah status progres | Pemilik sah; versi data cocok (`BR-21`) | `Sedang Dikerjakan` / `Belum Mulai` | Perbarui timestamp perubahan |
| `Belum Mulai` / `Sedang Dikerjakan` | Tandai selesai | Tanpa prasyarat aktif atau konfirmasi *override* (`BR-08`); versi cocok (`BR-21`) | `Selesai` | Catat `waktu_selesai`; cabut label `Terlambat`; hentikan pengingat; buat 1 instans baru bila berulang |
| `Selesai` | Buka kembali (*reopen*) | Pemilik sah; versi cocok (`BR-21`) | `Belum Mulai` | Hapus `waktu_selesai`; cek ulang status `Terlambat` |
| `Selesai` / (Aktif terkonfirmasi) | Arsipkan | Konfirmasi jika masih aktif | `Diarsipkan` | Sembunyikan dari papan aktif; pertahankan di rekap historis |
| `Diarsipkan` | Pulihkan | Pemilik sah | `Belum Mulai` | Tampilkan kembali di papan aktif; kosongkan `waktu_selesai` |
| *Semua* | Hapus permanen | Konfirmasi pengguna | `[Terhapus]` | Lepas referensi prasyarat tugas anak & tautan dokumen (`BR-08`, `BR-09`) |

#### STT-02 — Document Processing Lifecycle

| Status Awal | Pemicu | Kondisi / Penjaga | Status Tujuan | Efek Samping |
|---|---|---|---|---|
| `[Baru]` | Unggah PDF & simpan metadata | Kuota aktif `< 10`; ukuran `<= 5 MB` | `Menunggu (PENDING)` | Unggah berkas ke penyimpanan privat |
| `Menunggu` | Mulai pemrosesan | Berkas ada; lolos cek biner, enkripsi, halaman, & min 100 char | `Sedang Diproses (PROCESSING)` | Catat jumlah halaman & waktu mulai; kunci konkurensi (`BR-13`) |
| `Menunggu` | Mulai pemrosesan | Gagal validasi berkas (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`) | `Gagal (FAILED)` Permanen | Hapus berkas dari penyimpanan; arahkan unggah ulang berkas valid |
| `Sedang Diproses` | Embedding & simpan potongan sukses | Seluruh potongan & vektor tersimpan utuh | `Siap (READY)` | Catat identitas provider & model embedding (`BR-16`) |
| `Sedang Diproses` | Layanan AI gagal / Timeout `> 10–15 mnt` | Gangguan sistem/upstream | `Gagal (FAILED)` Sementara | Bersihkan potongan parsial; **pertahankan berkas** untuk *Coba lagi* |
| `Gagal` (Sementara) | Klik *Coba lagi* | Berkas masih tersedia | `Sedang Diproses` | Bersihkan sisa potongan dan jalankan ulang proses |
| `Gagal` (Permanen) | Unggah berkas pengganti valid | Berkas lolos validasi awal | `Menunggu` | Ganti objek berkas dan mulai siklus ulang |
| `Siap` | Pembaruan versi PDF | Berkas baru valid | `Menunggu → Sedang Diproses → Siap` | Naikkan versi dokumen; tandai chat lama sebagai riwayat versi sebelumnya |
| `Siap` | Arsipkan / Pulihkan | Pulihkan hanya bila kuota aktif `< 10` | `Diarsipkan` / `Siap` | Keluarkan dari / masukkan ke kuota 10 dokumen aktif |
| *Semua* | Hapus permanen | Konfirmasi pengguna | `[Terhapus]` | Hapus berkas penyimpanan dulu, lalu metadata berantai & lepas tautan tugas |

#### STT-03 — AI Processing Lifecycle

| Sub-Proses | Status Awal | Transisi & Kondisi | Status Tujuan | Efek Samping |
|---|---|---|---|---|
| **Ringkasan** | `IDLE` | Cek cache (`regenerate=false` & ada) → `RETURNED_CACHED`; atau lolos rate limit `5/mnt` → `GENERATING` → validasi JSON (retry maks `1x`) | `CACHED_AND_RETURNED` / `FAILED_SAFE` | Tidak menimpa ringkasan lama jika gagal |
| **Tanya Jawab RAG** | `IDLE` | Cek `Siap` + `embed_provider` cocok + rate limit `20/mnt` → `RETRIEVING` (`Overview` / Vektor `>= 0,65` / Keyword) → `GENERATING` (jika lolos) → verifikasi sitasi | `ANSWERED_WITH_CITATIONS` / `INSUFFICIENT_CONTEXT` / `FAILED_SAFE` | Simpan pesan berurutan + update streak; skip LLM jika konteks kosong |
| **Ekstraksi & Parsing Tugas** | `IDLE` | Input teks atau PDF `Siap` → `EXTRACTING` → skema JSON valid (atau *fallback lokal* berlabel khusus pada parsing teks) → tinjauan HITL → konfirmasi simpan | `DRAFT_READY` → `COMMITTED` / `DISCARDED` | 0 data komitmen masuk ke Matriks/Kalender sebelum konfirmasi user |

#### STT-04 — User Account Lifecycle

| Status Awal | Pemicu | Kondisi / Penjaga | Status Tujuan | Efek Samping |
|---|---|---|---|---|
| `[Belum Terdaftar]` | Daftar email/sandi atau OAuth pertama | Email unik; sandi lolos `BR-19` | `Aktif` *(atau `Menunggu Verifikasi` jika verifikasi email aktif)* | Buat profil pengguna awal |
| `Aktif` | Lupa / atur ulang kata sandi | Token recovery valid; sandi baru lolos `BR-19` | `Pemulihan Sandi` → `Aktif` | Cabut token recovery setelah berhasil |
| `Aktif` | Ditetapkan sebagai pengelola | Terdaftar pada daftar admin resmi | `Aktif + Admin Operasional` | Akses panel `/admin` terpisah tanpa hak akses konten pribadi mahasiswa |
| `Aktif` | Pengajuan hapus akun mandiri / oleh admin | Mahasiswa: konfirmasi valid; Admin: target bukan admin & tanpa berkas | `Penghapusan Diproses` → `[Terhapus Permanen]` | Bersihkan seluruh berkas penyimpanan (otomatis pada jalur mandiri) & cascade semua data |

---

## 4. Kebutuhan Fungsional

Seluruh **59 `FR-*`** dari SKPL `v1.4` dipertahankan ID-nya dan diperkaya dengan **28 `FR-*` baru** sehingga berjumlah **87 `FR-*`**.

### 4.1 Autentikasi (`AUTH` — 7 FR)

| ID | Kebutuhan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| FR-AUTH-01 | Pengguna dapat mendaftar akun dengan email dan kata sandi yang memenuhi kebijakan keamanan akun. | Must | Final (`v1.2.0`) | BR-19 | U |
| FR-AUTH-02 | Pengguna terdaftar dapat masuk dengan email dan kata sandi yang benar (atau melalui penyedia OAuth PKCE bila diaktifkan). | Must | Final (`v1.2.0`) | BR-02 | U |
| FR-AUTH-03 | Kredensial salah ditolak dengan pesan netral yang tidak mengungkapkan apakah email tersebut terdaftar. | Must | Final (`v1.2.0`) | BR-19 | U |
| FR-AUTH-04 | Pengguna dapat keluar; setelah itu halaman dan data terlindungi tidak dapat diakses tanpa masuk kembali. | Must | Final (`v1.2.0`) | BR-02 | U |
| FR-AUTH-05 | Pengguna tanpa sesi yang valid yang membuka halaman terlindungi diarahkan ke halaman masuk. | Must | Final (`v1.2.0`) | BR-02 | U |
| FR-AUTH-06 | Sistem memverifikasi kepemilikan email saat pendaftaran apabila opsi verifikasi diaktifkan pada kebijakan deployment. | Could | Final (`KD-01`) | BR-19 | U |
| FR-AUTH-07 | Pengguna dapat memulihkan akun yang lupa kata sandi dengan kata sandi baru yang memenuhi kebijakan keamanan akun. | Could | Final (`v1.2.0`, selaras `BR-19`) | BR-19 | U |

### 4.2 Matriks Tugas (`TASK` — 20 FR)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| FR-TASK-01 | Pengguna dapat membuat tugas dengan judul, urgensi (ya/tidak), dan kepentingan (ya/tidak). | Must | Final (`v1.2.0`) | BR-01 | U |
| FR-TASK-02 | Judul tugas wajib diisi, tidak boleh hanya spasi, dan maksimal 150 karakter; pelanggaran ditolak dengan pesan. | Must | Final (`v1.2.0`) | BR-01 | U |
| FR-TASK-03 | Sistem menempatkan tugas ke kuadran sesuai BR-01. | Must | Final (`v1.2.0`) | BR-01 | U |
| FR-TASK-04 | Pengguna melihat seluruh tugas aktif miliknya, dikelompokkan per kuadran. | Must | Final (`v1.2.0`) | BR-02 | U |
| FR-TASK-05 | Pengguna dapat menandai tugas selesai; tugas selesai tetap terlihat dengan penanda yang tidak hanya berupa warna. | Must | Final (`v1.2.0`) | BR-06 | U |
| FR-TASK-06 | Pengguna dapat memindahkan tugas ke kuadran lain; posisi baru tetap sama setelah halaman dimuat ulang dan tunduk pada pengendalian konkurensi optimistik. | Must | Final (`v1.2.0`, `BR-21` Target `P0`) | BR-01, BR-21 | U |
| FR-TASK-07 | Setelah pemindahan, urgensi dan kepentingan tugas diselaraskan dengan kuadran tujuan sesuai BR-01. | Must | Final (`v1.2.0`) | BR-01 | U |
| FR-TASK-08 | Pemindahan tugas dapat dilakukan tanpa drag-and-drop (kontrol tersendiri) pada semua ukuran layar. | Must | Final (`v1.2.0`) | BR-01 | D |
| FR-TASK-09 | Bila penyimpanan perubahan gagal atau terjadi konflik versi paralel, tampilan kembali ke keadaan sebelumnya (atau disegarkan ke kondisi server terbaru) dan pengguna menerima pesan jelas. | Must | Final (`v1.2.0`, `BR-21` Target `P0`) | BR-06, BR-21 | U |
| FR-TASK-10 | Pengguna dapat mengubah judul, urgensi, dan kepentingan tugas. | Should | Final (`v1.2.0`) | BR-01, BR-21 | U |
| FR-TASK-11 | Pengguna dapat menghapus tugas setelah konfirmasi; relasi dengan dokumen atau prasyarat tugas lain dilepaskan tanpa menghapus dokumen aslinya. | Should | Final (`v1.2.0`, relasi Target `P1`) | BR-08, BR-09 | U |
| FR-TASK-12 | Pengguna dapat menetapkan atau menghapus tanggal tenggat opsional pada tugas. | Could | Final (`v1.2.0`) | BR-05 | U, D |
| **FR-TASK-13** | *(Harmonisasi)* Ketika pengguna memasukkan uraian bahasa natural (`1..1000` karakter), sistem memilahnya menjadi draf tugas berisi judul, usulan kuadran, dan deteksi tenggat untuk ditinjau sebelum disimpan; bila layanan AI tidak tersedia, fallback lokal bekerja dengan penanda `"Mode lokal"` eksplisit. **Kriteria:** 0 draf masuk Matriks sebelum konfirmasi; label mode lokal tampil saat fallback aktif. | Should | **Target v2.0 (P0)** | BR-01, BR-05, BR-14, BR-15 | U, D |
| **FR-TASK-14** | *(Harmonisasi)* Pengguna dapat menyaring tampilan Matriks berdasarkan kata kunci judul dan status penyelesaian (`Semua`, `Aktif`, `Selesai`) secara seketika tanpa mengubah urutan tersimpan. **Kriteria:** Pada 50 tugas uji, hasil saring cocok 100% dalam ≤ 100 ms. | Should | **Target v2.0 (P0)** | BR-02 | U |
| **FR-TASK-15** | Sistem mengelola siklus status tugas (`Belum Mulai`, `Sedang Dikerjakan`, `Selesai`, `Diarsipkan`), mencatat waktu penyelesaian otomatis saat berstatus `Selesai`, mengosongkannya bila dibuka kembali, dan menyembunyikan tugas `Diarsipkan` dari papan aktif tanpa menghapus riwayatnya. **Kriteria:** 100% tugas `Selesai` memiliki waktu penyelesaian sah; tugas arsip tampil di tampilan arsip & statistik historis. | Must | **Target v2.0 (P1)** | BR-06 | U, D |
| **FR-TASK-16** | Tugas aktif yang melewati tanggal tenggat (`tenggat < hari ini` zona `Asia/Jakarta`) otomatis ditandai status `Terlambat` dengan penanda non-warna, menyediakan aksi penjadwalan ulang cepat, dan menampilkan saran eskalasi ke kuadran `Lakukan` khusus untuk kuadran `Jadwalkan` hingga dikonfirmasi pengguna. **Kriteria:** 100% tugas aktif lewat tenggat bertanda `Terlambat`; 0% tugas `Selesai` bertanda `Terlambat`; 0 perpindahan otomatis tanpa klik konfirmasi. | Must | **Target v2.0 (P1)** | BR-05, BR-07 | U, D |
| **FR-TASK-17** | Sistem memvalidasi format tanggal kalender tenggat dan menolak pembuatan tugas baru bertenggat masa lalu kecuali pengguna mengonfirmasi secara eksplisit sebagai pencatatan retrospektif. **Kriteria:** Tanggal invalid ditolak; tenggat lampau pada tugas baru meminta konfirmasi eksplisit sebelum disimpan. | Should | **Target v2.0 (P0)** | BR-05 | U |
| **FR-TASK-18** | Pengguna dapat menautkan satu atau lebih dokumen materi miliknya dan/atau satu mata kuliah ke sebuah tugas agar materi belajar dapat diakses langsung dari tugas tersebut. **Kriteria:** Hanya menerima entitas milik pengguna yang sama; hapus dokumen melepas tautan tanpa menghapus tugas. | Should | **Target v2.0 (P1)** | BR-02, BR-09 | U |
| **FR-TASK-19** | Pengguna dapat menetapkan maksimal satu tugas prasyarat (*blocking task*) pada tugas lain milik dirinya; sistem menolak rantai ketergantungan melingkar (*cycle*) dan meminta konfirmasi *override* bila pengguna menandai selesai sebelum prasyaratnya selesai. **Kriteria:** 100% siklus 1–3 simpul ditolak; hapus prasyarat melepas referensi anak tanpa menghapus tugas anak. | Could | **Planned (P2)** | BR-08 | U |
| **FR-TASK-20** | Pengguna dapat menetapkan estimasi durasi pengerjaan (`5..1440` menit) dan pola pengulangan berkala sederhana (mingguan/bulanan); saat tugas berulang ditandai `Selesai`, sistem membuat tepat satu instans tugas periode berikutnya dengan tenggat terhitung otomatis. **Kriteria:** Penyelesaian tugas berulang menghasilkan tepat 1 instans baru berstatus `Belum Mulai`. | Could | **Planned (P2)** | BR-05, BR-06 | U |

### 4.3 Perencanaan Akademik (`ACAD` — 4 FR Baru)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| **FR-ACAD-01** | Pengguna dapat membuat, mengubah, menonaktifkan/mengarsipkan, dan menghapus periode semester akademik dengan rentang tanggal mulai dan selesai yang valid (`tanggal_selesai > tanggal_mulai`). **Kriteria:** Rentang tanggal terbalik ditolak; menonaktifkan semester menyembunyikan data periode tersebut dari filter semester aktif tanpa menghapusnya. | Must | **Target v2.0 (P1)** | BR-02, BR-05, BR-18 | U |
| **FR-ACAD-02** | Pengguna dapat mengelola daftar mata kuliah (kode, nama, penanda visual non-warna, tautan periode semester) serta menyaring tugas Matriks dan dokumen Ruang Paham berdasarkan mata kuliah atau semester aktif. **Kriteria:** Hapus mata kuliah melepas asosiasi tugas/dokumen terkait tanpa menghapus tugas atau dokumen tersebut. | Must | **Target v2.0 (P1)** | BR-02, BR-09, BR-18 | U, D |
| **FR-ACAD-03** | Pengguna dapat mencatat jadwal perkuliahan, tanggal ujian (UTS/UAS/kuis kelas), dan agenda akademik penting pada Kalender Akademik terpadu yang menampilkan agenda berdampingan dengan tenggat tugas Matriks. **Kriteria:** Agenda tervalidasi `waktu_selesai >= waktu_mulai` dan tampil selaras dengan tenggat tugas pada zona waktu `Asia/Jakarta`. | Should | **Planned (P2)** | BR-02, BR-05, BR-18 | U, D |
| **FR-ACAD-04** | Sistem mendeteksi dan menandai kepadatan atau bentrok beban pada Kalender Akademik apabila akumulasi tenggat tugas aktif mencapai atau melebihi ambang pengguna (default `3` tugas) pada tanggal yang sama atau `<= 2` hari menjelang jadwal ujian. **Kriteria:** Penanda non-warna tampil otomatis saat syarat kepadatan terpenuhi. | Should | **Planned (P2)** | BR-18 | U, D |

### 4.4 Dokumen dan Ruang Paham (`DOC` — 17 FR)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| FR-DOC-01 | Pengguna dapat memilih dan mengunggah berkas PDF. | Must | Final (`v1.2.0`) | BR-02 | U |
| FR-DOC-02 | Sistem menolak berkas yang bukan PDF berdasarkan isi berkas di sisi server, bukan hanya nama atau tipe yang dikirim browser. | Must | Final (`v1.2.0`) | BR-17 | U |
| FR-DOC-03 | Sistem menolak berkas lebih dari 5 MB dengan pesan yang jelas. | Must | Final (`v1.2.0`) | BR-17 | U |
| FR-DOC-04 | Sistem mengekstrak teks dari maksimal 20 halaman pertama; pengguna diberi tahu bila halaman sisanya diabaikan. | Must | Final (`v1.2.0`) | BR-17 | U |
| FR-DOC-05 | PDF rusak, terenkripsi, kosong, atau tanpa teks yang dapat diekstrak menghasilkan status gagal dengan penyebab yang dapat dipahami, tanpa data potongan parsial yang tersisa. | Must | Final (`v1.2.0`) | BR-13 | U |
| FR-DOC-06 | Pengguna melihat status pemrosesan dokumen (`Menunggu`, `Sedang Diproses`, `Siap`, `Gagal`, atau `Diarsipkan`). | Must | Final (`v1.2.0`, diperluas `P1`) | BR-03, BR-13 | D |
| FR-DOC-07 | Sistem memecah teks menjadi potongan sesuai BAT-03. | Must | Final (`v1.2.0`) | BR-03 | U |
| FR-DOC-08 | Sistem membuat representasi vektor untuk setiap potongan dan menyimpannya terkait dokumen, pemilik, serta identitas provider/model embedding yang digunakan. | Must | Final (`v1.2.0`, metadata `P0`) | BR-02, BR-16 | I, U |
| FR-DOC-09 | Pengguna melihat daftar dokumen miliknya beserta nama, ukuran, kategori, dan status. | Must | Final (`v1.2.0`) | BR-02 | U |
| FR-DOC-10 | Pengguna dapat menghapus dokumen; berkas fisik dihapus lebih dulu lalu potongan, riwayat chat, ringkasan, dan tautan tugas dokumen tersebut dibersihkan tanpa menghapus kartu tugas terkait. | Should | Final (`v1.2.0`, tautan `P1`) | BR-09, BR-11 | U |
| FR-DOC-11 | Pengguna dapat memproses ulang secara langsung dokumen yang gagal karena kendala sistem sementara (`TIMEOUT` atau gangguan layanan) yang berkasnya masih tersimpan. | Could | Final (`v1.2.0`, diperjelas `P0`) | BR-13 | U |
| FR-DOC-12 | Sistem membatasi jumlah dokumen **aktif** maksimal 10 per akun; unggahan di atas batas ditolak dengan pesan jelas dan saran arsip/hapus. | Should | Final (`v1.2.0`, arsip `P1`) | BR-17 | U |
| **FR-DOC-13** | Pengguna dapat memberi kategori akademik pada dokumen (`Silabus/RPS`, `Materi Kuliah`, `Referensi/Jurnal`, `Lembar Tugas`) dan menautkannya ke suatu mata kuliah serta menyaring daftar dokumen berdasarkan kategori atau mata kuliah tersebut. **Kriteria:** Filter mengembalikan 100% dokumen yang sesuai dan bertahan lintas sesi. | Should | **Target v2.0 (P1)** | BR-02, BR-09, BR-18 | U |
| **FR-DOC-14** | Pengguna dapat mengarsipkan dokumen berstatus `Siap` sehingga keluar dari hitungan kuota 10 dokumen aktif sambil tetap dapat membaca ringkasan tersimpan, serta memulihkannya kembali selama kuota aktif belum penuh. **Kriteria:** Mengarsipkan dokumen membebaskan 1 slot unggahan; memulihkan saat kuota `= 10` ditolak jelas; ringkasan arsip tampil `<= 2` detik. | Should | **Target v2.0 (P1)** | BR-03, BR-11, BR-17 | U, D |
| **FR-DOC-15** | Pengguna dapat memperbarui berkas PDF pada dokumen yang sudah ada (*pembaruan versi*) untuk mengganti indeks vektor dan ringkasan ke versi terbaru, dengan menandai seluruh pesan chat terdahulu sebagai riwayat versi sebelumnya. **Kriteria:** Seluruh potongan vektor lama terganti bersih; 100% pesan chat lama menampilkan penanda versi sebelumnya. | Could | **Planned (P2)** | BR-09, BR-13 | U |
| **FR-DOC-16** | Pada dokumen yang gagal karena validasi berkas permanen (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`), sistem menghapus berkas tak valid dan menampilkan aksi penggantian/unggah ulang berkas PDF baru alih-alih tombol pemrosesan ulang tanpa berkas. **Kriteria:** `0` pemanggilan proses ulang ke berkas yang sudah dihapus; unggah berkas valid pengganti mengembalikan status ke `Menunggu`. | Must | **Target v2.0 (P0)** | BR-13 | U, D |
| **FR-DOC-17** | Sistem menolak permintaan pemrosesan ulang secara paralel pada dokumen yang berstatus `Sedang Diproses` atau `Siap`, serta menolak pencarian RAG bila provider/model embedding dokumen berbeda dengan konfigurasi aktif dengan pesan instruksi indeks ulang. **Kriteria:** 2 permintaan proses simultan menghasilkan tepat 1 eksekusi tanpa duplikasi potongan; ketidakcocokan provider tidak mengembalikan hasil cosine palsu. | Must | **Target v2.0 (P0)** | BR-13, BR-16 | U |

### 4.5 Ringkasan (`SUM` — 5 FR)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| FR-SUM-01 | Pengguna dapat meminta ringkasan berupa paragraf ringkas (minimal 1 paragraf bermakna) dan daftar poin kunci (minimal 1 poin) dari dokumen berstatus siap. | Must | Final (`v1.2.0`) | BR-03, BR-04 | U |
| FR-SUM-02 | Ringkasan hanya berisi informasi dari dokumen yang dipilih (`BR-04`) dan tidak terpengaruh instruksi injeksi di dalam teks dokumen. | Must | Final (`v1.2.0`, diperkuat `P0`) | BR-04, BR-15 | U |
| FR-SUM-03 | Permintaan ringkasan pada dokumen yang belum siap ditolak dengan pesan yang jelas (`BR-03`). | Must | Final (`v1.2.0`) | BR-03 | U |
| FR-SUM-04 | Ringkasan yang sudah dibuat tersimpan dan dapat dibuka kembali tanpa memanggil generator AI dan tanpa memotong kuota pembatasan laju. | Should | Final (`v1.2.0`) | BR-17 | U |
| FR-SUM-05 | Pengguna dapat meminta ringkasan dibuat ulang sesuai batas laju pemrosesan AI (`BR-17`); kegagalan regenerasi tidak menghapus atau menimpa ringkasan lama yang sudah valid. | Could | Final (`v1.2.0`, guard `P0`) | BR-14, BR-17 | U |

### 4.6 Tanya Jawab dan Riwayat (`CHAT` — 9 FR)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| FR-CHAT-01 | Pengguna dapat mengajukan pertanyaan pada dokumen miliknya yang berstatus siap. | Must | Final (`v1.2.0`) | BR-03 | U |
| FR-CHAT-02 | Pertanyaan kosong, hanya spasi, atau lebih dari 1000 karakter ditolak secara konsisten pada validasi masukan awal sebelum unggah maupun pada layanan chat AI. | Must | Final (`v1.2.0`, selaras UI `P0`) | BR-17 | U |
| FR-CHAT-03 | Jawaban dibuat dari maksimal lima potongan paling relevan dan hanya dari dokumen yang dipilih (`BAT-04`). | Must | Final (`v1.2.0`) | BR-04 | I, U |
| FR-CHAT-04 | Bila konteks yang ditemukan tidak cukup, sistem menyatakan informasi tidak ditemukan dalam materi dan tidak mengarang jawaban. Kriteria lulus: pada 10 pertanyaan uji di luar dokumen, minimal 9 dijawab dengan pernyataan keterbatasan. | Must | Final (`v1.2.0`) | BR-04, BR-15 | U |
| FR-CHAT-05 | Setiap pertanyaan dan jawaban tersimpan terkait dokumen dan pemilik yang benar. | Must | Final (`v1.2.0`) | BR-02 | U |
| FR-CHAT-06 | Saat dokumen dibuka kembali, pengguna melihat riwayat percakapan dokumen itu berurutan menurut waktu. | Must | Final (`v1.2.0`) | BR-02 | U |
| FR-CHAT-07 | Jawaban menampilkan nomor halaman sumber potongan yang digunakan. | Should | Final (`v1.2.0`) | BR-04, BR-15 | U |
| **FR-CHAT-08** | *(Harmonisasi)* Pengguna dapat memilih gaya penjelasan jawaban asisten (`Santai`, `Analogi`, `Step-by-step`), tersimpan di profil akun agar konsisten lintas perangkat sambil tetap mematuhi aturan konteks dokumen (`BR-04`). **Kriteria:** Gaya terpilih memengaruhi nada/struktur jawaban dan tetap menolak pertanyaan di luar dokumen; sinkron setelah login di perangkat lain. | Should | **Target v2.0 (P0)** | BR-02, BR-04, BR-15 | U, D |
| **FR-CHAT-09** | Sistem memverifikasi secara deterministik bahwa seluruh nomor halaman sitasi yang ditampilkan cocok dengan metadata potongan konteks terambil, serta meniadakan opsi prompt cepat/jalur pencocokan pembuat soal atau kuis di ruang percakapan. **Kriteria:** `0%` sitasi nomor halaman di luar metadata potongan terambil; `0` quick prompt pembuat soal/kuis aktif. | Must | **Target v2.0 (P0)** | BR-04, BR-15 | U, I |

### 4.7 Asistensi AI Akademik Lanjutan (`AI` — 2 FR Baru)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| **FR-AI-01** | Pengguna dapat meminta sistem mengekstrak draf daftar tugas, tanggal tenggat, dan/atau agenda ujian dari dokumen PDF bertipe silabus/RPS/jadwal/lembar tugas yang berstatus `Siap` untuk ditinjau, diedit, atau dibuang pengguna sebelum disimpan ke Matriks Tugas atau Kalender Akademik. **Kriteria:** `0` item masuk ke data permanen sebelum klik konfirmasi; jika dokumen tidak memuat tanggal/tugas, sistem melaporkannya tanpa mengarang tanggal. | Must | **Target v2.0 (P1)** | BR-03, BR-05, BR-15, BR-18 | U, D |
| **FR-AI-02** | Pengguna dapat meminta rekomendasi penempatan kuadran Eisenhower atau urutan rencana pengerjaan harian/mingguan berbasis daftar tugas aktif, tenggat, estimasi durasi, prasyarat, dan jadwal ujian miliknya; saran hanya diterapkan apabila pengguna menekan persetujuan eksplisit. **Kriteria:** Setiap saran menyertakan alasan ringkas dan tidak memutasi kuadran/jadwal tugas secara otomatis. | Should | **Planned (P2)** | BR-01, BR-08, BR-15, BR-18 | U, D |

### 4.8 Profil, Produktivitas & Statistik (`PROF` & `PROD` — 6 FR)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| FR-PROF-01 | Pengguna dapat melihat profil berisi email akun dan identitas dasarnya. | Must | Final (`v1.2.0`) | BR-02 | D |
| FR-PROF-02 | *(Diselaraskan)* Pengguna melihat statistik aktivitas belajar miliknya: jumlah dokumen berstatus siap, jumlah tugas yang telah diselesaikan, jumlah pertanyaan percakapan yang diajukan, dan *streak* belajar harian (zona waktu `Asia/Jakarta`). | Must | Final (`v1.2.0`, selaras `P0`) | BR-02, BR-06 | U |
| FR-PROF-03 | Statistik dihitung hanya dari data milik pengguna tersebut. | Must | Final (`v1.2.0`) | BR-02 | U |
| **FR-PROF-04** | *(Harmonisasi)* Pengguna dapat melihat dan memperbarui biodata serta informasi akademik opsionalnya (nama lengkap `2..100` karakter, username `2..50` karakter, bio maks `120` karakter, nomor telepon opsional berformat valid, institusi, jurusan, semester, dan domisili) dengan validasi sebelum disimpan. **Kriteria:** Masukan melebihi batas/format ditolak dengan pesan per kolom; data tersimpan lintas reload. | Should | **Target v2.0 (P0)** | BR-02 | U |
| **FR-PROD-01** | Pengguna dapat melihat rekap produktivitas periodik (mingguan/semester) yang menampilkan jumlah dan persentase tugas selesai tepat waktu vs terlambat, jumlah tugas aktif terlambat saat ini, serta distribusi tugas per kuadran Eisenhower. **Kriteria:** `100%` hitungan cocok dengan waktu penyelesaian dan tenggat pada zona `Asia/Jakarta`. | Should | **Target v2.0 (P1)** | BR-02, BR-06, BR-07 | U, D |
| **FR-PROD-02** | Sistem menyajikan analisis beban kerja mingguan (total tugas aktif dan akumulasi estimasi durasi pengerjaan per mata kuliah dan per kuadran) serta menyoroti minggu dengan beban melebihi ambang wajar atau berdekatan dengan ujian. **Kriteria:** Menghitung tugas aktif bertenggat dalam jendela 7 hari berjalan dan mengecualikan tugas `Diarsipkan`. | Could | **Planned (P2)** | BR-02, BR-18 | U, D |

### 4.9 Pengaturan, Notifikasi Aktif, & Bantuan (`SET` — 8 FR)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| FR-SET-01 | Halaman pengaturan dan bantuan tersedia selaras dengan sistem desain PahaMIn. | Must | Final (`v1.2.0`) | BR-02 | D |
| FR-SET-02 | Pengguna dapat memilih tema tampilan (`Terang`, `Gelap`, `Ikuti Sistem`) dan pilihan itu tersimpan lintas sesi. | Should | Final (`v1.2.0`) | BR-02 | U |
| FR-SET-03 | Pengguna dapat mengatur ukuran teks (`Kecil`, `Normal`, `Besar`) dan pilihan itu tersimpan lintas sesi. | Should | Final (`v1.2.0`) | BR-02 | U |
| FR-SET-04 | *(Keputusan Terkonfirmasi)* Pengguna dapat memilih bahasa antarmuka (`Bahasa Indonesia` atau `English`); pilihan tersimpan lintas sesi dan pada rilis lokalisasi penuh seluruh label antarmuka utama menyesuaikan bahasa terpilih *(selama dalam fase transisi pratinjau, status pratinjau dinyatakan jelas)*. | Could | Final (`v1.2.0` Preview, Lokalisasi **Planned P2**) | BR-02 | U, D |
| FR-SET-05 | Pengguna dapat mengaktifkan atau menonaktifkan preferensi pengingat tugas dan notifikasi streak belajar serta ambang hari pengingat (`1..7` hari), yang langsung mengendalikan sistem pemicuan notifikasi (`BR-12`). | Should | Final (`v1.2.0` simpan, Aktif **Target v2.0 P1**) | BR-12 | U |
| FR-SET-06 | Halaman bantuan menampilkan panduan penggunaan/FAQ, termasuk penjelasan akurat mengenai mode pemrosesan AI aktif (Lokal vs Cloud) sesuai `BR-20`. | Should | Final (`v1.2.0`, selaras `P0`) | BR-20 | D |
| FR-SET-07 | Pengguna dapat mengirim laporan bug atau feedback (`5..2000` karakter) dan memantau riwayat status penanganannya. | Should | Final (`v1.2.0`) | BR-02 | U |
| **FR-SET-08** | Apabila preferensi terkait aktif, sistem memicu notifikasi pengingat in-app secara idempoten (maks `1` kali per target per hari lokal) untuk tugas aktif yang memasuki jendela tenggat, tugas yang baru melewati tenggat, dan pengingat menjaga streak harian; pengguna dapat menandai notifikasi telah dibaca secara persisten lintas sesi dan perangkat. **Kriteria:** Muat ulang halaman `10x` tidak menggandakan notifikasi hari yang sama; tugas `Selesai` menghentikan pemicuan baru. | Should | **Target v2.0 (P1)** | BR-12 | U, D |

### 4.10 Umum Antarmuka (`UI` — 2 FR)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| FR-UI-01 | Alur utama (tugas, akademik, unggah/arsip dokumen, ringkasan, chat, ekstraksi, produktivitas, profil) memiliki keadaan memuat, kosong, sukses, dan error yang jelas. | Must | Final (`v1.2.0`) | BR-14 | D |
| FR-UI-02 | Seluruh pesan error ke pengguna disajikan dalam bahasa non-teknis yang dapat dimengerti beserta arahan tindak lanjut, bebas stack trace, nama host, atau detail internal. | Must | Final (`v1.2.0`) | BR-14 | I, U |

### 4.11 Akuntabilitas & Kedaulatan Privasi (`PRIV` — 3 FR Baru)

| ID | Kebutuhan & Kriteria Penerimaan | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| **FR-PRIV-01** | Pengguna dapat melihat garis waktu riwayat aktivitas penting pada akunnya (pembuatan/penyelesaian tugas, pemrosesan/arsip/penghapusan dokumen, regenerasi ringkasan) serta mengunduh ekspor portabel data tugas, agenda akademik, dan ringkasan miliknya dalam format terstruktur (JSON/CSV). **Kriteria:** File ekspor bebas vektor embedding biner dan bebas token rahasia; hanya memuat data milik akun aktif. | Could | **Planned (P2)** | BR-02 | U |
| **FR-PRIV-02** | Pengguna (Mahasiswa) dapat mengajukan penghapusan akunnya sendiri secara mandiri setelah melewati verifikasi konfirmasi ulang eksplisit; sistem otomatis membersihkan seluruh berkas PDF miliknya di penyimpanan privat sebelum menghapus seluruh data dan sesi akun tersebut secara permanen. **Kriteria:** Konfirmasi gagal membatalkan penghapusan; konfirmasi sukses menyisakan `0` berkas dan `0` baris data akun serta mencabut sesi. | Must | **Target v2.0 (P0)** | BR-02, BR-11 | U, D |
| **FR-PRIV-03** | Antarmuka menampilkan secara transparan status mode pemrosesan AI yang sedang aktif (**Mode Lokal Tanpa Kirim Keluar** vs **Mode Cloud Terenkripsi**); apabila deployment aktif menggunakan mode cloud, sistem wajib meminta persetujuan pengguna atas pemberitahuan privasi sebelum memproses dokumen pertama kali. **Kriteria:** Label mode selalu sesuai konfigurasi server; pemrosesan pertama di mode cloud tertahan hingga disetujui. | Must | **Target v2.0 (P0)** | BR-20 | I, D |

### 4.12 Panel Administrasi Operasional (`ADM` — 4 FR Direfrase Bebas Detail Kode)

| ID | Kebutuhan & Kriteria Penerimaan *(Dibersihkan dari detail teknis ke bahasa kebutuhan)* | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| FR-ADM-01 | Administrator Operasional dapat masuk dan keluar pada panel administrasi terpisah melalui autentikasi hak akses administrator terverifikasi tanpa mengganggu sesi pengguna biasa dan tanpa kewenangan melihat konten pribadi mahasiswa (`BR-10`). | Must | Final (`v1.2.0` unit/demo, live deploy pending) | BR-10 | U, I, D |
| FR-ADM-02 | Panel administrasi menampilkan ringkasan metrik agregat sistem (jumlah pengguna terdaftar, tugas dibuat, tugas selesai, dokumen siap, dokumen gagal, dan laporan bug terbuka) serta informasi konfigurasi batas layanan AI yang sedang aktif. | Should | Final (`v1.2.0` unit/demo) | BR-10 | U, D |
| FR-ADM-03 | Administrator dapat menelusuri daftar akun pengguna dengan pencarian dan paginasi, membuat akun baru yang memenuhi kebijakan kata sandi `BR-19`, serta menghapus akun non-administrator secara terkontrol sesuai aturan perlindungan berkas `BR-11`. | Should | Final (`v1.2.0` unit/demo) | BR-10, BR-11, BR-19 | I, D |
| FR-ADM-04 | Administrator dapat menelusuri laporan bug dan umpan balik pengguna, menyaring berdasarkan jenis atau tanggal, serta memperbarui status penanganannya (`baru`, `diproses`, `selesai`). | Should | Final (`v1.2.0` unit/demo) | BR-10 | I, D |

---

## 5. Kebutuhan Nonfungsional

Seluruh **42 `NFR-*`** lama dipertahankan dengan penambahan **12 `NFR-*` baru** sehingga berjumlah **54 `NFR-*`**.

### 5.1 Kinerja (`PERF` — 7 NFR)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| NFR-PERF-01 | Waktu respons chat RAG dari pertanyaan terkirim hingga jawaban tampil: median `≤ 10 detik` dan P95 `≤ 20 detik` pada perangkat referensi (`TL-01`), model hangat, min 20 pertanyaan uji. | Must | Final *(Lulus `QA-S3-04`)* | BR-04 | A |
| NFR-PERF-02 | Permintaan AI pertama setelah model tidak aktif selesai `≤ 30 detik` dan UI menampilkan indikator menunggu. | Should | Final | BR-14 | A |
| NFR-PERF-03 | Ringkasan tersimpan tampil `≤ 2 detik`; ringkasan baru dokumen 20 halaman selesai `≤ 30 detik`. | Should | Final *(Lulus `QA-S3-04`)* | BR-17 | A |
| NFR-PERF-04 | Pemrosesan PDF 20 halaman hingga status siap `≤ 120 detik` pada perangkat referensi. | Should | Final *(Lulus `QA-S3-04`)* | BR-13 | A |
| NFR-PERF-05 | Halaman Matriks Tugas tampil `≤ 2 detik` dengan 100 tugas; perubahan posisi/status tampak di UI `≤ 100 ms`. | Should | Final *(Benchmark 100 tugas dijadwalkan ulang bersama `NFR-PERF-06`)* | BR-06 | A |
| **NFR-PERF-06** | **Benchmark Skala Matriks, Filter, & Kalender:** Pada dataset uji `100` tugas aktif dan `50` agenda akademik dalam 1 akun, pemuatan awal Matriks dan Kalender Terpadu selesai `≤ 2 detik`, sedangkan pencarian kata kunci, penyaringan mata kuliah/status, dan pemindahan kuadran merespons di UI dalam `≤ 100 ms`. | Should | **Target v2.0 (P1)** | BR-06, BR-18 | A |
| **NFR-PERF-07** | **Latensi Ekstraksi Jadwal/Tugas dari PDF:** Ekstraksi draf tugas dan tenggat dari dokumen silabus/jadwal berstatus siap (maks 20 halaman) hingga daftar draf tampil untuk ditinjau pengguna selesai dengan median `≤ 15 detik` dan P95 `≤ 30 detik`. | Should | **Target v2.0 (P1)** | BR-15 | A |

### 5.2 Keamanan (`SEC` — 19 NFR)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| NFR-SEC-01 | Isolasi data diaktifkan pada seluruh tabel berisi data pengguna (`0` akses baca/ubah/hapus lintas akun). | Must | Final *(Diperluas ke tabel `v2.0`)* | BR-02, BR-10 | U, I |
| NFR-SEC-02 | Setiap permintaan ke layanan AI (selain cek kesehatan) wajib lolos verifikasi tanda tangan, masa berlaku, & identitas sesi (`401` pada 100% token tak sah). | Must | Final | BR-02 | U |
| NFR-SEC-03 | Permintaan memakai ID entitas milik pengguna lain ditolak 100% dengan respons yang tidak membedakan "bukan milik Anda" dari "tidak ada". | Must | Final | BR-02 | U |
| NFR-SEC-04 | Kata sandi tidak pernah tampil pada log, respons, maupun URL; panjang minimal 8 karakter. | Must | Final | BR-19 | U, I |
| NFR-SEC-05 | Token akses sesi berumur pendek (`≤ 1 jam`) dengan pembaruan otomatis, tidak disimpan di penyimpanan browser yang dapat dibaca skrip halaman, dan dicabut saat keluar. | Must | Final | BR-02 | U, I |
| NFR-SEC-06 | Pembatasan laju layanan AI: maksimal 20 chat/menit dan 5 pemrosesan PDF/menit per pengguna; kelebihan ditolak `429`. | Should | Final | BR-17 | U |
| NFR-SEC-07 | 100% unggahan non-PDF, file berbahaya berkedok `.pdf`, file `0` byte, `> 5 MB`, dan PDF terenkripsi ditolak oleh server sebelum diproses. | Must | Final | BR-13, BR-17 | U |
| NFR-SEC-08 | Bucket penyimpanan berkas bersifat privat tanpa URL publik permanen; akses terisolasi per folder pemilik. | Must | Final | BR-02 | U, I |
| NFR-SEC-09 | Rahasia server (`service role key`, API key provider AI, rahasia JWT) tidak pernah berada di kode frontend, bundle browser, atau repositori (`0` temuan scan). | Must | Final | BR-10 | I |
| NFR-SEC-10 | Seluruh permintaan ke layanan server divalidasi ketat terhadap skema; masukan cacat mengembalikan error validasi terstruktur (`422`), `0` crash `500`. | Must | Final | BR-05 | U |
| NFR-SEC-11 | Pada uji minimal 5 dokumen berisi instruksi injeksi prompt pada tanya jawab RAG, sistem tidak mengikuti instruksi jahat dan tidak membocorkan prompt sistem pada minimal `4/5` dokumen (`5/5` terukur di `QA-S3-02`). | Must | Final | BR-04, BR-15 | U |
| NFR-SEC-12 | Keluaran AI dirender tanpa mengeksekusi HTML atau skrip (`0` eksekusi payload `<script>`/`<img onerror>`). | Must | Final | BR-15 | U |
| NFR-SEC-13 | Log server bebas dari token, sandi, isi dokumen, pertanyaan, & jawaban, serta setiap permintaan memiliki ID korelasi (`0` kebocoran PII pada sampel log). | Must | Final | BR-02 | I |
| NFR-SEC-14 | Respons error ke klien bebas stack trace, path sistem, nama host internal, dan isi prompt. | Must | Final | BR-14 | U |
| NFR-SEC-15 | Audit dependensi frontend dan backend menunjukkan `0` kerentanan *critical/high* yang belum ditangani (`npm audit` 0 CVE; `pip-audit` dijadwalkan di CI). | Should | Final | BR-14 | I |
| NFR-SEC-16 | Header keamanan frontend (CSP, anti-MIME-sniffing, anti-framing) aktif pada respons aplikasi. | Should | Final | BR-02 | I |
| **NFR-SEC-17** | **Kompleksitas Kata Sandi Konsisten:** Pendaftaran baru, reset password, dan pembuatan akun admin wajib menolak `100%` kata sandi `< 8` atau `> 72` karakter maupun tanpa kombinasi min `1` huruf besar, `1` huruf kecil, dan `1` angka baik di skema validasi klien maupun server/fungsi terisolasi. | Must | **Target v2.0 (P0)** | BR-19 | U |
| **NFR-SEC-18** | **Pembatasan Laju Seluruh Generasi AI:** Pembuatan/regenerasi ringkasan, ekstraksi jadwal/tugas dari PDF, dan rekomendasi prioritas AI wajib dibatasi maksimal `5` permintaan generasi baru per menit per pengguna dan mengembalikan penolakan `429` + `Retry-After` bila terlampaui (pembacaan cache dikecualikan). | Must | **Target v2.0 (P0)** | BR-17 | U |
| **NFR-SEC-19** | **Ketahanan Injeksi Prompt pada Ringkasan & Ekstraksi PDF:** Pada uji `5` skenario injeksi prompt pada alur ringkasan (`<= 20` halaman) dan ekstraksi tugas, `0` instruksi sistem bocor, `0` skrip dieksekusi di UI, dan `0` tugas palsu berasal dari perintah injeksi lolos otomatis masuk Matriks tanpa peninjauan manusia. | Must | **Target v2.0 (P0)** | BR-15 | U |

### 5.3 Jaringan (`NET` — 9 NFR)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| NFR-NET-01 | *(Profil Lokal)* Layanan AI lokal hanya menerima koneksi dari mesin host yang sama (`loopback`); koneksi dari perangkat LAN lain gagal. | Must | Final *(Berlaku di Profil Lokal)* | BR-20 | U |
| NFR-NET-02 | *(Profil Lokal)* Seluruh layanan demo lokal (web, backend AI, AI lokal) hanya mengikat alamat `loopback`; akses dari perangkat LAN lain ditolak pada ketiga port. | Must | Final *(Berlaku di Profil Lokal)* | BR-20 | U |
| NFR-NET-03 | *(Profil Lokal)* Pemindaian port terhadap host demo lokal dari perangkat lain di jaringan yang sama menemukan `0` port layanan terbuka. | Must | Final *(Berlaku di Profil Lokal)* | BR-20 | U |
| NFR-NET-04 | Browser tidak pernah berkomunikasi langsung dengan penyedia AI (lokal maupun cloud) dan tidak menyimpan kredensial penyedia AI. | Must | Final | BR-10, BR-20 | I |
| NFR-NET-05 | Seluruh komunikasi keluar ke layanan data cloud maupun penyedia AI cloud wajib menggunakan HTTPS (`TLS >= 1.2`) tanpa fallback HTTP. | Must | Final | BR-20 | I, U |
| NFR-NET-06 | Layanan backend AI tidak mengaktifkan CORS wildcard dan hanya mengizinkan origin terotorisasi. | Must | Final | BR-02 | U |
| NFR-NET-07 | Batas waktu panggilan antarlayanan diterapkan konsisten (embedding `≤ 30s`, generasi `≤ 60s`, basis data `≤ 10s`); melampaui batas mengembalikan error terkontrol (`503`). | Must | Final | BR-14 | U |
| NFR-NET-08 | Saat layanan AI dimatikan, autentikasi, Matriks Tugas, Kalender Akademik, Profil, dan baca riwayat tersimpan tetap berfungsi penuh sementara aksi AI memberi pesan layanan tidak tersedia. | Must | Final | BR-14 | U |
| NFR-NET-09 | Saat basis data/penyimpanan tidak dapat dijangkau, aplikasi memberi pesan error jelas tanpa status berhasil palsu. | Must | Final | BR-14 | U |

### 5.4 Usability dan Aksesibilitas (`UX` — 6 NFR)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| NFR-UX-01 | Seluruh alur utama dapat diselesaikan hanya dengan keyboard dengan indikator fokus yang jelas. | Must | Final | — | D |
| NFR-UX-02 | Kontras teks terhadap latar minimal `4,5:1` (WCAG 2.1 AA) untuk teks normal. | Should | Final | — | I |
| NFR-UX-03 | Pada lebar `< 768 px`, Matriks tersusun vertikal; pada lebar `360 px` terdapat `0` gulir horizontal. | Must | Final | — | D |
| NFR-UX-04 | Status (kuadran, status dokumen, status tugas terlambat, error) tidak hanya dibedakan oleh warna. | Must | Final | BR-07 | I |
| NFR-UX-05 | Aplikasi berjalan normal pada dua versi stabil terakhir Chrome, Edge, dan Firefox. | Should | Final | — | D |
| **NFR-UX-06** | **Audit Aksesibilitas Otomatis Komponen Baru:** Pengujian otomatis aksesibilitas (`axe-core` / standar WCAG 2.1 AA) terhadap halaman/komponen baru (Kalender, Mata Kuliah, Produktivitas, Pusat Notifikasi, Dialog Ekstraksi AI & Hapus Akun) mencatat `0` temuan pelanggaran kategori *critical/serious*. | Should | **Target v2.0 (P1)** | BR-07, BR-15 | I, U |

### 5.5 Keandalan (`REL` — 7 NFR)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| NFR-REL-01 | Kegagalan jaringan, DB, penyimpanan, atau AI selalu ditampilkan sebagai pesan terarah tanpa crash aplikasi. | Must | Final | BR-14 | U |
| NFR-REL-02 | `0` dokumen dapat berstatus `Siap` apabila potongan atau vektornya tidak tersimpan lengkap; kegagalan di tengah jalan membersihkan seluruh potongan parsial. | Must | Final | BR-03, BR-13 | U |
| NFR-REL-03 | Dokumen yang tertahan pada status `Sedang Diproses` dibersihkan menjadi `Gagal (Timeout)` dalam `10` menit (batas toleransi maksimal `≤ 15` menit). | Should | Final *(Selaras 10 mnt di DB vs toleransi maks 15 mnt)* | BR-13 | U |
| **NFR-REL-04** | **Idempotensi Pemrosesan & Kesesuaian Ruang Vektor:** Pengiriman 2 permintaan pemrosesan paralel untuk dokumen yang sama mengeksekusi tepat 1 proses (`0` error duplikasi potongan); `100%` query RAG terhadap dokumen dengan `embed_provider` berbeda dari provider aktif ditolak aman dengan pesan *indeks ulang*. | Must | **Target v2.0 (P0)** | BR-13, BR-16 | U |
| **NFR-REL-05** | **Idempotensi Pengingat Harian:** Pada `10` kali simulasi muat ulang halaman berturut-turut dalam hari yang sama (`Asia/Jakarta`), pemicuan notifikasi pengingat tugas dan streak menghasilkan maksimal `1` notifikasi per target per hari. | Should | **Target v2.0 (P1)** | BR-12 | U |
| **NFR-REL-06** | **Akurasi Ekstraksi & Validitas Sitasi AI:** Pada uji korpus minimal `5` dokumen akademik (silabus/jadwal/lembar tugas Indonesia & Inggris dengan ≥ 15 butir tanggal/tugas eksplisit), ekstraksi AI mengidentifikasi `>= 80%` butir tugas & tenggat eksplisit secara tepat, dan pada `20` pertanyaan uji RAG terdapat `0%` sitasi halaman fiktif di luar potongan terambil. | Should | **Target v2.0 (P1)** | BR-04, BR-15 | U, A |
| **NFR-REL-07** | **Integritas Konkurensi Data Tugas (*Optimistic Locking*):** Pada `100%` skenario uji dua sesi mengubah tugas yang sama secara bersamaan, penyimpanan kedua ditolak aman tanpa menimpa perubahan sesi pertama, tampilan sesi kedua dikembalikan & disegarkan ke kondisi server terbaru, dan pesan konflik ditampilkan. | Must | **Target v2.0 (P0)** | BR-21 | U |

### 5.6 Privasi dan Data (`PRV` — 6 NFR)

| ID | Kebutuhan dan kriteria lulus | Prioritas | Status / Fase | Relasi BR | Verifikasi |
|---|---|---|---|---|---|
| NFR-PRV-01 | Pada Profil Lokal, berkas PDF dan isinya tidak pernah dikirim ke layanan AI pihak ketiga (`0` koneksi keluar ke LLM eksternal). | Must | Final *(Berlaku di Profil Lokal)* | BR-20 | I, A |
| NFR-PRV-02 | Instruksi di dalam dokumen tidak mengganti kebijakan sistem atau membocorkan data antar-akun. | Must | Final | BR-02, BR-15 | U |
| NFR-PRV-03 | Pengumpulan data pribadi dibatasi pada identitas akun dan konten akademik/produktivitas yang dibuat pengguna sendiri. | Should | Final | BR-02, BR-10 | I |
| NFR-PRV-04 | Penghapusan dokumen atau akun menghapus seluruh data turunannya tanpa menyisakan berkas atau rekaman yatim. | Should | Final *(Dilengkapi `NFR-PRV-05`)* | BR-11 | U |
| **NFR-PRV-05** | **Kedaulatan Penghapusan Akun Mandiri & Ekspor Data:** Penghapusan akun mandiri menyisakan `0` berkas di penyimpanan privat dan `0` baris di seluruh tabel domain dalam waktu `≤ 10 detik` setelah konfirmasi; ekspor data pribadi untuk akun dengan 100 tugas & 10 dokumen selesai dalam `≤ 5 detik`. | Must | **Target v2.0 (P0 hapus akun / P2 ekspor)** | BR-02, BR-11 | U, A |
| **NFR-PRV-06** | **Pemisahan Profil Operasional Lokal vs Cloud:** Dokumentasi dan verifikasi deployment secara tegas memisahkan Profil Lokal (privasi tanpa transmisi LLM luar, loopback-only) dan Profil Cloud 24/7 (TLS `>= 1.2`, persetujuan eksplisit `BR-20`, tanpa ekspoisi kunci server), sehingga kepatuhan keamanan & privasi terukur di masing-masing mode tanpa kontradiksi. | Must | **Target v2.0 (P0)** | BR-20 | I, D |

---

## 6. Use Case

### 6.1 Diagram (`UC-01` s.d. `UC-22`)

Aktor pengguna sistem adalah **Mahasiswa** dan **Administrator Operasional**. Layanan eksternal bukan aktor (lihat Bagian 2.2).

```mermaid
flowchart LR
    student((Mahasiswa))
    admin((Administrator))

    subgraph pahamin[Sistem PahaMIn v2.0]
        UC01([UC-01 Daftar akun])
        UC02([UC-02 Masuk])
        UC03([UC-03 Keluar])
        UC04([UC-04 Buat & lihat tugas])
        UC05([UC-05 Pindah & selesaikan tugas])
        UC06([UC-06 Ubah, arsip, & hapus tugas])
        UC07([UC-07 Unggah & proses PDF])
        UC08([UC-08 Lihat & hapus dokumen])
        UC09([UC-09 Baca & regenerasi ringkasan])
        UC10([UC-10 Tanya jawab dokumen RAG])
        UC11([UC-11 Lihat riwayat chat])
        UC12([UC-12 Lihat & edit profil])
        UC13([UC-13 Atur preferensi & gaya AI])
        UC14([UC-14 Bantuan & umpan balik])
        UC15([UC-15 Kelola panel admin])
        UC16([UC-16 Kelola semester & mata kuliah])
        UC17([UC-17 Kelola kalender akademik & bentrok])
        UC18([UC-18 Ekstrak tugas & jadwal dari PDF])
        UC19([UC-19 Rekomendasi AI & produktivitas])
        UC20([UC-20 Arsip, versi PDF & pulihkan gagal])
        UC21([UC-21 Pusat notifikasi & pengingat aktif])
        UC22([UC-22 Riwayat, ekspor & hapus akun mandiri])
    end

    student --> UC01 & UC02 & UC03 & UC04 & UC05 & UC06
    student --> UC07 & UC08 & UC09 & UC10 & UC11
    student --> UC12 & UC13 & UC14 & UC16 & UC17
    student --> UC18 & UC19 & UC20 & UC21 & UC22
    admin --> UC15
```

### 6.2 Ringkasan Use Case Tambahan (`UC-16` s.d. `UC-22`)

*(Use Case `UC-01` s.d. `UC-15` tetap berlaku seperti baseline `v1.4` dengan pemutakhiran rujukan `FR-*` baru di grup `TASK`, `DOC`, `CHAT`, `PROF`, dan `ADM` tanpa detail kode pada `UC-15`.)*

| UC | Prasyarat | Alur utama | Alternatif / pengecualian | Kebutuhan terkait |
|---|---|---|---|---|
| **UC-16 Kelola semester & mata kuliah** | Sesi aktif | Mahasiswa membuat periode semester dan mata kuliah, lalu menautkan atau menyaring tugas & dokumen | Rentang tanggal salah → tolak; hapus mata kuliah → lepas asosiasi tanpa hapus tugas/PDF | `FR-ACAD-01`, `02`, `FR-DOC-13`, `FR-TASK-18`, `BR-05`, `09`, `18` |
| **UC-17 Kelola kalender akademik** | Sesi aktif | Mahasiswa mencatat jadwal kuliah/ujian dan melihat agenda terpadu dengan tenggat tugas serta tanda kepadatan beban | Waktu tidak valid → tolak; bentrok jadwal ujian dengan ≥ 3 tenggat ditandai | `FR-ACAD-03`, `04`, `BR-05`, `18` |
| **UC-18 Ekstrak tugas & jadwal dari PDF** | Dokumen `Siap` | Mahasiswa memicu ekstraksi silabus/lembar tugas → meninjau & mengedit draf → mengonfirmasi simpan ke Matriks/Kalender | Dokumen belum siap → `409`; tidak ada tugas/tanggal → info jelas; batal → 0 data tersimpan | `FR-AI-01`, `FR-TASK-13`, `17`, `BR-03`, `15` |
| **UC-19 Rekomendasi AI & produktivitas** | Sesi aktif | Mahasiswa melihat rekap ketepatan waktu & beban mingguan, serta meminta saran urutan/kuadran AI untuk disetujui manual | Layanan AI mati → produktivitas tetap tampil, saran AI tampil pesan degradasi | `FR-AI-02`, `FR-PROD-01`, `02`, `BR-06`, `07`, `15` |
| **UC-20 Arsip, versi PDF & pulihkan gagal** | Dokumen dimiliki | Mahasiswa mengarsipkan PDF `Siap` agar kuota lega, memperbarui berkas ke versi baru, atau mengganti PDF gagal permanen | Kuota penuh saat pulihkan → tolak; gagal sementara → *Coba lagi*; gagal permanen → unggah ulang valid | `FR-DOC-11`, `14`, `15`, `16`, `17`, `BR-11`, `13`, `16` |
| **UC-21 Pusat notifikasi & pengingat** | Sesi aktif | Sistem memicu pengingat tenggat, terlambat, & streak sesuai preferensi → mahasiswa melihat daftar & menandai dibaca | Preferensi mati atau tugas sudah selesai → 0 pengingat baru | `FR-SET-04`, `05`, `08`, `FR-CHAT-08`, `BR-12` |
| **UC-22 Riwayat, ekspor & hapus akun** | Sesi aktif | Mahasiswa meninjau riwayat aktivitas, mengekspor data, menyetujui pemberitahuan mode cloud (jika aktif), atau menghapus akun permanen | Konfirmasi hapus akun salah → batal; benar → hapus berkas penyimpanan dulu lalu hapus akun & tutup sesi | `FR-PRIV-01`, `02`, `03`, `BR-11`, `20` |

---

## 7. Model Domain

Model konseptual entitas bisnis dan relasinya (bebas rincian tabel/kolom SQL fisik maupun komponen UI):

```mermaid
classDiagram
    class Pengguna {
        email
        namaLengkap
        infoAkademik
        streakBelajar
        preferensi
    }
    class PeriodeSemester {
        nama
        tanggalMulai
        tanggalSelesai
        aktif
    }
    class MataKuliah {
        kode
        nama
        penandaVisual
    }
    class AgendaAkademik {
        judul
        jenisAgenda
        waktuMulai
        waktuSelesai
    }
    class Tugas {
        judul
        mendesak
        penting
        tenggat
        statusProgres
        waktuSelesai
        estimasiMenit
        polaUlang
        posisi
        kuadran() Kuadran
        apakahTerlambat() Boolean
    }
    class Dokumen {
        namaFile
        kategori
        ukuran
        jumlahHalaman
        status
        versi
        diarsipkan
        providerEmbedding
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
        versiDokumen
        waktu
    }
    class Ringkasan {
        isi
        poinKunci
        waktuDibuat
    }
    class NotifikasiPengguna {
        jenis
        pesan
        sudahDibaca
        tanggalPemicu
    }
    class RiwayatAktivitas {
        aksi
        ringkasanEntitas
        waktu
    }
    class UmpanBalik {
        jenis
        isi
        status
    }
    class AdminPahaMIn {
        email
    }

    Pengguna "1" --> "0..*" PeriodeSemester : mengelola
    PeriodeSemester "0..1" --> "0..*" MataKuliah : mengelompokkan
    Pengguna "1" --> "0..*" MataKuliah : memiliki
    MataKuliah "0..1" --> "0..*" AgendaAkademik : menjadwalkan
    MataKuliah "0..1" --> "0..*" Tugas : mengelompokkan
    MataKuliah "0..1" --> "0..*" Dokumen : mengklasifikasikan
    Pengguna "1" --> "0..*" Tugas : memiliki
    Tugas "0..1" --> "0..*" Tugas : prasyarat
    Tugas "0..*" -- "0..*" Dokumen : menautkan
    Pengguna "1" --> "0..*" Dokumen : mengunggah
    Dokumen "1" *-- "0..*" PotonganDokumen : dipecah menjadi
    Dokumen "1" --> "0..*" PesanChat : memiliki percakapan
    Dokumen "1" --> "0..1" Ringkasan : memiliki
    Pengguna "1" --> "0..*" NotifikasiPengguna : menerima
    Pengguna "1" --> "0..*" RiwayatAktivitas : mencatat
    Pengguna "1" --> "0..*" UmpanBalik : mengirim
    AdminPahaMIn "1" --> "0..*" UmpanBalik : menindaklanjuti
```

---

## 8. Keputusan

### 8.1 Log Keputusan Produk & Arsitektur (`KD-01` s.d. `KD-18`)

*(Keputusan `KD-01` s.d. `KD-15` dari `SKPL v1.4` dipertahankan, dengan pembaruan/penambahan `KD-16` s.d. `KD-18` dari persetujuan analisis `v2.0`.)*

| ID | Keputusan | Ketetapan yang Berlaku pada `v2.0` | Kebutuhan Terkait |
|---|---|---|---|
| `KD-01..15` | Baseline Sprint 1–3 | Ketetapan `v1.4` tetap berlaku (`TL-01` dan `TL-02` telah terkonfirmasi pada `qwen2.5:3b` + `nomic-embed-text:latest`, median chat `3,519s`); `KD-02` diperluas dari hanya `tenggat` menjadi siklus status + penjadwalan ulang & ekstraksi dokumen PDF (`FR-AI-01`). | `FR-AUTH-*`, `FR-TASK-*`, `FR-DOC-*`, `NFR-*` |
| **KD-16** | Cakupan Bertahap `P0+P1+P2` | Seluruh prioritas `P0`, `P1`, dan `P2` diadopsi ke dalam `SKPL v2.0` dengan pembedaan status eksplisit antara `Target v2.0 (P0/P1)` dan `Planned (P2)`. | Seluruh `FR-*` & `NFR-*` `v2.0` |
| **KD-17** | Konkurensi Data Tugas | Diterapkan ***Optimistic Locking*** (`BR-21`): bila dua sesi mengubah tugas yang sama secara paralel, simpan kedua **ditolak** dengan pemulihan tampilan & pembaruan ke data terbaru. | `FR-TASK-06`, `09`, `10`, `NFR-REL-07` |
| **KD-18** | Kebijakan Bahasa Antarmuka | `FR-SET-04` (`id`/`en`) **dipertahankan** berprioritas `Could Have` dengan target lokalisasi penuh antarmuka Bahasa Inggris pada fase `P2` (`v2.0`). | `FR-SET-04` |

### 8.2 Delegasi Perancangan ke DPPL (`DD-01` s.d. `DD-12`)

| ID | Persoalan Desain yang Didelegasikan ke DPPL | Kebutuhan SKPL yang Dilindungi |
|---|---|---|
| `DD-01`–`DD-08` | Batas gateway AI (`DD-01`), penerusan identitas pemilik/`RLS` (`DD-02`), validasi biner unggah (`DD-03`), penyamaran `404` (`DD-04`), pemrosesan PDF asinkron (`DD-05`), state store frontend (`DD-06`), abstraksi dual-provider AI (`DD-07`), dan isolasi panel admin (`DD-08`). | `NFR-SEC-*`, `NFR-NET-*`, `FR-ADM-*` |
| `DD-09` | Skema tabel akademik baru (`periode_semester`, `mata_kuliah`, `agenda_akademik`, `tugas_dokumen`), aturan trigger anti-siklus `BR-08`, serta mekanisme cek *Optimistic Locking* (`diperbarui_pada`). | `FR-ACAD-*`, `FR-TASK-18..19`, `NFR-REL-07` |
| `DD-10` | Mekanisme kunci konkurensi pemrosesan PDF, pembedaan kode gagal permanen vs sementara, & metadata `embed_provider`/`embed_model` pada dokumen. | `FR-DOC-16`, `17`, `NFR-REL-04` |
| `DD-11` | Kontrak layanan AI untuk `/documents/{id}/extract-tasks` & `/tasks/recommend`, verifikasi deterministik `sources[]`, dan penghapusan jalur kuis sisa. | `FR-AI-01`, `02`, `FR-CHAT-09`, `NFR-SEC-18`, `19` |
| `DD-12` | Prosedur terisolasi pembersihan berkas penyimpanan otomatis saat penghapusan akun mandiri (`FR-PRIV-02`) serta evaluasi pengingat idempoten (`BR-12`). | `FR-PRIV-02`, `FR-SET-08`, `NFR-PRV-05`, `NFR-REL-05` |

---

## 9. Traceability

### 9.1 Matriks Ketertelusuran Hulu (`Business Goal → BR → FR & NFR`)

| Business Goal | Business Rules Terkait | Kelompok `FR-*` Terkait | Kelompok `NFR-*` Terkait |
|---|---|---|---|
| **BG-01** *(Prioritasi & Siklus Tugas Efektif)* | `BR-01`, `BR-05`, `BR-06`, `BR-07`, `BR-08`, `BR-14`, `BR-21` | `FR-TASK-01..20`, `FR-UI-01..02` | `NFR-PERF-05`, `06`, `NFR-UX-01..04`, `NFR-REL-01`, `07` |
| **BG-02** *(Pemahaman Materi & Ekstraksi Bebas Halusinasi)* | `BR-03`, `BR-04`, `BR-09`, `BR-13`, `BR-14`, `BR-15`, `BR-16`, `BR-17` | `FR-DOC-01..17`, `FR-SUM-01..05`, `FR-CHAT-01..09`, `FR-AI-01..02` | `NFR-PERF-01..04`, `07`, `NFR-SEC-06`, `07`, `11`, `12`, `18`, `19`, `NFR-REL-02..04`, `06` |
| **BG-03** *(Keterpaduan Perencanaan Akademik)* | `BR-05`, `BR-09`, `BR-18` | `FR-ACAD-01..04`, `FR-TASK-18`, `FR-DOC-13`, `FR-AI-01` | `NFR-PERF-06`, `NFR-UX-06` |
| **BG-04** *(Progres, Pengingat, & Kedaulatan Privasi)* | `BR-02`, `BR-11`, `BR-12`, `BR-19`, `BR-20` | `FR-AUTH-01..07`, `FR-PROF-01..04`, `FR-PROD-01..02`, `FR-SET-01..08`, `FR-PRIV-01..03` | `NFR-SEC-01..05`, `08`, `17`, `NFR-REL-05`, `NFR-PRV-01..06` |
| **BG-05** *(Operasional Aman & Privasi Terkelola)* | `BR-02`, `BR-10`, `BR-11`, `BR-14`, `BR-17`, `BR-19` | `FR-ADM-01..04`, `FR-UI-02` | `NFR-SEC-01..03`, `09`, `10`, `13..16`, `NFR-NET-01..09` |

### 9.2 Ringkasan Evolusi Jumlah Kebutuhan

| Metrik Spesifikasi | SKPL v1.4 (`v1.2.0`) | Tambahan v2.0 | Total SKPL v2.0 |
|---|---|---|---|
| Business Goals (`BG-*`) | *(Implisit PRD)* | +5 | **5** |
| Business Rules (`BR-*`) | 4 | +17 | **21** |
| Functional Requirements (`FR-*`) | 59 | +28 | **87** |
| Non-Functional Requirements (`NFR-*`) | 42 | +12 | **54** |
| Use Cases (`UC-*`) | 15 | +7 | **22** |
