# Panduan Pengguna Akhir (*End-User Manual*) — PahaMIn

**Nama Produk:** PahaMIn (*Partner Belajar Mahasiswa Indonesia*)  
**Versi Aplikasi:** `v2.0.0` *(rilis/tag aplikasi)*\
**Baseline isi teknis:** kode repository `HEAD` `10e7d5d8a2fd1972d435f212adecf8160949afe6`\
**Versi Dokumen:** `2.1.2`\
**Terakhir Diperbarui:** `2026-12-29`  
**Status:** `Draft`  
**Dokumen kanonis:** Dokumen ini (`docs/panduan/USER_MANUAL.md`)\
**Sasaran Pembaca:** Pengguna Akhir (*Mahasiswa*) dan Rujukan Operasional Administrator Sistem (`/admin`)  
**Standar Acuan:** [SKPL PahaMIn](../requirements/SKPL.md) (`v2.4.1`), [DPPL PahaMIn](../design/DPPL.md) (`v2.4.2`), [RTM](../testing/traceability-matrix.md) (`v2.3.1`), dan [DUPL](../testing/DUPL.md) (`v2.6.3`)

---

## Struktur Manual dan Acuan W10

PDF materi W10 yang dilampirkan pengguna tersedia dan menjadi sumber primer audit isi bagian ini. Halaman 18–22 membedakan dokumentasi produk/sistem, target pembaca, lima area dokumentasi untuk formal release, dan waktu penyusunan User Manual. Halaman 21 menyatakan topik tersebut perlu dicakup secara menyeluruh, tetapi tidak harus menjadi lima dokumen terpisah.

| Area atau ketentuan W10 | Halaman W10 | Lokasi konten PahaMIn yang diperiksa |
|---|---:|---|
| Product Documentation dan pembedaan System Documentation | 18–19 | Manual §§1–6 menjelaskan produk dan cara penggunaan; detail desain sistem dirujuk ke [DPPL](../design/DPPL.md), sedangkan langkah setup/admin teknis dirujuk ke [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md). |
| End User dan System Administrator sebagai target pembaca | 20 | Manual ini ditujukan kepada mahasiswa; prosedur administrator diberi bagian khusus pada §7. |
| Functional Description of the Software | 21 | Gambaran produk, rute, fungsi utama, dan batas sistem pada §1; prosedur fitur pada §§3–6. |
| Installation Instructions | 21 | [README.md](../../README.md) dan [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md), dirujuk pada §2. |
| Introductory Manual | 21 | Akses, login, navigasi, dan sesi belajar pertama pada §2. |
| Reference Manual | 21 | Prosedur fitur dan pemecahan masalah pada §§3–6. |
| System Administrator's Guide | 21 | Fitur operasional `/admin` pada §7; setup dan operasi teknis pada [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md) §§1–3. |
| Waktu penyusunan User Manual | 22 | Status dokumen saat ini tetap `Draft`; repository tidak membuktikan bahwa seluruh pengembangan software telah selesai. |

> Pemetaan di atas memeriksa cakupan konten W10 pada manual dan dokumen yang dirujuk; pemetaan ini bukan bukti pengujian live. PDF W10 tersedia dan dapat digunakan sebagai sumber audit, termasuk untuk memeriksa kelima area pada halaman 21. PDF tersebut tidak memuat rubrik skor atau template penilaian khusus dosen, dan dokumen khusus itu belum diberikan; kesesuaian terhadap rubrik/template dosen berstatus **`NOT VERIFIABLE`** dan tidak diklaim lulus. W10 menyebut User Manual dibuat setelah pengembangan perangkat lunak selesai (halaman 22); status `Draft` dan bukti repository saat ini tidak membuktikan bahwa pengembangan PahaMIn telah selesai.

## Riwayat Revisi

| Versi Dokumen | Tanggal | Ringkasan | Dasar |
|---|---|---|---|
| `2.1.0` | `2026-12-29` | Menetapkan dokumen sebagai canonical master, mencatat keterbatasan materi W10, memperjelas risiko retry fallback, dan membedakan versi dokumen dari versi aplikasi/baseline isi teknis. | Koreksi terkendali pasca Stage 5; inspeksi source pada `HEAD` `10e7d5d8...` |
| `2.1.1` | `2026-12-29` | Mengganti catatan W10 berbasis PDF materi yang tersedia, memetakan lima area dokumentasi ke manual dan Runbook, serta membedakan ketentuan W10 dari rubrik/template khusus dosen yang belum tersedia. Status penyelesaian pengembangan tetap tidak diklaim. | Controlled correction berdasarkan PDF W10 lampiran pengguna dan verifikasi independen pasca Stage 5. |
| `2.1.2` | `2026-12-29` | Menegaskan PDF W10 sebagai sumber audit yang tersedia, ketentuan cakupan menyeluruh lima area halaman 21, dan status `NOT VERIFIABLE` untuk rubrik/template khusus dosen yang belum tersedia. Memisahkan pernyataan waktu penyusunan di halaman 22 dari status pengembangan PahaMIn yang tidak terbukti selesai. | Koreksi terkontrol berdasarkan PDF W10 lampiran pengguna dan pemeriksaan repository. |

---

## 1. Gambaran Umum & Batasan Sistem

**PahaMIn** adalah aplikasi web produktivitas akademik untuk mahasiswa yang menggabungkan **asisten belajar berbasis dokumen PDF** (*Retrieval-Augmented Generation* / RAG) dan **manajemen prioritas tugas berbasis Matriks Eisenhower** dalam satu ruang kerja privat.

### Peta Rute pada Baseline Kode HEAD (`10e7d5d8...`)

