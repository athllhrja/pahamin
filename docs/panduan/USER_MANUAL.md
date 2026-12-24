# Panduan Pengguna Akhir (*End-User Manual*) — PahaMIn

**Nama Produk:** PahaMIn (*Partner Belajar Mahasiswa Indonesia*)  
**Versi Aplikasi:** Cabang Sprint 3 (Menuju Rilis `v1.0.0`, berdasar `v0.3.0`)  
**Sasaran Pembaca:** Pengguna Akhir (*Mahasiswa*) & Rujukan Cepat Administrator Sistem  
**Standar Acuan:** Materi Kuliah *Code Standard & User Manual* (Week #10) dan dokumen baseline [SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) / [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md)

---

## Struktur Dokumentasi Rilis

Mengacu pada kerangka dokumentasi produk perangkat lunak (Week #10), panduan ini disusun menjadi lima komponen utama:

| # | Komponen Dokumentasi | Cakupan di Dokumen Ini | Dokumen Terkait |
|---|---|---|---|
| **1** | **Functional Description of the Software** | Deskripsi kapabilitas fungsional, alur utama, dan batasan sistem PahaMIn. | [SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md) |
| **2** | **Installation Instructions** | Prasyarat akses pengguna di peramban dan ringkasan instalasi lokal. | [README.md](../../README.md), [Runbook Lokal](RUNBOOK_LOKAL.md) |
| **3** | **Introductory Manual** | Panduan mulai cepat (*Quick Start*): daftar akun, login, memahami menu utama, dan sesi belajar pertama. | [Peta Navigasi Web](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md) |
| **4** | **Reference Manual** | Rujukan lengkap seluruh halaman, tombol, kontrol drag-and-drop/keyboard, tampilan mobile `360px`, kode error PDF, dan FAQ. | [Laporan UAT QA](../qa/README.md) |
| **5** | **System Administrator's Guide** | Ringkasan tugas administrasi (Supabase, migrasi SQL, RLS, Ollama, `.env`) dan tautan ke panduan teknis lengkap. | [Runbook Lokal](RUNBOOK_LOKAL.md), [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) |

---

## 1. Deskripsi Fungsional Perangkat Lunak (*Functional Description*)

**PahaMIn** adalah aplikasi web produktivitas akademik untuk mahasiswa yang menggabungkan asisten belajar berbasis dokumen PDF (*Retrieval-Augmented Generation* / RAG lokal) dan manajemen prioritas tugas berbasis *Eisenhower Matrix* dalam satu ruang kerja privat.

### Kapabilitas Utama
1. **Autentikasi & Privasi Data Per Akun:** Registrasi dan login pengguna menggunakan Supabase Auth. Setiap materi PDF, riwayat percakapan, tugas matriks, notifikasi, preferensi tampilan, dan umpan balik terisolasi per akun (*Row-Level Security*).
2. **Ruang Paham (`/ruang-paham`):**
   - Mengunggah materi kuliah berbentuk PDF (maksimal `5 MB` dan `20 halaman` diproses).
   - Memproses teks PDF menjadi indeks semantik RAG secara lokal melalui layanan AI (*FastAPI + Ollama*).
   - Membuat ringkasan terstruktur otomatis (**Ringkas Materi**) yang tersimpan untuk dibuka ulang.
   - Tanya jawab materi kuliah dengan 3 pilihan gaya penjelasan (**Santai**, **Analogi**, **Step-by-step**), lengkap dengan sitasi halaman (`Sumber: Halaman X`) serta pengaman *anti-halusinasi* (**Di luar cakupan materi**) jika informasi tidak ditemukan di dalam dokumen.
3. **Matriks Tugas Eisenhower (`/matrix`):**
   - Mengelola tugas kuliah pada empat kuadran prioritas (**Do**, **Decide**, **Delegate**, **Delete**) berdasarkan kombinasi status **Mendesak** dan **Penting**.
   - Menambah tugas baru, mengubah judul atau urgensi/kepentingan lewat dialog, menghapus tugas, serta memindahkan tugas antar kuadran baik melalui *drag-and-drop* maupun pemilih kuadran (*dropdown* ramah keyboard dan layar sempit).
4. **Profil & Statistik Aktivitas (`/profile`):**
   - Menyunting identitas dan informasi akademik mahasiswa serta memantau metrik **File diunggah**, **Tugas dikerjakan**, dan **streak belajar**.
5. **Setelan & Pusat Bantuan (`/settings`, `/pengaturan`, `/bantuan`):**
   - Mengatur preferensi tema (**Terang (Light)**, **Gelap (Dark)**, **Ikuti Sistem**), ukuran teks (**Kecil**, **Normal**, **Besar**), bahasa tampilan (**Bahasa Indonesia**, **English (Preview)**), dan preferensi notifikasi.
   - Membaca FAQ interaktif serta mengirim dan memantau riwayat **Laporkan Bug** / **Kirim Feedback**.

### Batasan Sistem yang Perlu Diketahui Pengguna
- **Format & ukuran berkas:** Hanya mendukung PDF non-enkripsi dengan ukuran maksimal **`5 MB`**.
- **Jumlah halaman & isi teks:** Sistem memproses maksimal **`20 halaman`** per dokumen dan mensyaratkan minimal **`100 karakter`** teks terekstrak (PDF hasil pindai gambar murni tanpa lapisan teks akan ditolak).
- **Kuota dokumen:** Maksimal **`10 dokumen`** aktif per akun. Hapus percakapan/dokumen lama dari sidebar jika kuota sudah penuh.
- **Batas panjang input:** Pertanyaan chat maksimal **`1000 karakter`**, judul tugas matriks maksimal **`150 karakter`**, bio profil maksimal **`120 karakter`**, dan rincian laporan bug/feedback **`5–2000 karakter`**.
- **Batas laju (*Rate Limit*):** Maksimal **`20 chat/menit`** dan **`5 proses PDF/menit`** per pengguna.

---

## 2. Petunjuk Instalasi & Akses (*Installation Instructions*)

Untuk **pengguna akhir (mahasiswa)** pada lingkungan yang sudah dijalankan oleh tim atau administrator lokal, Anda tidak perlu menginstal pustaka tambahan di perangkat—cukup siapkan peramban modern (Google Chrome / Microsoft Edge / Mozilla Firefox versi terkini) dengan JavaScript aktif dan akses ke URL aplikasi lokal:

- **Aplikasi Web PahaMIn:** `http://127.0.0.1:3000` (atau `http://localhost:3000`)

Jika Anda menjalankan PahaMIn secara mandiri di komputer lokal sebagai pengembang/pemilik proyek, ikuti panduan instalasi lengkap di [README.md](../../README.md) dan [Runbook Instalasi & Administrasi Lokal](RUNBOOK_LOKAL.md), yang mencakup:
1. Menyiapkan proyek Supabase serta menjalankan 5 berkas migrasi SQL berurutan pada `backend/supabase/migrations/`.
2. Menyalakan layanan **Ollama** lokal dengan model `nomic-embed-text` dan `qwen2.5:3b`.
3. Mengisi konfigurasi `web/.env.local` dan `api/.env`.
4. Menjalankan backend FastAPI (`http://127.0.0.1:8000`) dan frontend Next.js (`http://127.0.0.1:3000`).

---

## 3. Panduan Pemula (*Introductory Manual* / Quick Start)

Ikuti langkah berikut untuk memulai sesi belajar pertama Anda dalam 3 menit:

### Langkah 1 — Buat Akun atau Masuk
1. Buka `http://127.0.0.1:3000`. Jika belum masuk, sistem mengarahkan Anda ke halaman `/login`.
2. Klik tautan **`Daftar`** untuk membuka `/register`, lalu isi:
   - **Nama Lengkap**
   - **Email**
   - **Password (min. 8 karakter)**
3. Klik tombol **`Daftar`**. Setelah berhasil mendaftar (atau langsung masuk di `/login` dengan mengisi **Email**, **Password**, opsional **Remember me**, lalu klik **`Login`**), Anda akan diarahkan ke ruang kerja utama `/ruang-paham`.

### Langkah 2 — Kenali Tata Letak Aplikasi
- **Sidebar Kiri (Desktop) / Drawer (Mobile):**
  - **`Notebook baru`** — Memulai sesi dokumen baru di `/ruang-paham`.
  - **`Ruang Paham`** — Halaman tanya jawab materi PDF & ringkasan.
  - **`Matriks Tugas`** — Halaman pengelolaan tugas 4 kuadran (`/matrix`).
  - **Daftar `Percakapan`** — Riwayat dokumen PDF yang pernah Anda unggah, lengkap dengan tombol hapus (`Hapus <judul>`).
  - **`Setelan & bantuan`** — Membuka preferensi tampilan di `/settings`.
- **Header Atas:**
  - Ikon menu **`Buka menu navigasi`** (muncul di layar sempit/mobile `< md`, seperti lebar `360px`).
  - Ikon lonceng **`Notifikasi`** untuk melihat pemberitahuan tugas/proses dokumen serta tombol **`Tandai semua dibaca`**.
  - Menu profil di kanan atas berisi tautan **`Profil`**, **`Setelan & bantuan`**, dan **`Keluar`**.

### Langkah 3 — Sesi Belajar Pertama di Ruang Paham
1. Pastikan Anda berada di `/ruang-paham`.
2. Seret berkas PDF kuliah ke area layar (*dropzone*) atau klik tombol **`Add +`** di kolom komposer bawah untuk memilih berkas PDF (maks. `5 MB`).
3. Tunggu banner status berubah menjadi **`Siap untuk tanya jawab (N halaman terindeks)`** (proses ekstraksi & embedding otomatis berjalan dengan *polling* status setiap 2 detik).
4. Klik **`Ringkas Materi`** jika ingin langsung memperoleh ikhtisar dokumen, atau ketik pertanyaan pada kolom **`Materi apa hari ini...`**, pilih gaya bahasa (**`Santai`**, **`Analogi`**, atau **`Step-by-step`**), lalu kirim.

---

## 4. Panduan Referensi Lengkap (*Reference Manual*)

### 4.1 Autentikasi (`/login` dan `/register`)
- **Form Login (`/login`):**
  - Bidang: `Email`, `Password`, kotak centang `Remember me`, tombol utama **`Login`**.
  - Tautan **`Forgot Password?`**: menampilkan notifikasi informasi bahwa reset kata sandi mandiri belum diaktifkan (*"Fitur reset kata sandi belum diaktifkan. Hubungi admin proyek untuk pemulihan akun."*).
  - Tombol sosial **`or continue With`** (Google, GitHub, Discord): mengarahkan ke penyedia OAuth terkait dan kembali melalui `/auth/callback` untuk menukar kode sesi. Fitur tersedia jika penyedia OAuth terkait sudah diaktifkan oleh administrator di Supabase (bila belum dikonfigurasi, sistem menampilkan pesan galat tanpa merusak sesi).
  - Tautan **`Daftar`** mengarahkan ke `/register`.
- **Form Registrasi (`/register`):**
  - Bidang: `Nama Lengkap`, `Email`, `Password (min. 8 karakter)`, tombol **`Daftar`**, dan tautan **`Login`** kembali ke halaman masuk.
- **Proteksi Rute:** Mengakses `/ruang-paham`, `/matrix`, `/profile`, `/settings`, `/pengaturan`, atau `/bantuan` tanpa sesi aktif akan otomatis diarahkan ke `/login?next=<rute_asal>` (rute pengalihan hanya menerima jalur internal aplikasi yang aman).

---

### 4.2 Ruang Paham — Asisten Belajar PDF RAG (`/ruang-paham`)

![Ruang Paham RAG Chat dengan Ringkasan dan Sitasi Halaman](../qa/assets/screenshot_1_rag_chat_sitasi.png)

#### A. Mengunggah & Memproses Dokumen PDF
1. Klik **`Notebook baru`** di sidebar (atau buka `/ruang-paham` kosong) untuk melihat layar sambutan **`Sederhanakan Materimu`** — *Semua materi jadi lebih mudah dipahami di sini*.
2. Unggah PDF dengan dua cara:
   - Klik **`Add +`** di sisi kiri bilah komposer, lalu pilih berkas PDF; atau
   - Seret dan lepaskan berkas PDF ke jendela aplikasi hingga muncul lapisan **`Lepaskan file PDF di sini untuk diunggah (maks. 5 MB)`**.
3. **Banner Status Dokumen:**
   - Saat menunggu: **`Menunggu pemrosesan dokumen.`** dengan tombol **`Proses sekarang`**.
   - Saat berjalan: **`Sedang mengekstrak teks dan membuat embedding RAG...`**.
   - Jika gagal: tampil pesan penyebab beserta tombol **`Coba lagi`**.
   - Jika berhasil: **`Siap untuk tanya jawab (N halaman terindeks)`**.

#### B. Ringkasan Materi (`Ringkas Materi` & `Buat Ulang Ringkasan`)
- Pada dokumen berstatus siap, klik **`Ringkas Materi`** di banner status untuk menghasilkan kartu **`Ringkasan Materi`**.
- Ringkasan pertama yang berhasil dibuat akan berlabel **`Baru dibuat`**, dan pada kunjungan berikutnya akan dimuat ulang dari penyimpanan dengan label **`Tersimpan`**.
- Klik **`Buat Ulang Ringkasan`** kapan saja untuk meminta model AI menyusun ringkasan segar dari indeks dokumen.

#### C. Gaya Penjelasan, Tanya Jawab, & Sitasi Halaman
- Pilih mode penyampaian di atas/sekitar komposer sebelum mengirim pertanyaan:
  - **`Santai`** — penjelasan ringkas dan komunikatif.
  - **`Analogi`** — memadukan konsep materi dengan perumpamaan sehari-hari.
  - **`Step-by-step`** — menguraikan konsep atau prosedur secara bertahap.
- Ketik pertanyaan di kolom **`Materi apa hari ini...`** (saat dokumen masih diproses, kolom menampilkan **`Menunggu dokumen selesai diproses...`**).
- Setiap jawaban yang relevan menyertakan lencana rujukan halaman seperti **`Sumber: Halaman 1`** agar Anda dapat memverifikasi letak materi aslinya di PDF.

#### D. Pengaman Anti-Halusinasi (`Di luar cakupan materi`)

![Fallback Di luar cakupan materi pada Ruang Paham](../qa/assets/screenshot_2_insufficient_context.png)

Sistem memakai ambang kemiripan semantik terkalibrasi (`0,65`). Apabila pertanyaan Anda tidak memiliki dasar yang cukup pada isi PDF yang sedang dibuka, asisten akan menolak menebak dan menampilkan lencana **`Di luar cakupan materi`** beserta pesan:
> *"Informasi tersebut tidak ditemukan dalam materi."*

#### E. Riwayat Percakapan & Penghapusan Dokumen
![Riwayat chat Ruang Paham tetap tersimpan setelah dimuat ulang](../qa/assets/screenshot_3_pesan_chat_reloaded.png)

- Semua pesan pengguna dan jawaban asisten tersimpan ke basis data dan tetap utuh ketika halaman dimuat ulang.
- Di sidebar bagian **`Percakapan`**, klik judul dokumen untuk berpindah topik, atau klik tombol **`Hapus <judul>`** di sebelah item untuk menghapus dokumen beserta riwayat percakapannya dari akun Anda (sekaligus membebaskan kuota 10 dokumen).

---

### 4.3 Matriks Tugas Eisenhower (`/matrix`)

Matriks Tugas membagi daftar pekerjaan akademik menjadi empat kuadran prioritas:

| Kuadran | Label di UI | Subjudul Prioritas | Penggunaan yang Disarankan |
|---|---|---|---|
| **Q1** | **`Do`** | `URGENT & IMPORTANT` | Tugas mendesak dan penting — kerjakan segera (deadline dekat, kuis besok). |
| **Q2** | **`Decide`** | `IMPORTANT, NOT URGENT` | Tugas penting tetapi tidak mendesak — jadwalkan rutin (skripsi, persiapan UTS). |
| **Q3** | **`Delegate`** | `URGENT, NOT IMPORTANT` | Tugas mendesak tetapi dampaknya kecil — selesaikan cepat atau delegasikan. |
| **Q4** | **`Delete`** | `NEITHER` | Aktivitas tidak mendesak dan tidak penting — evaluasi atau eliminasi. |

#### Cara Menggunakan `/matrix`
1. **Menambah Tugas Baru:**
   - Ketik judul pada kolom **`Tambah tugas baru (maks. 150 karakter)...`**.
   - Atur toggle **Mendesak** (`Ya`/`Tidak`) dan **Penting** (`Ya`/`Tidak`) — sistem memetakan kuadran otomatis sesuai aturan bisnis `BR-01`.
   - Klik **`Add +`** untuk menyimpan tugas.
   - *(Catatan: tombol mikrofon **`Input suara (segera hadir)`** saat ini menampilkan pesan `"Input suara akan hadir pada versi berikutnya. Silakan ketik langsung."` karena input suara belum diaktifkan pada rilis ini.)*
2. **Menandai Selesai, Memindah Kuadran, Mengubah, & Menghapus:**
   - Klik kotak centang pada kartu tugas untuk menandai tugas selesai/belum selesai (juga memperbarui hitungan **Tugas dikerjakan** & notifikasi/streak).
   - **Pindah Kuadran (*Drag & Drop* atau *Dropdown*):**
     - Seret kartu melalui pegangan **`Seret ...`** ke kuadran tujuan, atau
     - Gunakan kontrol pilih **`Pindahkan ...`** di kartu tugas (praktis untuk pengguna keyboard maupun layar sentuh mobile `360px`).
   - **Ubah Detail:** Klik tombol **`Ubah ...`** untuk membuka dialog **`Ubah Detail Tugas`**. Ubah **`Judul Tugas`**, toggle **`Mendesak: Ya`**/`Tidak`, atau **`Penting: Ya`**/`Tidak` (lencana **`Kuadran: <Label>`** ikut menyesuaikan otomatis), lalu klik **`Simpan`** (atau **`Batal`**).
   - **Hapus Tugas:** Klik tombol **`Hapus ...`**, lalu konfirmasi **`Hapus Tugas`** pada dialog **`Hapus Tugas Ini?`** (atau klik **`Batal`**).
   - Jika kuadran masih kosong, kartu menampilkan keterangan **`Belum ada tugas`**.

---

### 4.4 Profil & Statistik Aktivitas Belajar (`/profile`)

![Halaman Profil dan statistik streak belajar](../qa/assets/screenshot_4_profil_streak.png)

Di halaman **`Edit Profil`** (`/profile`), Anda dapat:
- Mengubah bagian **`Identitas`**: **`Nama Lengkap`**, **`Username`**, **`Nomor Telepon`**, dan **`Bio (Maksimal 120 karakter)`**. Bidang **`Email`** dikunci (*disabled*) mengikuti akun login Supabase.
- Mengubah bagian **`Info Akademik`**: **`Institusi / Universitas`**, **`Jurusan / Program Studi`**, **`Semester / Tingkat`**, dan **`Kota / Domisili`**.
- Menyimpan pembaruan dengan tombol **`Simpan Perubahan`**.
- Melihat ringkasan **`Aktivitas Belajar`**: jumlah **`File diunggah`**, **`Tugas dikerjakan`**, dan penghitung **`{streak} streak belajar!`**.
- Keluar sesi dengan tombol **`Keluar dari Akun`**.

---

### 4.5 Setelan & Pusat Bantuan (`/settings`, `/pengaturan`, `/bantuan`)

1. **Setelan Preferensi (`/settings` atau `/pengaturan`):**
   - Header **`Setelan & Bantuan`** menyediakan empat tab:
     - **`Tema`**: pilih **`Terang (Light)`**, **`Gelap (Dark)`**, atau **`Ikuti Sistem`**. Perubahan diterapkan langsung ke antarmuka (termasuk Sidebar & Header) dan disimpan ke akun Anda.
     - **`Ukuran Teks`**: pilih **`Kecil`**, **`Normal`**, atau **`Besar`** untuk menyesuaikan keterbacaan teks aplikasi.
     - **`Bahasa`**: pilih **`Bahasa Indonesia`** atau **`English (Preview)`**.
     - **`Notifikasi`**: atur preferensi notifikasi belajar di aplikasi.
   - Klik **`FAQ, Bug & Feedback`** untuk menuju halaman Pusat Bantuan (`/bantuan`).
2. **Pusat Bantuan (`/bantuan`):**
   - Header **`Pusat Bantuan`** dengan tautan **`Kembali ke Setelan`**.
   - Menyediakan tiga tab:
     - **`FAQ`**: jawaban cepat terkait batas unggah PDF, cara kerja RAG anti-halusinasi, aturan kuadran Eisenhower, dan privasi RLS.
     - **`Laporkan Bug`** & **`Kirim Feedback`**: ketik keterangan pada kolom **`Tuliskan rincian di sini (5–2000 karakter)...`**, lalu klik **`Kirim Sekarang`**.
     - **`Riwayat Kiriman Anda`**: daftar laporan bug dan umpan balik yang pernah Anda kirim beserta status penanganannya.

---

### 4.6 Tampilan Mobile (`360px`), Tema Gelap, & Kontrol Keyboard

![Tampilan mobile 360px dengan tema gelap di Ruang Paham](../qa/assets/screenshot_5_sprint3_360px_dark_ui.png)

- **Layar Sempit (`360px`):** Sidebar otomatis berubah menjadi panel geser (*drawer*) agar ruang chat dan kartu matriks bebas terpotong (*zero horizontal overflow*). Tekan ikon **`Buka menu navigasi`** di kiri atas untuk membuka/menutup menu, atau tekan tombol **`Esc`** di keyboard untuk menutup drawer maupun dialog yang sedang aktif.
- **Navigasi Keyboard:** Seluruh tautan sidebar, tombol aksi kartu matriks, dropdown **`Pindahkan ...`**, dialog ubah/hapus, tab Setelan/Bantuan, dan tombol profil header dapat diakses menggunakan tombol **`Tab`** / **`Shift+Tab`** dan **`Enter`** / **`Space`**.

---

### 4.7 Referensi Pesan Galat PDF & Cara Mengatasinya (*Troubleshooting*)

| Kode Internal | Pesan yang Ditampilkan ke Pengguna | Penyebab Utama | Langkah Penyelesaian |
|---|---|---|---|
| `INVALID_PDF` / `CORRUPT` | `"Berkas PDF tidak valid atau rusak."` | Berkas bukan PDF valid, ekstensi diubah paksa, atau file korup. | Ekspor ulang materi ke PDF asli dari dokumen sumber lalu unggah kembali. |
| `ENCRYPTED` | `"Berkas PDF terenkripsi dan tidak dapat diproses."` | Berkas PDF dikunci kata sandi (*password-protected*). | Buka proteksi/cetak ke PDF tanpa password terlebih dahulu. |
| `EMPTY` | `"Berkas PDF tidak memiliki halaman."` | Dokumen PDF memiliki `0` halaman. | Periksa ulang file sebelum mengunggah. |
| `NO_TEXT` | `"Dokumen tidak memiliki cukup teks (kemungkinan hasil pindai)."` | Isi PDF hanya gambar scan dengan teks terekstrak kurang dari `100` karakter. | Jalankan OCR pada PDF agar teks dapat dibaca, lalu unggah ulang. |
| `FILE_TOO_LARGE` | `"Ukuran berkas PDF melebihi batas 5 MB."` | Ukuran file lebih besar dari `5 MB`. | Kompres PDF atau pecah menjadi beberapa file per bab (≤ `5 MB` & ≤ `20` halaman). |
| `TIMEOUT` | `"Pemrosesan dokumen melewati batas waktu. Silakan coba lagi."` | Proses ekstraksi/embedding lokal melebihi batas waktu permintaan. | Pastikan perangkat/layanan AI lokal tidak sedang terbebani berat, lalu klik **`Coba lagi`**. |
| `UPSTREAM_UNAVAILABLE` | `"Layanan AI lokal atau penyimpanan sedang tidak tersedia."` | Layanan Ollama atau FastAPI lokal belum berjalan. | Hubungi administrator/pemilik lokal untuk menyalakan `uvicorn` dan `ollama serve`. |
| `QUOTA_EXCEEDED` | Peringatan kuota dokumen tercapai. | Akun sudah menyimpan maksimal `10` dokumen aktif. | Hapus dokumen lama yang tidak lagi dibutuhkan lewat tombol **`Hapus <judul>`** di sidebar. |

---

### 4.8 Pertanyaan Umum Pengguna (*FAQ*)

1. **Apakah isi PDF saya bisa dilihat oleh mahasiswa lain?**  
   Tidak. Seluruh berkas PDF di Supabase Storage, potongan indeks RAG, riwayat chat, tugas matriks, notifikasi, dan feedback dilindungi kebijakan *Row-Level Security* (RLS) sehingga hanya akun pemilik yang dapat mengakses datanya.
2. **Kenapa jawaban Ruang Paham muncul `Di luar cakupan materi` padahal materinya umum?**  
   Ruang Paham sengaja dikalibrasi (*threshold* `0,65`) agar hanya menjawab berdasarkan teks yang benar-benar ada di dalam PDF aktif Anda, guna mencegah jawaban karangan/halusinasi. Pastikan kata kunci yang ditanyakan memang dibahas di `20` halaman pertama PDF tersebut.
3. **Kenapa tombol mic di Matriks Tugas tidak merekam suara?**  
   Tombol **`Input suara (segera hadir)`** masih disiapkan sebagai penanda (*placeholder*) fitur lanjutan dan akan menampilkan notifikasi untuk mengetik judul tugas secara langsung.

---

## 5. Ringkasan Panduan Administrator Sistem (*System Administrator's Guide*)

Mengacu pada Week #10 Slide 20, dokumentasi untuk **Administrator Sistem** mencakup konfigurasi lingkungan, basis data, layanan AI lokal, keamanan, dan verifikasi sistem. Seluruh langkah operasional teknis PahaMIn dipelihara di [Runbook Instalasi & Administrasi Lokal](RUNBOOK_LOKAL.md) dan diringkas sebagai berikut:

| Area Administrasi | Tanggung Jawab Utama Administrator | Rujukan Teknis |
|---|---|---|
| **Basis Data & RLS Supabase** | Menjalankan 5 berkas SQL migration (`202611180001` s.d. `202612040003`), memeriksa bucket privat `dokumen-pdf`, menonaktifkan *Confirm email* untuk uji lokal (jika perlu), serta mengeksekusi uji CRUD & isolasi RLS 6 tabel. | [Runbook Lokal](RUNBOOK_LOKAL.md), [Skrip Verifikasi SQL](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) |
| **Konfigurasi Lingkungan (`.env`)** | Mengatur `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `FASTAPI_URL` di `web/.env.local`; serta `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET` (`dokumen-pdf`), `OLLAMA_URL`, `OLLAMA_EMBED_MODEL` (`nomic-embed-text`), `OLLAMA_CHAT_MODEL` (`qwen2.5:3b`), dan `ENABLE_DOCS` (`false`) di `api/.env` tanpa `SUPABASE_SERVICE_ROLE_KEY` (`DD-02`). Parameter `SIMILARITY_THRESHOLD` (`0.65`) dan *rate limit* (`20` chat/menit, `5` proses PDF/menit) terpusat di `api/core/config.py`. | [Runbook Lokal](RUNBOOK_LOKAL.md), [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) |
| **Menjalankan Layanan Lokal** | Menyalakan layanan `ollama`, server FastAPI (`uvicorn main:app --port 8000`), dan aplikasi Next.js (`npm run dev` atau `npm run build` + `npm run start`). | [Runbook Lokal](RUNBOOK_LOKAL.md), [README.md](../../README.md) |
| **Pengujian & Jaminan Mutu** | Menjalankan unit test Python (`api/tests`), unit test gateway Node (`web/tests`), lint/build produksi (`web`), dan mencatat hasil QA / Code Review / OO Metric sebelum tag rilis. | [Indeks QA & DUPL](../qa/README.md), [CI Workflow](../../.github/workflows/ci.yml) |
