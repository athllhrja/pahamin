# Panduan Pengguna Akhir (*End-User Manual*) — PahaMIn

**Nama Produk:** PahaMIn (*Partner Belajar Mahasiswa Indonesia*)  
**Versi Aplikasi:** Cabang Sprint 3 (`main`, berdasar `v0.3.0` → Siap Rilis `v1.0.0`)  
**Sasaran Pembaca:** Pengguna Akhir (*Mahasiswa*) & Rujukan Cepat Administrator Sistem  
**Standar Acuan:** Materi Kuliah *Code Standard & User Manual* (Week #10), [SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md), [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md), dan [RTM Final](../qa/RTM_PahaMIn.md)

---

## Struktur Dokumentasi Rilis

Mengacu pada kerangka dokumentasi produk perangkat lunak (Week #10), panduan ini disusun menjadi lima komponen utama:

| # | Komponen Dokumentasi | Cakupan di Dokumen Ini | Dokumen Terkait |
|---|---|---|---|
| **1** | **Functional Description of the Software** | Deskripsi kapabilitas fungsional, alur utama, dan batasan sistem PahaMIn. | [SKPL v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md), [RTM Final](../qa/RTM_PahaMIn.md) |
| **2** | **Installation Instructions** | Prasyarat akses pengguna di peramban dan ringkasan instalasi lokal. | [README.md](../../README.md), [Runbook Lokal](RUNBOOK_LOKAL.md) |
| **3** | **Introductory Manual** | Panduan mulai cepat (*Quick Start*): halaman depan, daftar akun/OAuth, login, mengenal menu utama, dan sesi belajar pertama. | [Peta Navigasi Web](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md) |
| **4** | **Reference Manual** | Rujukan lengkap seluruh halaman beserta tangkapan layar aktual web, tombol, kalender tenggat, kontrol drag-and-drop/keyboard, tampilan mobile `360px`, kode error PDF, dan FAQ. | [Laporan UAT QA](../qa/README.md) |
| **5** | **System Administrator's Guide** | Ringkasan tugas administrasi (Supabase, migrasi SQL, RLS, OAuth, Ollama, `.env`) dan tautan ke panduan teknis lengkap. | [Runbook Lokal](RUNBOOK_LOKAL.md), [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) |

---

## 1. Deskripsi Fungsional Perangkat Lunak (*Functional Description*)

**PahaMIn** adalah aplikasi web produktivitas akademik untuk mahasiswa yang menggabungkan asisten belajar berbasis dokumen PDF (*Retrieval-Augmented Generation* / RAG lokal) dan manajemen prioritas tugas berbasis *Eisenhower Matrix* dalam satu ruang kerja privat.

### Kapabilitas Utama
1. **Halaman Publik & Autentikasi Privat (`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`):**
   - Halaman awal publik memperkenalkan fitur utama sebelum pengguna masuk.
   - Autentikasi memakai Supabase Auth (email/kata sandi, pemulihan kata sandi, serta login OAuth Google, GitHub, dan Discord). Setiap dokumen, riwayat percakapan, tugas, preferensi, dan umpan balik terisolasi per akun melalui *Row-Level Security* (RLS).
2. **Ruang Paham (`/ruang-paham`):**
   - Mengunggah materi kuliah berbentuk PDF (maksimal `5 MB` dan `20 halaman` diproses).
   - Memproses teks PDF menjadi indeks semantik RAG secara lokal melalui layanan AI (*FastAPI + Ollama*).
   - Membuat ringkasan terstruktur otomatis (**Ringkas Materi**) yang dapat dibuka/tutup manual (**Lihat Ringkasan** / **Tutup**) serta otomatis terlipat begitu Anda mulai bertanya agar area percakapan tetap lega.
   - Tanya jawab materi kuliah (termasuk *quick prompt* siap klik) dengan 3 pilihan gaya penjelasan yang diatur di **`/pengaturan/chat`** (**Santai**, **Analogi**, **Step-by-step**), lengkap dengan sitasi halaman (`Halaman X` beserta cuplikan saat kursor diarahkan) serta pengaman *anti-halusinasi* (**Di luar cakupan materi**) jika informasi tidak ditemukan di dalam dokumen.
   - Switch mode komposer (**`Chat` | `Tugas`**) memungkinkan pengguna langsung mengetikkan rencana kegiatan berbahasa natural untuk dipilah menjadi draf tugas sebelum disimpan ke Matriks Tugas.
3. **Matriks Tugas Eisenhower (`/matrix`):**
   - Mengelola tugas kuliah pada empat kuadran prioritas (**Do**, **Decide**, **Delegate**, **Delete**) berdasarkan kombinasi status **Mendesak** dan **Penting**, lengkap dengan pencarian, filter status (**`Semua`**, **`Aktif`**, **`Selesai`**), serta penghitung progres selesai.
   - Mendukung penambahan tugas melalui input bahasa natural (**`Susun`**) maupun tombol **`Tambah manual`** dengan pilihan kuadran dan **jendela kalender klik** (**`Tenggat`**).
   - Mendukung penandaan selesai, pengubahan detail lewat dialog **Edit Tugas**, penghapusan berkonfirmasi, serta pemindahan tugas antar kuadran via *drag-and-drop* maupun pemilih kuadran (*dropdown* ramah keyboard dan layar sempit).
4. **Profil & Statistik Aktivitas (`/profile`):**
   - Menyunting identitas dan informasi akademik mahasiswa serta memantau metrik **File diunggah**, **Tugas dikerjakan**, dan **streak belajar** harian otomatis.
5. **Pengaturan Chat, Setelan Umum, & Pusat Bantuan (`/pengaturan/chat`, `/settings`, `/pengaturan`, `/bantuan`):**
   - Memilih gaya penjelasan AI (**Santai**, **Analogi**, **Step-by-step**) pada `/pengaturan/chat`.
   - Mengatur tema (**Terang (Light)**, **Gelap (Dark)**, **Ikuti Sistem**), ukuran teks (**Kecil**, **Normal**, **Besar**), bahasa tampilan (**Bahasa Indonesia**, **English (Preview)**), dan preferensi notifikasi di `/settings`.
   - Membaca FAQ interaktif serta mengirim dan memantau riwayat **Laporkan Bug** / **Kirim Feedback** di `/bantuan`.

### Batasan Sistem yang Perlu Diketahui Pengguna
- **Format & ukuran berkas:** Hanya mendukung PDF non-enkripsi dengan ukuran maksimal **`5 MB`**.
- **Jumlah halaman & isi teks:** Sistem memproses maksimal **`20 halaman`** per dokumen dan mensyaratkan minimal **`100 karakter`** teks terekstrak (PDF hasil pindai gambar murni tanpa lapisan teks akan ditolak).
- **Kuota dokumen:** Maksimal **`10 dokumen`** aktif per akun. Hapus percakapan/dokumen lama dari sidebar jika kuota sudah penuh.
- **Batas panjang input:** Pertanyaan chat maksimal **`1000 karakter`**, judul tugas matriks maksimal **`150 karakter`**, bio profil maksimal **`120 karakter`**, dan rincian laporan bug/feedback **`5–2000 karakter`**.
- **Batas laju (*Rate Limit*):** Maksimal **`20 chat/menit`** dan **`5 proses PDF/menit`** per pengguna.

---

## 2. Petunjuk Instalasi & Akses (*Installation Instructions*)

Untuk **pengguna akhir (mahasiswa)** pada lingkungan yang sudah dijalankan oleh tim atau administrator lokal, Anda tidak perlu menginstal pustaka tambahan di perangkat—cukup gunakan peramban modern (Google Chrome / Microsoft Edge / Mozilla Firefox versi terkini) dengan JavaScript aktif dan buka:

- **Aplikasi Web PahaMIn:** `http://127.0.0.1:3000` (atau `http://localhost:3000`)

Jika Anda menjalankan PahaMIn secara mandiri di komputer lokal sebagai pengembang/administrator, ikuti panduan instalasi lengkap di [README.md](../../README.md) dan [Runbook Instalasi & Administrasi Lokal](RUNBOOK_LOKAL.md), yang mencakup:
1. Menyiapkan proyek Supabase serta menjalankan 6 berkas migrasi SQL berurutan pada `backend/supabase/migrations/` (termasuk `202612240001_tugas_tenggat.sql`).
2. Menyalakan layanan **Ollama** lokal dengan model `nomic-embed-text` dan `qwen2.5:3b`.
3. Mengisi konfigurasi `web/.env.local` dan `api/.env`.
4. Menjalankan backend FastAPI (`http://127.0.0.1:8000`) dan frontend Next.js (`http://127.0.0.1:3000`).

---

## 3. Panduan Pemula (*Introductory Manual* / Quick Start)

Ikuti langkah berikut untuk memulai sesi belajar pertama Anda:

### Langkah 1 — Halaman Depan, Daftar Akun, atau Masuk
![Halaman awal publik PahaMIn](assets/landing-page.png)

1. Buka `http://127.0.0.1:3000`. Jika belum login, Anda akan melihat halaman awal **PahaMIn**. Klik **`Coba PahamIn`** atau **`Dapatkan gratis`** untuk menuju `/login` atau `/register`.
2. Jika baru pertama kali menggunakan aplikasi:
   - Klik **`Daftar`** di `/login` (atau buka `/register`).
   - Isi **Nama Lengkap**, **Email**, dan **Password (min. 8 karakter)** sesuai indikator syarat sandi, lalu klik **`Daftar`**.
3. Jika sudah punya akun, masuk lewat `/login` (email + password atau tombol sosial **Discord** / **GitHub** / **Google** sesuai konfigurasi proyek). Anda langsung diarahkan ke `/ruang-paham`.

### Langkah 2 — Kenali Tata Letak Aplikasi
- **Sidebar Kiri (Desktop) / Drawer (Mobile):**
  - **`Notebook baru`** — Memulai sesi dokumen baru di `/ruang-paham`.
  - **`Ruang Paham`** — Halaman tanya jawab materi PDF & ringkasan.
  - **`Matriks Tugas`** — Halaman pengelolaan tugas 4 kuadran (`/matrix`).
  - **Konfigurasi → `Chat`** — Mengatur gaya penjelasan AI (`/pengaturan/chat`).
  - **Daftar `Percakapan`** — Riwayat dokumen PDF yang pernah Anda unggah lengkap dengan lencana status (`Siap`, `Memproses`, `Gagal`) dan tombol hapus.
  - **`Setelan & bantuan`** — Membuka preferensi tampilan & tautan bantuan di `/settings`.
- **Header Atas:**
  - Ikon menu **`Buka menu navigasi`** (muncul pada layar sempit `< md`, seperti lebar `360px`).
  - Ikon lonceng **`Notifikasi`** untuk memantau pemberitahuan tugas/proses dokumen serta tombol **`Tandai semua dibaca`**.
  - Menu profil di kanan atas berisi tautan **`Profil`**, **`Setelan & bantuan`**, dan **`Keluar`**.

### Langkah 3 — Sesi Belajar Pertama di Ruang Paham
1. Pastikan Anda berada di `/ruang-paham` pada mode **`Chat`**.
2. Seret berkas PDF kuliah ke area layar (*dropzone*) atau klik **`Add +`** pada kolom komposer bawah untuk memilih berkas PDF (maks. `5 MB`).
3. Tunggu banner dokumen berubah menjadi **`Siap untuk tanya jawab (N halaman terindeks)`** (*polling* otomatis setiap 2 detik).
4. Klik **`Ringkas Materi`** untuk melihat ikhtisar materi, atau klik salah satu *quick prompt* (mis. *"Ringkas poin utama dari dokumen ini"*) maupun ajukan pertanyaan di kolom **`Materi apa hari ini...`** lalu tekan **Kirim**.

---

## 4. Panduan Referensi Lengkap (*Reference Manual*)

### 4.1 Autentikasi (`/login`, `/register`, `/forgot-password`, `/reset-password`)

![Halaman Login PahaMIn dengan OAuth Google, GitHub, dan Discord](assets/login-page.png)

- **Form Login (`/login`):**
  - Bidang: `Email`, `Password` (dilengkapi tombol lihat/sembunyikan kata sandi), kotak centang `Remember me`, dan tombol utama **`Login`**.
  - Tautan **`Forgot Password?`** mengarah ke `/forgot-password` untuk mengirim tautan pemulihan kata sandi ke email terdaftar (dengan jeda kirim ulang `60 detik`), yang kemudian membuka halaman **`/reset-password`** untuk menyetel password baru.
  - Tombol sosial **`or continue With`** (**Google**, **GitHub**, **Discord**) mengarahkan ke penyedia OAuth terkait lalu kembali lewat `/auth/callback` untuk membuat sesi terautentikasi.
  - Tautan **`Daftar`** mengarahkan ke `/register`.
- **Form Registrasi (`/register`):**
  - Bidang: `Nama Lengkap`, `Email`, `Password` (min. 8 karakter dengan checklist kekuatan kata sandi), tombol **`Daftar`**, dan tautan **`Login`**.
- **Proteksi Rute:** Mengakses `/ruang-paham`, `/matrix`, `/profile`, `/settings`, `/pengaturan`, `/pengaturan/chat`, atau `/bantuan` tanpa sesi aktif akan otomatis diarahkan ke `/login?next=<rute_asal>` (jalur `next` divalidasi hanya untuk path internal yang aman).

---

### 4.2 Ruang Paham — Asisten Belajar PDF RAG (`/ruang-paham`)

![Tampilan Ruang Paham dengan switch Chat/Tugas, pil gaya, dan kartu Ringkasan Materi](assets/ruang-paham-ringkasan.png)

#### A. Mengunggah & Memproses Dokumen PDF
1. Klik **`Notebook baru`** di sidebar (atau buka `/ruang-paham` kosong) untuk melihat layar **`Sederhanakan Materimu`** — *Semua materi jadi lebih mudah dipahami di sini*.
2. Unggah PDF lewat tombol **`Add +`** atau seret dan lepaskan berkas PDF ke jendela aplikasi hingga muncul area **`Lepaskan file PDF di sini untuk diunggah (maks. 5 MB)`**.
3. **Banner Status Dokumen:**
   - **`Menunggu pemrosesan dokumen.`** disertai tombol **`Proses sekarang`**.
   - **`Sedang mengekstrak teks dan membuat embedding RAG...`** saat backend PyMuPDF + Ollama mengekstrak dan mengindeks potongan dokumen.
   - Pesan kesalahan disertai tombol **`Coba lagi`** jika pemrosesan gagal.
   - **`Siap untuk tanya jawab (N halaman terindeks)`** saat dokumen siap digunakan.

#### B. Ringkasan Materi (`Ringkas Materi`, `Buat Ulang Ringkasan`, & Auto-Collapse)
- Pada dokumen berstatus siap, klik **`Ringkas Materi`** untuk memunculkan kartu **`Ringkasan Materi`** beserta poin-poin utamanya (`Baru dibuat` pada generasi pertama; `Tersimpan` saat dimuat ulang dari cache database).
- Klik **`Buat Ulang Ringkasan`** kapan saja untuk meminta model menyusun ulang ringkasan.
- Begitu Anda mulai mengirim pertanyaan chat, kartu ringkasan **otomatis menutup (*collapse*)** agar area percakapan menjadi lega dan mudah di-scroll. Gunakan tombol **`Lihat Ringkasan`** / **`Tutup`** di kanan banner kapan saja untuk membuka atau menutupnya kembali.

#### C. Tanya Jawab RAG, Sitasi Halaman, & Pengaman Anti-Halusinasi

![Jawaban RAG lengkap dengan sitasi halaman sumber](../qa/assets/screenshot_1_rag_chat_sitasi.png)

- Klik pil **`Gaya: Santai`** di atas banner dokumen (atau buka **Konfigurasi → Chat** di sidebar) bila ingin mengganti gaya penjelasan sebelum bertanya.
- Anda dapat langsung menekan tombol *quick prompt* (saat belum ada chat) atau mengetik pertanyaan di kolom **`Materi apa hari ini...`**. *(Catatan: tombol mikrofon dikte suara hanya bersifat eksperimental pada browser yang mendukung Web Speech API dan saat ini masuk kategori **Out of Scope** pengembangan penuh — gunakan input ketik teks sebagai jalur utama.)*
- Setiap jawaban relevan dilengkapi pil sumber seperti **`Halaman 1`**, **`Halaman 2`** yang menampilkan cuplikan konteks ketika diarahkan kursor (*hover*), serta tombol salin dan buat ulang jawaban.

![Penolakan aman Di luar cakupan materi pada pertanyaan luar dokumen](../qa/assets/screenshot_2_insufficient_context.png)

- Bila pertanyaan tidak berdasar pada isi dokumen (di bawah ambang kemiripan semantik terkalibrasi `0,65` dan tidak cocok kata kuncinya), asisten menampilkan penanda **`Di luar cakupan materi`** dengan pesan baku:
  > *"Informasi tersebut tidak ditemukan dalam materi."*

#### D. Mode Composer `Tugas` & Riwayat Percakapan

![Riwayat chat Ruang Paham tetap tersimpan setelah dimuat ulang](../qa/assets/screenshot_3_pesan_chat_reloaded.png)

- Switch di bawah kotak input (**`Chat` | `Tugas`**) memungkinkan Anda menuliskan rencana aktivitas secara natural (mis. *"Kuis basis data Jumat dan presentasi kelompok minggu depan"*), menekan **`Susun`**, meninjau **`Hasil pemilahan`** (ubah judul, kuadran, atau tanggal tenggat), lalu menekan **`Simpan semua`** untuk langsung mengirimkannya ke `/matrix`.
- Seluruh riwayat chat tersimpan berurutan di database (`pesan_chat`). Klik judul dokumen di sidebar **`Percakapan`** untuk berpindah topik, atau hapus dokumen melalui ikon hapus di item sidebar untuk menghapus berkas beserta seluruh potongan dan riwayat chat-nya.

---

### 4.3 Matriks Tugas Eisenhower (`/matrix`)

![Halaman Matriks Tugas Eisenhower 4 Kuadran dengan toolbar pencarian dan composer natural](assets/matrix-eisenhower.png)

Matriks Tugas membagi daftar pekerjaan akademik menjadi empat kuadran prioritas:

| Kuadran | Label di UI | Subjudul Prioritas | Penggunaan yang Disarankan |
|---|---|---|---|
| **Q1** | **`Do`** | `URGENT & IMPORTANT` | Tugas mendesak dan penting — kerjakan segera (deadline dekat, kuis besok). |
| **Q2** | **`Decide`** | `IMPORTANT, NOT URGENT` | Tugas penting tetapi tidak mendesak — jadwalkan rutin (skripsi, persiapan UTS). |
| **Q3** | **`Delegate`** | `URGENT, NOT IMPORTANT` | Tugas mendesak tetapi dampaknya kecil — selesaikan cepat atau delegasikan. |
| **Q4** | **`Delete`** | `NEITHER` | Aktivitas tidak mendesak dan tidak penting — evaluasi atau eliminasi. |

#### Cara Menggunakan `/matrix`
1. **Toolbar Atas (`Cari tugas...` & Filter Status):**
   - Ketik kata kunci pada kotak **`Cari tugas...`** untuk menyaring daftar tugas secara instan.
   - Pilih tab **`Semua`**, **`Aktif`**, atau **`Selesai`**; di sebelah kanannya tampil ringkasan **`X/Y selesai`**.
2. **Menambah Tugas Lewat Bahasa Natural (`Susun`) atau `Tambah manual`:**
   - **Bahasa Natural:** Ketik satu atau beberapa kegiatan pada kolom **`Ceritakan tugasmu, mis. Besok kuliah jam 8, lalu kerjakan laporan`** di bagian bawah layar *(ikon mikrofon bersifat eksperimental dan masuk Out of Scope penuh rilis ini; gunakan ketik teks sebagai jalur utama)*, lalu klik **`Susun`** untuk meninjau hasil pemilahan kuadran dan tenggat sebelum disimpan.
   - **Tambah Manual & Kalender Klik Tenggat:**

   ![Modal Tambah Tugas Manual dengan Jendela Kalender Klik Tenggat](assets/matrix-kalender-tenggat.png)

   - Klik ikon pensil (**`Tambah manual`**) di kiri tombol mikrofon untuk membuka modal **`Tambah Tugas Manual`**.
   - Isi **`Judul tugas`** (maks. `150` karakter), pilih **`Kuadran`** (`Do` / `Decide` / `Delegate` / `Delete`), lalu klik **`Tenggat`** untuk membuka jendela kalender interaktif.
   - Pilih tanggal cukup dengan mengklik hari pada kalender, klik pintasan **`Hari ini`** / **`Besok`** / **`+7 Hari`**, atau klik nama bulan/tahun di bagian atas kalender untuk berpindah bulan/tahun tanpa mengetik angka. Klik **`Tambah`** untuk menyimpan.
3. **Menandai Selesai, Memindah Kuadran, Edit, & Hapus:**
   - Klik kotak centang di sebelah kiri kartu tugas untuk menandai selesai/belum selesai (teks tugas tercoret dan hitungan selesai otomatis diperbarui).
   - **Pindah Kuadran (*Drag & Drop* atau *Edit Dialog*):** Seret kartu ke kuadran lain menggunakan pegangan **`Seret tugas ...`**; perubahan langsung tampak (*Optimistic UI*) dan bertahan saat halaman dimuat ulang (`mendesak` & `penting` ikut disesuaikan sesuai `BR-01`). Pada perangkat non-drag atau keyboard, klik ikon pensil (**`Edit ...`**) lalu ubah **Kuadran**.
   - **Edit Tugas:** Klik ikon pensil pada kartu tugas untuk membuka dialog **`Edit Tugas`** (ubah judul, kuadran, dan tenggat), lalu klik **`Simpan`**.
   - **Hapus Tugas:** Klik ikon tempat sampah pada kartu tugas, lalu konfirmasi **`Hapus`** pada dialog **`Hapus tugas ini?`**.

---

### 4.4 Profil & Statistik Aktivitas Belajar (`/profile`)

![Halaman Profil dan statistik streak belajar](../qa/assets/screenshot_4_profil_streak.png)

Di halaman **`Edit Profil`** (`/profile`), Anda dapat:
- Mengubah bagian **`Identitas`**: **`Nama Lengkap`**, **`Username`**, **`Nomor Telepon`**, dan **`Bio (Maksimal 120 karakter)`**. Bidang **`Email`** mengikuti akun login dan dikunci agar konsisten dengan autentikasi.
- Mengubah bagian **`Info Akademik`**: **`Institusi / Universitas`**, **`Jurusan / Program Studi`**, **`Semester / Tingkat`**, dan **`Kota / Domisili`**.
- Menyimpan pembaruan dengan tombol **`Simpan Perubahan`**.
- Melihat ringkasan **`Aktivitas Belajar`**: jumlah **`File diunggah`** (`READY`), **`Tugas dikerjakan`**, dan penghitung **`{streak} streak belajar!`**.
- Mengakhiri sesi akun melalui tombol **`Keluar dari Akun`**.

---

### 4.5 Gaya Penjelasan AI, Setelan Umum, & Pusat Bantuan

#### A. Pengaturan Gaya Penjelasan Chat (`/pengaturan/chat`)

![Halaman Pengaturan Gaya Penjelasan Chat di /pengaturan/chat](assets/pengaturan-chat.png)

- Akses lewat menu sidebar **Konfigurasi → `Chat`**, pil **`Gaya: ...`** di Ruang Paham, atau tautan **`Gaya Penjelasan AI`** di `/settings`.
- Pilih salah satu dari tiga gaya penyampaian: **`Santai`**, **`Analogi`**, atau **`Step-by-step`**. Pilihan langsung tersimpan dan otomatis digunakan setiap kali Anda bertanya di Ruang Paham.

#### B. Setelan Preferensi (`/settings` atau `/pengaturan`)

![Halaman Setelan Preferensi Tema, Ukuran Teks, Bahasa, dan Notifikasi](assets/settings-tema.png)

- Menu **Preferensi** menyediakan empat panel utama:
  - **`Tema`**: pilih **`Terang (Light)`**, **`Gelap (Dark)`**, atau **`Ikuti Sistem`**.
  - **`Ukuran Teks`**: pilih **`Kecil`**, **`Normal`**, atau **`Besar`**.
  - **`Bahasa`**: pilih **`Bahasa Indonesia`** atau **`English (Preview)`**.
  - **`Notifikasi`**: atur preferensi notifikasi belajar di aplikasi.
- Bagian **Bantuan** menautkan ke **`FAQ, Bug & Feedback`** (`/bantuan`).

#### C. Pusat Bantuan (`/bantuan`)

![Halaman Pusat Bantuan dengan tab FAQ, Laporkan Bug, dan Kirim Feedback](assets/bantuan-faq.png)

- Menyediakan tombol **`Kembali ke Setelan`** dan tiga tab utama:
  - **`FAQ`**: akordion tanya jawab cepat seputar syarat PDF, alasan jawaban *Di luar cakupan materi* (`0,65`), aturan Matriks Eisenhower, dan privasi RLS.
  - **`Laporkan Bug`** & **`Kirim Feedback`**: tulis keterangan (`5–2000 karakter`) lalu kirim; daftar laporan dan feedback Anda langsung tersimpan dan tampil pada riwayat kiriman di sisi kanan/bawah.

---

### 4.6 Tampilan Mobile (`360px`), Tema Gelap, & Kontrol Keyboard

![Tampilan mobile 360px dengan tema gelap di Ruang Paham](../qa/assets/screenshot_5_sprint3_360px_dark_ui.png)

- **Layar Sempit (`360px`):** Sidebar otomatis berubah menjadi panel geser (*drawer*), 4 kuadran Matriks tersusun 1 kolom vertikal, dan seluruh halaman utama bebas scroll horizontal (`maxRight = 360`). Tekan ikon **`Buka menu navigasi`** di kiri atas untuk membuka menu, atau tekan **`Esc`** untuk menutup drawer maupun dialog yang aktif.
- **Navigasi Keyboard:** Seluruh tautan sidebar, komposer, pemilih kuadran, kalender klik, dialog edit/hapus, akordion FAQ, dan dropdown profil dapat dioperasikan memakai tombol **`Tab`** / **`Shift+Tab`**, **`Enter`**, dan **`Space`**.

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
| `UPSTREAM_UNAVAILABLE` | `"Layanan AI lokal atau penyimpanan sedang tidak tersedia."` | Layanan Ollama atau FastAPI lokal belum berjalan. | Nyalakan layanan Ollama (`ollama serve`) dan FastAPI (`uvicorn`). |
| `QUOTA_EXCEEDED` | `"Batas maksimal 10 dokumen per akun telah tercapai."` | Akun sudah menyimpan maksimal `10` dokumen aktif. | Hapus dokumen lama yang tidak lagi dibutuhkan lewat ikon hapus di daftar `Percakapan` sidebar. |

---

### 4.8 Pertanyaan Umum Pengguna (*FAQ*)

1. **Apakah isi PDF saya bisa dilihat oleh mahasiswa lain?**  
   Tidak. Seluruh berkas PDF di Supabase Storage (`dokumen-pdf`), potongan indeks RAG, riwayat chat, tugas matriks, preferensi, dan feedback dilindungi kebijakan *Row-Level Security* (RLS) sehingga hanya akun pemilik yang dapat mengakses datanya.
2. **Kenapa jawaban Ruang Paham muncul `Di luar cakupan materi`?**  
   Ruang Paham menjaga akurasi akademik (*grounding*) dengan ambang kemiripan semantik terkalibrasi (`0,65`) disertai pencocokan kata kunci dan sampling ikhtisar untuk *quick prompt*. Bila topik pertanyaan memang tidak dibahas di dalam `20` halaman pertama PDF aktif, asisten menolak mengarang jawaban.
3. **Bagaimana cara melihat ringkasan materi lagi setelah mulai chatting?**  
   Ringkasan otomatis menutup saat percakapan dimulai supaya kotak chat tetap lapang. Klik tombol **`Lihat Ringkasan`** di sebelah tombol **`Buat Ulang Ringkasan`** untuk membukanya kembali kapan saja.

---

## 5. Ringkasan Panduan Administrator Sistem (*System Administrator's Guide*)

Mengacu pada Week #10 Slide 20, dokumentasi untuk **Administrator Sistem** mencakup konfigurasi lingkungan, basis data, layanan AI lokal, keamanan, dan verifikasi sistem. Seluruh langkah operasional teknis PahaMIn dipelihara di [Runbook Instalasi & Administrasi Lokal](RUNBOOK_LOKAL.md) dan diringkas sebagai berikut:

| Area Administrasi | Tanggung Jawab Utama Administrator | Rujukan Teknis |
|---|---|---|
| **Basis Data & RLS Supabase** | Menjalankan 6 berkas SQL migration (`202611180001` s.d. `202612240001_tugas_tenggat.sql`), memeriksa bucket privat `dokumen-pdf`, mengatur Auth (*Confirm email* OFF per `KD-01`, Redirect URLs, & Discord/GitHub/Google OAuth), serta mengeksekusi uji CRUD & isolasi RLS 6 tabel. | [Runbook Lokal](RUNBOOK_LOKAL.md), [Skrip Verifikasi SQL](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) |
| **Konfigurasi Lingkungan (`.env`)** | Mengatur `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `FASTAPI_URL` di `web/.env.local`; serta `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET` (`dokumen-pdf`), `OLLAMA_URL`, `OLLAMA_EMBED_MODEL` (`nomic-embed-text`), `OLLAMA_CHAT_MODEL` (`qwen2.5:3b`), dan `ENABLE_DOCS` (`false`) di `api/.env` tanpa `SUPABASE_SERVICE_ROLE_KEY` (`DD-02`). Parameter `SIMILARITY_THRESHOLD` (`0.65`) dan *rate limit* (`20` chat/menit, `5` proses PDF/menit) terpusat di `api/core/config.py`. | [Runbook Lokal](RUNBOOK_LOKAL.md), [DPPL v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md) |
| **Menjalankan Layanan Lokal** | Menyalakan layanan `ollama`, server FastAPI (`uvicorn main:app --host 127.0.0.1 --port 8000`), dan aplikasi Next.js (`npm --prefix web run dev -- -H 127.0.0.1 -p 3000` atau `build` + `start`). | [Runbook Lokal](RUNBOOK_LOKAL.md), [README.md](../../README.md) |
| **Pengujian, RTM & Jaminan Mutu** | Menjalankan unit test Python (`21/21`), unit test gateway Node (`9/9`), Vitest (`59/59`), lint/build produksi (`web`), serta memelihara **RTM**, laporan QA/DUPL, Code Review, dan OO Metric sebelum rilis. | [RTM Final](../qa/RTM_PahaMIn.md), [Indeks QA & DUPL](../qa/README.md), [CI Workflow](../../.github/workflows/ci.yml) |