| Rute | Peran | Fungsi Utama |
|---|---|---|
| `/` | Publik | Halaman awal pengenalan fitur PahaMIn. |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Publik | Masuk akun (email/kata sandi atau OAuth), daftar akun baru, dan pemulihan kata sandi. |
| `/ruang-paham` | Mahasiswa | Asisten belajar PDF RAG, ringkasan materi, ekstraksi tugas/jadwal, dan mode komposer `Chat` \| `Tugas`. |
| `/matrix` | Mahasiswa | Matriks tugas Eisenhower 4 kuadran (`Do`, `Decide`, `Delegate`, `Delete`) dan rekomendasi prioritas AI. |
| `/mata-kuliah` | Mahasiswa | Pengelolaan periode semester dan daftar mata kuliah (kode & warna). |
| `/kalender` | Mahasiswa | Kalender akademik bulanan, agenda kuliah/UTS/UAS, integrasi tenggat tugas, dan deteksi kepadatan beban/ujian. |
| `/produktivitas` | Mahasiswa | Rekap ketepatan waktu pengerjaan tugas (WIB), distribusi kuadran, dan beban kerja mingguan. |
| `/riwayat-aktivitas` | Mahasiswa | Linimasa riwayat aktivitas belajar dan ekspor data portabel (**JSON** & **CSV**). |
| `/profile` | Mahasiswa | Biodata, info akademik, statistik aktivitas belajar + *streak* WIB, dan penghapusan akun mandiri permanen. |
| `/settings` (alias `/pengaturan`) | Mahasiswa | Preferensi tema, ukuran teks, bahasa, dan pengaturan notifikasi/pengingat tenggat. |
| `/pengaturan/chat` | Mahasiswa | Pemilihan gaya penjelasan AI (`Santai`, `Analogi`, `Step-by-step`). |
| `/bantuan` | Mahasiswa | FAQ dinamis, formulir laporkan bug, kirim *feedback*, dan riwayat kiriman. |
| `/maintenance` | Publik / Sistem | Halaman pemberitahuan saat sistem sedang dalam mode pemeliharaan oleh Administrator. |
| `/admin` | Administrator | Panel operasional khusus peran Admin (ringkasan & pemantauan, pengguna, umpan balik, pemeliharaan). |

### Batasan Sistem yang Perlu Diketahui
- **Format dan ukuran berkas:** Hanya mendukung berkas **PDF non-enkripsi** dengan ukuran maksimal **`5 MB`**.
- **Jumlah halaman dan isi teks:** Sistem memproses maksimal **`20 halaman`** per dokumen dan mensyaratkan minimal **`100 karakter`** teks terekstrak (PDF hasil pindai gambar tanpa lapisan teks tidak dapat diindeks).
- **Kuota dokumen:** Maksimal **`10 dokumen aktif`** per akun. Dokumen yang diarsipkan keluar dari kuota aktif sehingga Anda dapat menyimpan hingga batas gabungan **`30 dokumen`** (aktif + arsip).
- **Batas panjang input:** Pertanyaan chat dan uraian tugas natural maksimal **`1000 karakter`**, judul tugas **`150 karakter`**, bio profil **`120 karakter`**, dan laporan/umpan balik **`5–2000 karakter`**.
- **Batas laju permintaan (*Rate Limit*):** Maksimal **`20 permintaan/menit`** untuk tanya jawab (`/chat`) dan pemilahan tugas natural (`/tasks/parse`), serta **`5 permintaan/menit`** untuk pemrosesan PDF (`/documents/process`), buat ulang ringkasan (`/summary`), ekstraksi tugas (`/extract-tasks`), dan rekomendasi prioritas (`/tasks/recommend`).

---

## 2. Akses Aplikasi & Mulai Cepat (*Quick Start*)

### Prasyarat Pengguna Akhir
Gunakan peramban modern (Chrome, Edge, atau Firefox versi terkini) dan buka alamat aplikasi yang aktif (misalnya `http://127.0.0.1:3000` pada instalasi lokal atau pratinjau produksi seperti https://pahamin-web.vercel.app). Untuk panduan instalasi mandiri (11 migrasi SQL, 2 Edge Functions, Ollama/Gemini, dan variabel lingkungan), lihat [README.md](../../README.md) dan [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md).

### Langkah 1 — Membuka Aplikasi dan Masuk Akun
![Halaman awal publik PahaMIn](assets/landing-page.png)

1. Buka halaman utama (`/`). Klik **`Coba PahamIn`** atau **`Dapatkan gratis`** untuk menuju `/login` atau `/register`.
2. **Daftar akun baru (`/register`):** Isi **Nama Lengkap**, **Email**, dan **Password** (`8–72` karakter dengan minimal 1 huruf besar, 1 huruf kecil, dan 1 angka sesuai daftar periksa kekuatan sandi), lalu klik **`Daftar`**.
3. **Masuk akun (`/login`):** Masukkan email dan kata sandi, atau gunakan tombol sosial (**Google**, **GitHub**, **Discord**) bila diaktifkan pada penerapan Anda. Akun mahasiswa diarahkan ke `/ruang-paham`, sedangkan akun administrator terverifikasi diarahkan ke `/admin`.

### Langkah 2 — Mengenal Navigasi Utama
- **Sidebar Kiri (Desktop) / Panel Geser *Drawer* (Mobile):**
  - **`Notebook baru`** — Memulai sesi dokumen baru di `/ruang-paham`.
  - **`Ruang Paham`** (`/ruang-paham`) — Asisten belajar PDF RAG dan ringkasan materi.
  - **`Matriks Tugas`** (`/matrix`) — Pengelolaan tugas 4 kuadran Eisenhower.
  - **`Mata Kuliah`** (`/mata-kuliah`) — Pengelolaan semester dan daftar mata kuliah.
  - **`Kalender Akademik`** (`/kalender`) — Jadwal kuliah/ujian dan integrasi tenggat tugas.
  - **`Produktivitas`** (`/produktivitas`) — Statistik ketepatan waktu dan beban mingguan.
  - **`Riwayat & Ekspor`** (`/riwayat-aktivitas`) — Linimasa aktivitas dan unduh data JSON/CSV.
  - **Konfigurasi → `Chat`** (`/pengaturan/chat`) — Pengaturan gaya penjelasan AI.
  - **Daftar `Percakapan`** — Riwayat dokumen PDF Anda (tersedia tab **`Aktif`** | **`Arsip`** dan filter kategori **`Semua Kategori`**) beserta lencana status (`Siap`, `Memproses`, `Gagal`) dan tombol hapus.
  - **`Setelan & bantuan`** (`/settings`) — Preferensi tampilan, bahasa, notifikasi, dan akses pusat bantuan.
- **Header Atas:**
  - Tombol **`Buka menu navigasi`** (muncul pada layar sempit `< md`, termasuk lebar `360px`).
  - Ikon lonceng **`Notifikasi`** untuk melihat pengingat tenggat, *streak*, atau status dokumen, lengkap dengan tombol **`Tandai semua dibaca`**.
  - Menu profil di kanan atas berisi tautan **`Profil`**, **`Setelan & bantuan`**, dan **`Keluar`**.

### Langkah 3 — Sesi Belajar Pertama (3 Menit)
1. Buka `/ruang-paham` dan pastikan switch bawah berada di mode **`Chat`**.
2. Seret berkas PDF kuliah ke layar atau klik **`Add +`** untuk memilih berkas PDF (maks. `5 MB`, `20` halaman).
3. Tunggu hingga banner dokumen menampilkan status **`Siap untuk tanya jawab (N halaman terindeks)`**.
4. Klik **`Ringkas Materi`** untuk melihat ringkasan otomatis, atau ketik pertanyaan Anda di kotak **`Materi apa hari ini...`** lalu tekan **Kirim**.

---

## 3. Autentikasi, Privasi & Kedaulatan Data

### 3.1 Autentikasi & Proteksi Rute (`/login`, `/register`, `/forgot-password`, `/reset-password`)

![Halaman Login PahaMIn dengan OAuth Google, GitHub, dan Discord](assets/login-page.png)

- **Masuk (`/login`):** Menyediakan kolom `Email`, `Password` (dengan tombol lihat/sembunyikan sandi), opsi `Remember me`, tombol **`Login`**, tautan **`Forgot Password?`**, dan opsi OAuth (**Google**, **GitHub**, **Discord**) yang memproses sesi melalui `/auth/callback`. Pesan galat login dibuat netral agar tidak membocorkan apakah email terdaftar atau tidak.
- **Pemulihan Kata Sandi (`/forgot-password` → `/reset-password`):** Masukkan email terdaftar untuk menerima tautan atur ulang kata sandi (jeda kirim ulang `60 detik`), lalu tetapkan kata sandi baru yang memenuhi aturan kekuatan sandi di `/reset-password`.
- **Proteksi Rute:** Mengakses rute privat (`/ruang-paham`, `/matrix`, `/mata-kuliah`, `/kalender`, `/produktivitas`, `/riwayat-aktivitas`, `/profile`, `/settings`, `/pengaturan`, `/pengaturan/chat`, `/bantuan`) tanpa sesi aktif otomatis dialihkan ke `/login?next=<rute_asal>` dengan validasi jalur internal yang aman.
- **Mode Pemeliharaan (`/maintenance`):** Apabila Administrator mengaktifkan mode pemeliharaan, pengguna mahasiswa otomatis diarahkan ke halaman **`Sedang Dalam Pemeliharaan`** (`/maintenance`) yang menampilkan pesan pemeliharaan dari Administrator, tombol **`Muat ulang`** untuk mengecek apakah layanan sudah kembali normal, serta tautan **`Masuk sebagai admin`** khusus pengelola. Jika pemeliharaan tidak aktif, mengakses `/maintenance` otomatis kembali ke `/`.

### 3.2 Privasi Pemrosesan AI: Mode Lokal Ollama vs Cloud AI (`BR-20`)
Di bagian atas area kerja `/ruang-paham`, lencana mode AI menunjukkan secara transparan bagaimana materi Anda diproses:
- **`Mode Lokal Tanpa Kirim Keluar · <model>` (Ollama Lokal — Bawaan):** Teks PDF, indeks vektor, dan pertanyaan diproses sepenuhnya di server/perangkat lokal tanpa dikirim ke penyedia AI pihak ketiga.
- **`Mode Cloud Terenkripsi · <model>` (Google Gemini — Alternatif Cloud):** Sebelum dokumen atau pertanyaan pertama dikirim ke layanan AI *cloud*, sistem menampilkan dialog **`Persetujuan Pemrosesan AI Cloud`** (`BR-20`). Anda perlu menekan **`Setuju & Lanjutkan`** untuk memberikan persetujuan eksplisit, atau **`Batal`** jika tidak ingin mengirim potongan teks ke layanan *cloud*.

### 3.3 Riwayat Aktivitas & Ekspor Data Portabel (`/riwayat-aktivitas`)

![Halaman Riwayat Aktivitas dan Ekspor Data Portabel JSON/CSV](assets/riwayat-aktivitas.png)

Halaman **`Riwayat Aktivitas & Ekspor Data`** memberi Anda kendali penuh atas jejak data belajar Anda:
1. **Ringkasan & Ekspor Data Portabel:** Menampilkan jumlah `tugas`, `agenda`, `dokumen`, dan `matkul` yang tersimpan pada akun Anda.
   - Klik **`Unduh JSON`** untuk menyimpan seluruh bundel data terstruktur (`pahamin-export-YYYY-MM-DD.json`).
   - Klik **`Unduh CSV`** untuk menyimpan data dalam format tabel spreadsheet (`pahamin-export-YYYY-MM-DD.csv`).
2. **Linimasa Riwayat Aktivitas:** Menampilkan catatan aktivitas belajar Anda dengan stempel waktu WIB (`Asia/Jakarta`), dilengkapi tombol filter entitas: **`Semua`**, **`Tugas`**, **`Dokumen`**, dan **`Agenda`**.

### 3.4 Penghapusan Akun Mandiri Permanen (`/profile`)
Anda dapat menghapus akun beserta seluruh data pribadi kapan saja tanpa perlu menghubungi administrator:
1. Buka halaman **`/profile`** lalu klik tombol **`Hapus Akun Permanen`**.
2. Pada dialog konfirmasi **`Hapus Akun Secara Permanen?`**, ketik frasa persis **`HAPUS AKUN`** lalu konfirmasi.
3. Layanan terisolasi (`hapus-akun-mandiri`) akan menghapus profil, tugas matriks, agenda, dokumen PDF beserta berkas di Storage, potongan indeks, riwayat percakapan, serta akun autentikasi Anda secara permanen, lalu mengarahkan kembali ke `/login`. Tindakan ini tidak dapat dibatalkan.

---

## 4. Ruang Paham — Asisten Belajar PDF RAG (`/ruang-paham`)

![Tampilan awal Ruang Paham v2.0.0 dengan navigasi lengkap, switch Chat/Tugas, dan lencana mode AI](assets/ruang-paham-beranda.jpg)

### 4.1 Mengunggah, Mengelompokkan, Mengarsipkan & Memperbarui Versi PDF
1. Klik **`Notebook baru`** di sidebar untuk membuka layar awal **`Sederhanakan Materimu`**.
2. Unggah PDF lewat tombol **`Add +`** atau seret dan lepaskan berkas ke layar hingga muncul indikator **`Lepaskan file PDF di sini untuk diunggah (maks. 5 MB)`**.
3. **Banner Status Dokumen:**
   - **`Menunggu pemrosesan dokumen.`** (tersedia tombol **`Proses sekarang`**).
   - **`Sedang mengekstrak teks dan membuat embedding RAG...`** saat server mengekstrak teks dan membuat indeks vektor.
   - Status gagal disertai pesan penyebab dan tombol **`Coba lagi`**.
   - **`Siap untuk tanya jawab (N halaman terindeks)`** saat dokumen siap dipakai.
4. **Kontrol Metadata, Filter Percakapan, Versi & Arsip Dokumen (`P2`):**

   ![Filter tab Aktif/Arsip dan kategori dokumen pada daftar Percakapan di sidebar](assets/sidebar-filter-percakapan.png)

   - **Lencana Versi (`v1`, `v2`, ...):** Menunjukkan versi aktif dokumen saat ini.
   - **Kategori Akademik & Mata Kuliah:** Pilih kategori (**`Materi Kuliah`**, **`Silabus / RPS`**, **`Referensi / Jurnal`**, atau **`Lembar Tugas`**) dan tautkan ke mata kuliah dari `/mata-kuliah`. Anda dapat menyaring daftar dokumen di sidebar melalui tab **`Aktif`** | **`Arsip`** dan dropdown **`Semua Kategori`**.
   - **`Perbarui Versi`:** Mengunggah revisi PDF baru untuk dokumen yang sama (versi naik otomatis dan indeks RAG diperbarui ulang) sambil mempertahankan kejelasan riwayat percakapan versi sebelumnya.
   - **`Arsipkan` / `Pulihkan`:** Dokumen yang diarsipkan keluar dari batas **`10 dokumen aktif`** (tetap tersimpan hingga batas total **`30 dokumen`**) dan dapat dipulihkan kembali kapan saja selama kuota aktif belum penuh.

### 4.2 Ringkas Materi (`Ringkas Materi` & *Auto-Collapse*)

![Tampilan Ruang Paham dengan pil gaya dan kartu Ringkasan Materi](assets/ruang-paham-ringkasan.png)
- Klik **`Ringkas Materi`** pada dokumen yang sudah siap untuk menghasilkan ringkasan terstruktur dan poin-poin inti (`Baru dibuat` pada generasi pertama; `Tersimpan` saat dimuat ulang dari cache).
- Klik **`Buat Ulang Ringkasan`** bila ingin menyusun ulang ringkasan (mengikuti batas laju `5/menit`).
- Saat Anda mulai mengirim pertanyaan chat, panel ringkasan **menutup otomatis (*auto-collapse*)** agar area chat tetap lega. Klik **`Lihat Ringkasan`** / **`Tutup`** kapan saja untuk membuka atau menutupnya kembali.

### 4.3 Tanya Jawab RAG, 3 Gaya Penjelasan, Sitasi Halaman & Anti-Halusinasi

![Jawaban RAG lengkap dengan sitasi halaman sumber](../qa/assets/screenshot_1_rag_chat_sitasi.png)

- **3 Gaya Penjelasan:** Pilih **`Santai`**, **`Analogi`**, atau **`Step-by-step`** melalui pil gaya di Ruang Paham atau halaman **`/pengaturan/chat`**.
- **Bertanya:** Gunakan tombol *quick prompt* pada dokumen baru atau ketik pertanyaan di kolom **`Materi apa hari ini...`** (maks. `1000` karakter). *(Catatan: tombol mikrofon dikte suara bersifat eksperimental pada browser yang mendukung Web Speech API dan di luar cakupan penuh rilis ini; gunakan ketik teks sebagai jalur utama.)*
- **Sitasi Sumber:** Jawaban yang relevan menampilkan pil seperti **`Halaman 1`**, **`Halaman 2`** lengkap dengan cuplikan konteks saat diarahkan kursor (*hover*), serta tombol salin dan buat ulang jawaban.

![Penolakan aman Di luar cakupan materi pada pertanyaan luar dokumen](../qa/assets/screenshot_2_insufficient_context.png)

- **Pengaman Anti-Halusinasi:** Jika pertanyaan tidak dibahas dalam isi PDF (di bawah ambang kemiripan semantik terkalibrasi `0,65` dan tidak cocok kata kunci), sistem menampilkan lencana **`Di luar cakupan materi`** dengan pesan baku:
  > *"Informasi tersebut tidak ditemukan dalam materi."*

### 4.4 Ekstrak Tugas & Jadwal dari PDF (*Human-in-the-Loop*)
Pada dokumen berstatus siap (dan tidak diarsipkan), klik tombol **`Ekstrak Tugas & Jadwal`** di bilah kontrol dokumen:
1. Sistem memindai isi PDF (seperti silabus atau RPS) untuk menemukan daftar tugas dan jadwal penting (maksimal `20` item per ekstraksi).
2. Seluruh hasil tampil sebagai **draf tinjauan (*Human-in-the-Loop*)** — Anda dapat menyunting judul, memilih kuadran, menyesuaikan tenggat, atau menghapus item yang tidak diperlukan sebelum menyimpannya ke `/matrix`.

### 4.5 Mode Komposer `Chat` | `Tugas` dan Catatan Perilaku *Fallback* Lokal

![Riwayat chat Ruang Paham tetap tersimpan setelah dimuat ulang](../qa/assets/screenshot_3_pesan_chat_reloaded.png)

- Alihkan switch di bawah kotak input ke mode **`Tugas`** untuk mengetik rencana kegiatan secara natural (mis. *"Kuis basis data Jumat dan presentasi kelompok minggu depan"*), lalu klik **`Susun`**.
- Tinjau daftar **`Hasil pemilahan`** (ubah judul, kuadran, atau tenggat) lalu klik **`Simpan semua`** untuk mengirimkannya ke `/matrix`.
- **Catatan Perilaku *Fallback* Lokal:**
  - Apabila layanan AI backend sedang luring atau tidak tersedia saat memilah kalimat natural, sistem otomatis beralih ke pemilah lokal dengan penanda **`Mode lokal`**.
  - Pada implementasi yang diperiksa, FastAPI belum mendefinisikan endpoint konfirmasi massal `POST /tasks/confirm`; fallback klien menyimpan tugas secara berurutan. Ini adalah hasil inspeksi kode, bukan hasil verifikasi server *live*. Jika satu item gagal, aplikasi menyisakan item gagal sebagai draf, sedangkan sebagian item sebelumnya mungkin sudah tersimpan. Jika terjadi pembatalan atau exception di tengah proses, daftar draf penuh dapat tetap terlihat meskipun sebagian tugas telah tersimpan; jalur fallback tidak menjamin retry idempoten. **Sebelum mencoba lagi, periksa `/matrix` untuk memastikan item mana yang sudah ada; retry dapat membuat duplikat.**

---

## 5. Matriks Eisenhower, Mata Kuliah & Kalender Akademik

### 5.1 Matriks Tugas Eisenhower (`/matrix`)

![Halaman Matriks Tugas Eisenhower 4 Kuadran v2.0.0 dengan filter Arsip, tombol Saran AI, dan composer natural](assets/matrix-eisenhower-v2.jpg)

| Kuadran | Label di UI | Subjudul Prioritas | Penggunaan yang Disarankan |
|---|---|---|---|
| **Q1** | **`Do`** | `URGENT & IMPORTANT` | Mendesak dan penting — kerjakan segera (deadline dekat, kuis besok). |
| **Q2** | **`Decide`** | `IMPORTANT, NOT URGENT` | Penting tetapi tidak mendesak — jadwalkan rutin (skripsi, persiapan UTS). |
| **Q3** | **`Delegate`** | `URGENT, NOT IMPORTANT` | Mendesak tetapi berdampak kecil — selesaikan cepat atau delegasikan. |
| **Q4** | **`Delete`** | `NEITHER` | Tidak mendesak dan tidak penting — evaluasi atau eliminasi. |

#### Fitur & Cara Menggunakan `/matrix`
1. **Pencarian & Filter Toolbar:**
   - Gunakan kotak **`Cari tugas...`**, filter status (`TODO`, `IN_PROGRESS`, `DONE`, `ARCHIVED` melalui tab filter), serta filter **Mata Kuliah** untuk memfokuskan daftar tugas tanpa mengubah posisi kuadran.
2. **Menambah Tugas (Bahasa Natural atau Manual):**
   - **Bahasa Natural:** Ketik satu atau beberapa kegiatan di kolom komposer bawah, lalu klik **`Susun`** untuk meninjau draf sebelum disimpan.
   - **Tambah Manual & Kalender Klik Tenggat:**

   ![Modal Tambah Tugas Manual dengan Jendela Kalender Klik Tenggat](assets/matrix-kalender-tenggat.png)

   - Klik tombol **`Tambah manual`** untuk mengisi **Judul tugas** (maks. `150` karakter), **Kuadran**, **Tenggat** (melalui kalender klik interaktif dengan pintasan **`Hari ini`**, **`Besok`**, **`+7 Hari`**; jika memilih tanggal lampau, sistem meminta konfirmasi eksplisit), **Mata Kuliah**, **Tautan Dokumen PDF**, **Estimasi Durasi (menit)**, **Prasyarat Tugas**, serta **Pengulangan Tugas** (`P2`).
3. **Pindah Kuadran (*Drag-and-Drop* & Papan Ketik):**
   - Seret kartu tugas menggunakan pegangan **`Seret tugas ...`** ke kuadran tujuan. Sistem memperbarui tampilan secara instan (*Optimistic UI*) dan menyelaraskan nilai `mendesak`/`penting` secara otomatis (`BR-01`), dengan perlindungan penguncian optimistis (*Optimistic Locking*, `BR-21`) agar suntingan paralel tidak saling menimpa diam-diam.
   - Pada perangkat non-seret atau pengguna papan ketik, klik tombol **`Edit ...`** pada kartu tugas untuk mengganti kuadran atau status.
4. **Penanda `Terlambat`, Prasyarat Tugas & *Override* (`P2`):**
   - Tugas aktif yang melewati tenggat (berbasis hari ini WIB) menampilkan penanda non-warna **`Terlambat`**; tugas terlambat di kuadran `Decide` menampilkan saran untuk dinaikkan ke kuadran `Do` (tetap memerlukan konfirmasi Anda).
   - Tugas yang memiliki **Prasyarat Tugas** yang belum selesai akan ditandai terblokir. Jika Anda tetap ingin menandainya selesai, sistem menampilkan dialog konfirmasi ***override* prasyarat** sebelum melanjutkan.
5. **Rekomendasi Prioritas & Urutan Pengerjaan AI (`P2`):**
   - Klik tombol **`Saran AI`** di kanan atas toolbar `/matrix` untuk membuka dialog **`Rekomendasi Prioritas & Urutan Pengerjaan`**.
   - Sistem menganalisis hingga `50` tugas aktif beserta jadwal ujian mendatang (maks. `30` agenda ujian), lalu menyajikan saran urutan & kuadran secara **draf (HITL)**. Perubahan kuadran hanya diterapkan pada item yang Anda centang dan setujui. Jika layanan AI tidak tersedia, sistem dapat menggunakan rekomendasi heuristik lokal dengan keterangan sumber yang jelas.

### 5.2 Semester & Mata Kuliah (`/mata-kuliah`)

![Halaman Semester dan Mata Kuliah dengan bagian Periode Semester dan Daftar Mata Kuliah](assets/mata-kuliah.png)

Halaman **`Semester & Mata Kuliah`** membantu Anda mengelompokkan tugas (`/matrix`), agenda (`/kalender`), dan dokumen PDF (`/ruang-paham`) berdasarkan struktur akademik per semester.

#### A. Mengelola Periode Semester (`Periode Semester`)
1. Klik **`Tambah Semester`** untuk membuka formulir semester baru.
2. Isi **`Nama Semester`** (mis. *"Ganjil 2026/2027"*), pilih **`Tanggal Mulai`**, dan pilih **`Tanggal Selesai`** melalui pemilih tanggal, lalu klik **`Simpan`**.
3. Setiap kartu semester menampilkan lencana status **`Aktif`** atau **`Diarsipkan`** beserta rentang tanggalnya:
   - Klik **`Arsipkan`** / **`Aktifkan`** untuk mengubah status keaktifan semester (semester arsip disembunyikan dari filter default agar ruang kerja tetap fokus).
   - Klik ikon pensil (**`Edit semester ...`**) untuk memperbarui nama atau rentang tanggal, lalu klik **`Perbarui`**.
   - Klik ikon tempat sampah (**`Hapus semester ...`**) dan konfirmasi **`Hapus`**. Mata kuliah di dalam semester yang dihapus tidak ikut terhapus, melainkan otomatis disimpan sebagai mata kuliah umum (*tanpa semester*).

#### B. Mengelola Daftar Mata Kuliah (`Daftar Mata Kuliah`)
1. Gunakan dropdown filter di kanan atas untuk menyaring tampilan: **`Semester Aktif & Umum`** (bawaan), **`Semua Semester`**, **`Tanpa Semester`**, atau pilih nama semester tertentu.
2. Klik **`Tambah Mata Kuliah`** lalu lengkapi formulir:
   - **`Nama Mata Kuliah`** (wajib, mis. *"Struktur Data & Algoritma"*).
   - **`Kode (Opsional)`** (mis. *"IF-201"*).
   - **`Periode Semester`**: pilih semester aktif atau **`Umum (tanpa semester)`**.
   - **`Ikon Non-Warna`** dan **Pemilih Warna**: pilih ikon serta warna lencana; periksa tampilannya pada bagian **`Pratinjau`** sebelum menekan **`Simpan`**.
3. Gunakan ikon pensil (**`Edit mata kuliah ...`**) untuk menyunting, atau ikon tempat sampah (**`Hapus mata kuliah ...`**) untuk menghapus. Menghapus mata kuliah tidak menghapus tugas maupun dokumen PDF terkait (hanya melepaskan tautannya). *(Catatan: pencatatan jadwal perkuliahan dan ujian dilakukan di halaman `/kalender`, sedangkan jumlah SKS tidak disimpan pada versi ini.)*

### 5.3 Kalender Akademik & Deteksi Kepadatan Ujian (`/kalender`)

![Halaman Kalender Akademik bulanan WIB dengan tombol Tambah Agenda dan panel Detail harian](assets/kalender-akademik.png)

Halaman **`Kalender Akademik`** menyatukan agenda perkuliahan/ujian dan tenggat tugas aktif dalam tampilan grid bulanan (`Sen`–`Min`) berbasis zona waktu **WIB (`Asia/Jakarta`)**.

#### A. Menjelajah Kalender & Menambah Agenda
1. Gunakan tombol **`Hari ini`** atau panah **`Bulan sebelumnya`** / **`Bulan berikutnya`** untuk berpindah bulan. Setiap sel tanggal menampilkan ringkasan jumlah agenda (**`N agd`**) dan tenggat tugas aktif (**`N tgs`**).
2. Klik tombol **`Tambah Agenda`** di kanan atas (atau **`+ Agenda`** pada panel detail harian) untuk membuka dialog **`Tambah Agenda Akademik`**, lalu isi:
   - **`Judul Agenda`** (wajib, maks. `150` karakter, mis. *"UTS Basis Data"*).
   - **`Jenis Agenda`**: pilih salah satu dari **`Kuliah`**, **`UTS`**, **`UAS`**, atau **`Kegiatan Akademik`**.
   - **`Mata Kuliah`**: pilih mata kuliah terkait atau **`Umum / Tanpa Matkul`**.
   - **`Mulai (WIB)`** dan **`Selesai (WIB)`**: tentukan tanggal dan jam agenda (waktu selesai harus sama dengan atau setelah waktu mulai).
3. Klik **`Tambah Agenda`** untuk menyimpan.

#### B. Panel Detail Harian (`Detail YYYY-MM-DD`) & Integrasi Tenggat Tugas
- Klik tanggal mana saja pada grid kalender untuk melihat rincian hari tersebut pada panel **`Detail`** di sisi kanan:
  - **Daftar Agenda:** menampilkan lencana jenis agenda, judul, jam mulai–selesai (WIB), dan nama mata kuliah. Tersedia ikon pensil (**`Ubah ...`**) untuk menyunting dan ikon tempat sampah (**`Hapus ...`**) untuk menghapus.
  - **Daftar Tenggat Tugas:** menampilkan seluruh tugas non-arsip dari `/matrix` yang jatuh tempo pada tanggal tersebut beserta status `(Selesai)` dan estimasi durasi (menit) jika diisi.

#### C. Deteksi Kepadatan Beban & Konflik Ujian (`P2`)
Sistem secara otomatis memindai tumpukan tugas aktif (`TODO` / `IN_PROGRESS`) dan jadwal ujian bertipe **`UTS`** atau **`UAS`**, lalu menandai sel tanggal dengan ikon peringatan segitiga kuning (`AlertTriangle`) beserta kotak peringatan di panel detail harian:
- **`Beban Padat (N tugas)`:** muncul jika terdapat **`≥ 3` tugas aktif** bertenggat pada tanggal yang sama.
- **`Dekat Jadwal Ujian`:** muncul jika terdapat minimal `1` tugas aktif pada tanggal yang bersamaan dengan atau **`1–2` hari sebelum** jadwal **`UTS`** / **`UAS`**.
- **`Padat & Dekat Ujian (N tugas)`:** muncul apabila kepadatan tugas (`≥ 3`) dan kedekatan jadwal ujian terjadi bersamaan.

---

## 6. Produktivitas, Profil, Pengaturan & Pusat Bantuan

### 6.1 Rekap Produktivitas (`/produktivitas`)

![Halaman Rekap Produktivitas dengan 4 kartu metrik WIB, Distribusi Kuadran Eisenhower, dan Analisis Beban Tugas Mingguan](assets/produktivitas.png)

Halaman **`Rekap Produktivitas`** memvisualisasikan kinerja pengerjaan tugas Anda berbasis zona waktu **WIB (`Asia/Jakarta`)**:
- **Filter:** Saring rekap berdasarkan **Semester** (`Semua Semester` atau semester tertentu) dan rentang waktu (**`7 Hari`**, **`30 Hari`**, atau **`Semua`**).
- **4 Kartu Metrik Utama:** **`Selesai Tepat Waktu`**, **`Selesai Terlambat`**, **`Rasio Tepat Waktu`** (`%`), dan **`Aktif Terlambat Saat Ini`**.
- **`Distribusi Kuadran Eisenhower`:** Grafik batang horizontal yang menunjukkan proporsi tugas aktif dan selesai di setiap kuadran (`Do`, `Decide`, `Delegate`, `Delete`).
- **`Analisis Beban Tugas Mingguan (7 Hari)`:**
  - Menampilkan rentang 7 hari ke depan (WIB), banner peringatan otomatis (**`Beban Minggu Ini Padat`** atau **`Mendekati Jadwal Ujian (UTS/UAS)`**) bila beban padat atau bersamaan dengan jadwal ujian.
  - Menyajikan 3 ringkasan angka (**`Tugas Aktif 7 Hari`**, **`Total Estimasi Durasi`**, dan **`Belum Ada Estimasi`**) serta rincian **`Beban per Kuadran`** dan **`Beban per Mata Kuliah`**.

### 6.2 Profil & Statistik Aktivitas Belajar (`/profile`)

![Halaman Profil dan statistik streak belajar](../qa/assets/screenshot_4_profil_streak.png)

Di halaman **`Edit Profil`** (`/profile`), Anda dapat:
- Memperbarui **`Identitas`** (`Nama Lengkap`, `Username`, `Nomor Telepon`, dan `Bio` maks. `120` karakter; `Email` dikunci mengikuti akun autentikasi).
- Memperbarui **`Info Akademik`** (`Institusi / Universitas`, `Jurusan / Program Studi`, `Semester / Tingkat`, dan `Kota / Domisili`), lalu menekan **`Simpan Perubahan`**.
- Memantau kartu **`Aktivitas Belajar`**: jumlah **`File diunggah`** (berstatus siap), **`Tugas dikerjakan`**, jumlah pertanyaan chat, serta penghitung **`{streak} streak belajar!`** (dihitung harian berdasarkan zona waktu WIB `Asia/Jakarta`).
- Mengakhiri sesi lewat **`Keluar dari Akun`** atau menghapus akun secara permanen lewat **`Hapus Akun Permanen`** (lihat §3.4).

### 6.3 Gaya Penjelasan AI, Setelan Preferensi & Pusat Bantuan

#### A. Pengaturan Gaya Penjelasan Chat (`/pengaturan/chat`)

![Halaman Pengaturan Gaya Penjelasan Chat di /pengaturan/chat](assets/pengaturan-chat.png)

Pilih salah satu dari tiga gaya penyampaian jawaban AI: **`Santai`**, **`Analogi`**, atau **`Step-by-step`**. Pilihan tersimpan otomatis ke profil Anda dan langsung diterapkan pada sesi Ruang Paham berikutnya.

#### B. Setelan Preferensi (`/settings` atau `/pengaturan`)

![Halaman Setelan dan Bantuan dalam tema Gelap (Dark)](assets/settings-tema-dark.jpg)

- **`Tema`**: **`Terang (Light)`**, **`Gelap (Dark)`**, atau **`Ikuti Sistem`**.
- **`Ukuran Teks`**: **`Kecil`**, **`Normal`**, atau **`Besar`** (diterapkan sebelum render agar tampilan stabil).
- **`Bahasa`**: **`Bahasa Indonesia`** atau **`English (Preview)`** *(catatan: terjemahan Bahasa Inggris saat ini mencakup navigasi utama dan modul inti tertentu; sebagian teks sekunder masih berbahasa Indonesia)*.
- **`Preferensi Notifikasi`**:
  - **`Pengingat Tugas`** (`Aktif` / `Mati`): mengaktifkan pengingat untuk tugas pada kuadran `Do` dan `Decide`. Saat aktif, Anda dapat memilih **`Ambang Pengingat Tenggat`** antara **`1` hingga `7` hari sebelum tenggat**.
  - **Pengingat *Streak***: mengaktifkan pengingat menjaga rangkaian belajar harian.
  - Seluruh notifikasi aktif muncul pada ikon lonceng **`Notifikasi`** di header atas (ditandai titik merah bila ada yang belum dibaca); klik item untuk menandainya sudah dibaca atau klik **`Tandai semua dibaca`**.

  ![Panel Notifikasi Header menampilkan pengingat Jaga Streak Hari Ini dan tombol Tandai semua dibaca](assets/panel-notifikasi.png)

- Tautan **`FAQ, Bug & Feedback`** mengarahkan ke **`/bantuan`**.

#### C. Pusat Bantuan (`/bantuan`)

![Halaman Pusat Bantuan dengan tab FAQ, Laporkan Bug, dan Kirim Feedback](assets/bantuan-faq.png)

- **`FAQ`**: Akordion tanya jawab cepat yang menyesuaikan informasi mode AI aktif (Lokal vs Cloud), batas PDF, ambang kemiripan `0,65`, aturan Matriks Eisenhower, dan privasi RLS.
- **`Laporkan Bug`** & **`Kirim Feedback`**: Kirim laporan atau saran (`5–2000` karakter) dan pantau status penanganannya pada daftar riwayat kiriman Anda.

### 6.4 Tampilan Mobile (`360px`), Tema Gelap & Kontrol Papan Ketik

![Tampilan mobile 360px dengan tema gelap di Ruang Paham](../qa/assets/screenshot_5_sprint3_360px_dark_ui.png)

- **Responsif `360px`:** Sidebar berubah menjadi panel geser (*drawer*), 4 kuadran Matriks tersusun 1 kolom vertikal, dan navigasi utama dirancang bebas *scroll* horizontal. Tekan **`Buka menu navigasi`** untuk membuka menu atau **`Esc`** untuk menutup *drawer* dan dialog.
- **Navigasi Papan Ketik:** Tautan sidebar, komposer, pemilih kuadran, kalender klik, dialog sunting/hapus, akordion FAQ, dan menu profil mendukung navigasi **`Tab`** / **`Shift+Tab`**, **`Enter`**, dan **`Space`**.

### 6.5 Referensi Pesan Galat PDF & Pemecahan Masalah

| Kode Internal | Pesan di Aplikasi | Penyebab Utama | Langkah Penyelesaian |
|---|---|---|---|
| `INVALID_PDF` / `CORRUPT` | `"Berkas PDF tidak valid atau rusak."` | Berkas bukan PDF asli atau rusak. | Ekspor ulang materi ke PDF dari dokumen sumber lalu unggah kembali. |
| `ENCRYPTED` | `"Berkas PDF terenkripsi dan tidak dapat diproses."` | PDF terkunci kata sandi. | Hapus proteksi kata sandi atau cetak ulang ke PDF tanpa enkripsi. |
| `EMPTY` | `"Berkas PDF tidak memiliki halaman."` | Dokumen PDF memiliki `0` halaman. | Periksa ulang berkas sebelum mengunggah. |
| `NO_TEXT` | `"Dokumen tidak memiliki cukup teks (kemungkinan hasil pindai)."` | PDF berupa gambar pindai dengan teks terekstrak `< 100` karakter. | Jalankan OCR pada PDF agar teks terbaca, lalu unggah ulang. |
| `FILE_TOO_LARGE` | `"Ukuran berkas PDF melebihi batas 5 MB."` | Ukuran berkas melebihi `5 MB`. | Kompres PDF atau pecah per bab (≤ `5 MB` dan ≤ `20` halaman). |
| `TIMEOUT` | `"Pemrosesan dokumen melewati batas waktu. Silakan coba lagi."` | Proses ekstraksi/embedding melebihi batas waktu. | Pastikan beban perangkat/layanan AI stabil, lalu klik **`Coba lagi`**. |
| `UPSTREAM_UNAVAILABLE` | `"Layanan AI lokal atau penyimpanan sedang tidak tersedia."` | Layanan Ollama, Gemini, atau FastAPI belum aktif. | Pastikan layanan backend AI dan penyimpanan sedang berjalan. |
| `QUOTA_EXCEEDED` | `"Batas maksimal 10 dokumen per akun telah tercapai."` | Akun sudah memiliki `10` dokumen aktif (atau batas gabungan `30` dokumen tercapai). | Arsipkan dokumen lama agar kuota aktif longgar, atau hapus dokumen yang tidak diperlukan lewat sidebar `Percakapan`. |

### 6.6 Pertanyaan Umum (*FAQ*)
1. **Apakah isi PDF saya dapat dilihat mahasiswa lain?**  
   Tidak. Seluruh berkas PDF di Supabase Storage (`dokumen-pdf`), indeks potongan RAG, riwayat chat, tugas, agenda, preferensi, dan laporan dilindungi kebijakan *Row-Level Security* (RLS) agar hanya pemilik akun yang dapat mengakses datanya.
2. **Mengapa jawaban Ruang Paham muncul `Di luar cakupan materi`?**  
   Ruang Paham menjaga keakuratan akademik (*grounding*) dengan ambang kemiripan semantik `0,65` disertai pencocokan kata kunci. Jika pertanyaan memang tidak dibahas pada `20` halaman pertama PDF aktif, asisten menolak mengarang jawaban.
3. **Bagaimana cara membuka kembali ringkasan materi setelah mulai chatting?**  
   Ringkasan menutup otomatis saat chat dimulai agar ruang percakapan tetap lega. Klik tombol **`Lihat Ringkasan`** pada banner dokumen untuk membukanya kembali kapan saja.

---

## 7. Panduan Khusus Peran Administrator (`/admin`)

Bagian ini ditujukan khusus bagi **Administrator Sistem** yang mengelola operasional PahaMIn. Mahasiswa biasa tidak memiliki akses ke rute `/admin`.

### 7.1 Cara Masuk Panel `/admin`
- Masuk melalui halaman **`/login`** (atau langsung ke `/admin`) menggunakan akun email yang terdaftar pada variabel lingkungan `PAHAMIN_ADMIN_EMAIL` sekaligus memiliki hak `akses_admin()` di basis data Supabase.
- Setelah terverifikasi, sistem otomatis mengarahkan Administrator ke panel **`/admin`** dengan *cookie* sesi khusus (`httpOnly`, `sameSite=strict`) dan pembatas laju login (`5` percobaan per `15` menit per IP). Pintasan tersembunyi klik logo tidak lagi digunakan pada `v2.0.0`.

### 7.2 Menu & Fitur Panel Operasional `/admin`

![Panel Admin Ringkasan dan Pemantauan Sistem](../qa/assets/v2_admin_ringkasan.png)

1. **Ringkasan & Pemantauan (`menu=ringkasan`):**
   - Menampilkan metrik agregat pengguna, dokumen, tugas, dan laporan umpan balik.
   - Menampilkan panel **Pemantauan Sistem (`AdminMonitoring`)** (kesehatan layanan, rasio RAG, dan aktivitas operasional) serta informasi batas model AI aktif (`LlmLimits` dari `GET /llm/limits`).

![Panel Admin Manajemen Pengguna](../qa/assets/v2_admin_pengguna.png)

2. **Manajemen Pengguna (`menu=pengguna`):**
   - Pencarian dan paginasi daftar pengguna terdaftar (`20` baris/halaman).
   - Menambah atau menghapus akun pengguna melalui Supabase Edge Function terisolasi (`admin-pengguna`) tanpa mengekspos `SUPABASE_SERVICE_ROLE_KEY` ke aplikasi web atau FastAPI.

![Panel Admin Moderasi Umpan Balik](../qa/assets/v2_admin_umpan_balik.png)

3. **Moderasi Umpan Balik (`menu=umpan_balik`):**
   - Menyaring laporan bug dan *feedback* dari mahasiswa berdasarkan kata kunci, jenis, atau tanggal, serta memperbarui status penanganan laporan.

4. **Pemeliharaan Sistem (`menu=pemeliharaan`):**
   - Mengaktifkan atau menonaktifkan mode **`/maintenance`** beserta pesan pemberitahuan bagi pengguna (`pengaturan_sistem`). Administrator tetap dapat mengakses `/admin` selama mode pemeliharaan aktif.

### 7.3 Rujukan Teknis Administrasi & Jaminan Mutu

| Area Operasional | Tanggung Jawab Utama | Rujukan Teknis |
|---|---|---|
| **Basis Data & Edge Functions** | Menerapkan **11 migrasi SQL** (`202611180001` s.d. `202612270001`), menerapkan **2 Edge Functions** (`admin-pengguna`, `hapus-akun-mandiri`), memastikan bucket privat `dokumen-pdf`, dan memelihara kebijakan RLS pada `14` tabel `public`. | [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md), [DPPL.md](../design/DPPL.md), [verifikasi_crud_dan_rls.sql](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) |
| **Konfigurasi Lingkungan (`.env`)** | Mengatur `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `FASTAPI_URL`, dan `PAHAMIN_ADMIN_EMAIL` di `web/.env.local`; serta `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET`, `AI_PROVIDER` (`ollama`/`gemini`), `LLM_CONTEXT_TOKENS` (`4096`), dan `ENABLE_DOCS` (`false`) di `api/.env` tanpa `SUPABASE_SERVICE_ROLE_KEY`. | [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md), [deployment-design.md](../design/deployment-design.md) |
| **Status Pengujian & Audit** | Status keterlacakan kebutuhan, hasil uji otomatis lokal, serta daftar item yang berstatus `Pending Live Verification` / `NOT RUN` (termasuk UAT *live* fitur `P2`, uji isolasi 2 akun `14` tabel, dan verifikasi *live* jalur *fallback* `FR-TASK-13`) dirujuk secara otoritatif pada **RTM** dan **DUPL**. | [RTM](../testing/traceability-matrix.md), [DUPL.md](../testing/DUPL.md), [CI Workflow](../../.github/workflows/ci.yml) |
