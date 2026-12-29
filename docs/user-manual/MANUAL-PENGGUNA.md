# Panduan Pengguna Akhir (*End-User Manual*) — PahaMIn

**Nama Produk:** PahaMIn (*Partner Belajar Mahasiswa Indonesia*)  
**Versi Aplikasi:** `v2.0.0` *(Commit dan Tag `v2.0.0` dari `37d39cf` — `P0 + P1 + P2 + Opsi A + dashboardAdmin`)*  
**Sasaran Pembaca:** Pengguna Akhir (*Mahasiswa*) dan Rujukan Cepat Administrator Sistem  
**Standar Acuan:** [SKPL PahaMIn](../requirements/SKPL.md), [DPPL PahaMIn](../design/DPPL.md), [RTM](../testing/DUPL.md), dan [DUPL](../testing/DUPL.md)

---

## Struktur Dokumentasi Rilis

| # | Komponen Dokumentasi | Cakupan di Dokumen Ini | Dokumen Terkait |
|---|---|---|---|
| **1** | **Deskripsi Fungsional Perangkat Lunak** (*Functional Description of the Software*) | Deskripsi kapabilitas fungsional (`P0`, `P1`, `P2`), alur utama, dan batasan sistem PahaMIn. | [SKPL.md](../requirements/SKPL.md), [RTM](../testing/DUPL.md) |
| **2** | **Petunjuk Instalasi** (*Installation Instructions*) | Prasyarat akses pengguna di peramban dan ringkasan instalasi lokal. | [README.md](../../README.md), [Runbook Lokal](../panduan/RUNBOOK_LOKAL.md) |
| **3** | **Panduan Pengantar** (*Introductory Manual*) | Panduan mulai cepat (*Quick Start*): halaman depan, daftar akun/OAuth, masuk (*login*), mengenal menu utama, dan sesi belajar pertama. | [Pemodelan Prosedural dan Navigasi](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md) |
| **4** | **Panduan Referensi** (*Reference Manual*) | Rujukan lengkap halaman beserta tangkapan layar web, kalender tenggat, kontrol seret dan lepas (*drag-and-drop*) maupun papan ketik, tampilan *mobile* `360px`, kode galat PDF, dan FAQ. | [DUPL.md](../testing/DUPL.md) |
| **5** | **Panduan Administrator Sistem** (*System Administrator's Guide*) | Ringkasan tugas administrasi (Supabase `11` migrasi, `2` Edge Functions, RLS `14` tabel, Ollama/Gemini, `.env`) dan tautan ke panduan teknis lengkap. | [Runbook Lokal](../panduan/RUNBOOK_LOKAL.md), [DPPL.md](../design/DPPL.md) |

---

## 1. Deskripsi Fungsional Perangkat Lunak (*Functional Description*)

**PahaMIn** adalah aplikasi web produktivitas akademik untuk mahasiswa yang menggabungkan asisten belajar berbasis dokumen PDF (*Retrieval-Augmented Generation* / RAG lokal) dan manajemen prioritas tugas berbasis *Eisenhower Matrix* dalam satu ruang kerja privat.

### Kapabilitas Utama
1. **Halaman Publik dan Autentikasi Privat (`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`):**
   - Halaman awal publik memperkenalkan fitur utama sebelum pengguna masuk.
   - Autentikasi memakai Supabase Auth (email/kata sandi dengan aturan kompleksitas `BR-19`, pemulihan kata sandi, serta login OAuth GitHub, Discord, dan Google PKCE opsional). Data terisolasi per akun melalui *Row-Level Security* (RLS).
2. **Ruang Paham (`/ruang-paham`):**
   - Mengunggah materi kuliah PDF (maks `5 MB` dan `20` halaman), mengklasifikasikan kategori dan mata kuliah, mengarsipkan dokumen bebas kuota `10` aktif (`total maks 30`), maupun memperbarui **versi PDF** (`P2`) tanpa kehilangan kejelasan histori chat versi lama.
   - Memproses teks PDF menjadi indeks semantik RAG melalui layanan backend AI (**Ollama lokal** default atau **Google Gemini Cloud** opsional dengan modal persetujuan privasi eksplisit pengguna `BR-20`).
   - Membuat ringkasan terstruktur (**`Ringkas Materi`** cache/regenerasi `5/mnt`), tanya jawab 3 gaya (**Santai**, **Analogi**, **Step-by-step**), **`Ekstrak Tugas & Jadwal`** PDF (*Human-in-the-Loop*), serta ubah mode **`Chat | Tugas`** untuk memecah uraian kalimat natural menjadi draf tugas.
3. **Matriks Tugas Eisenhower (`/matrix`), Mata Kuliah (`/mata-kuliah`), dan Kalender Akademik (`/kalender`):**
   - Mengelola tugas kuliah pada empat kuadran (**Do**, **Decide**, **Delegate**, **Delete**), pencarian, filter status (`TODO`, `IN_PROGRESS`, `DONE`, `ARCHIVED`) dan mata kuliah, tenggat klik (`DeadlineCalendar`), penanda `Terlambat` non-warna + saran naik ke `Do`, prasyarat tunggal antartugas + override, estimasi durasi, tugas berulang (`P2`), serta rekomendasi urutan AI (`P2`) dengan penguncian optimistis (*Optimistic Locking*, `BR-21`).
   - Mengelola periode semester dan mata kuliah di **`/mata-kuliah`**, serta jadwal kuliah/UTS/UAS dan deteksi kepadatan beban di **`/kalender`** (`P2`).
4. **Profil, Produktivitas, Riwayat, dan Kedaulatan Data (`/profile`, `/produktivitas`, `/riwayat-aktivitas`):**
   - Memantau biodata, 4 metrik belajar + *streak* harian `Asia/Jakarta`, serta menghapus akun mandiri secara permanen beserta pembersihan otomatis seluruh PDF via `hapus-akun-mandiri`.
   - Memantau ketepatan waktu dan beban kerja 7 hari di **`/produktivitas`**, serta riwayat aktivitas dan unduhan portabel **JSON/CSV** di **`/riwayat-aktivitas`** (`P2`).
5. **Pengaturan, Notifikasi Aktif, dan Bantuan (`/pengaturan/chat`, `/settings`, `/pengaturan`, `/bantuan`):**
   - Mengatur gaya AI (`/pengaturan/chat`), tema, ukuran teks, bahasa (`translations.ts` aktif pada navigasi dan modul inti `P2`), pengingat tenggat (`1..7` hari) + streak idempoten, membaca FAQ dinamis sesuai mode AI, serta mengirim laporan `umpan_balik`.

### Batasan Sistem yang Perlu Diketahui Pengguna
- **Format dan ukuran berkas:** Hanya mendukung PDF non-enkripsi dengan ukuran maksimal **`5 MB`**.
- **Jumlah halaman dan isi teks:** Sistem memproses maksimal **`20 halaman`** per dokumen dan mensyaratkan minimal **`100 karakter`** teks terekstrak.
- **Kuota dokumen:** Maksimal **`10 dokumen aktif`** per akun (dokumen yang diarsipkan keluar dari kuota aktif hingga batas gabungan **`30 dokumen`**).
- **Batas panjang input:** Pertanyaan chat dan input tugas natural maksimal **`1000 karakter`**, judul tugas **`150 karakter`**, bio **`120 karakter`**, dan laporan `5–2000 karakter`.
- **Batas laju (*Rate Limit*):** Maksimal **`20 chat/menit`** (`/chat`, `/tasks/parse`) dan **`5 pemrosesan AI/menit`** (`/documents/process`, regenerasi `/summary`, `/extract-tasks`, `/tasks/recommend`).

---

## 2. Petunjuk Instalasi dan Akses (*Installation Instructions*)

Untuk **pengguna akhir (mahasiswa)** pada lingkungan yang sudah dijalankan oleh tim atau administrator, gunakan peramban modern (Chrome / Edge / Firefox versi terkini) dan buka aplikasi aktif (`http://127.0.0.1:3000` lokal atau URL Vercel produksi).

Untuk pengembang/administrator yang menjalankan mandiri, ikuti **[README.md](../../README.md)** dan **[RUNBOOK_LOKAL.md](../panduan/RUNBOOK_LOKAL.md)** yang mencakup:
1. Menjalankan **11 berkas migrasi SQL** (`202611180001` s.d. `202612270001_admin_monitoring_maintenance.sql`) dan **2 Edge Functions** (`admin-pengguna` dan `hapus-akun-mandiri`).
2. Menyalakan **Ollama** lokal (`nomic-embed-text` dan `qwen2.5:3b`) atau mengonfigurasi **Gemini API** di `api/.env`.
3. Mengisi `web/.env.local` dan `api/.env`, lalu menjalankan FastAPI (`:8000`) dan Next.js (`:3000`).

---

## 3. Panduan Pengantar (*Introductory Manual* / Mulai Cepat)

Ikuti langkah berikut untuk memulai sesi belajar pertama Anda:

### Langkah 1 — Halaman Depan, Daftar Akun, atau Masuk
![Halaman awal publik PahaMIn](assets/landing-page.png)

1. Buka `http://127.0.0.1:3000`. Jika belum login, Anda akan melihat halaman awal **PahaMIn**. Klik **`Coba PahamIn`** atau **`Dapatkan gratis`** untuk menuju `/login` atau `/register`.
2. Jika baru pertama kali menggunakan aplikasi:
   - Klik **`Daftar`** di `/login` (atau buka `/register`).
   - Isi **Nama Lengkap**, **Email**, dan **Password (min. 8 karakter)** sesuai indikator syarat sandi, lalu klik **`Daftar`**.
3. Jika sudah punya akun, masuk lewat `/login` (email dan kata sandi atau tombol sosial **Discord** / **GitHub** / **Google** sesuai konfigurasi proyek). Akun mahasiswa langsung diarahkan ke `/ruang-paham` dalam kondisi Notebook baru, sedangkan akun administrator terverifikasi (`PAHAMIN_ADMIN_EMAIL` + `akses_admin()`) langsung diarahkan ke `/admin`.

### Langkah 2 — Kenali Tata Letak Aplikasi
- **Sidebar Kiri (Desktop) / Drawer (Mobile):**
  - **`Notebook baru`** — Memulai sesi dokumen baru di `/ruang-paham`.
  - **`Ruang Paham`** — Halaman tanya jawab materi PDF dan ringkasan.
  - **`Matriks Tugas`** — Halaman pengelolaan tugas 4 kuadran (`/matrix`).
  - **Konfigurasi → `Chat`** — Mengatur gaya penjelasan AI (`/pengaturan/chat`).
  - **Daftar `Percakapan`** — Riwayat dokumen PDF yang pernah Anda unggah lengkap dengan lencana status (`Siap`, `Memproses`, `Gagal`) dan tombol hapus.
  - **`Setelan & bantuan`** — Membuka preferensi tampilan dan tautan bantuan di `/settings`.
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

#### A. Mengunggah dan Memproses Dokumen PDF
1. Klik **`Notebook baru`** di sidebar (atau buka `/ruang-paham` kosong) untuk melihat layar **`Sederhanakan Materimu`** — *Semua materi jadi lebih mudah dipahami di sini*.
2. Unggah PDF lewat tombol **`Add +`** atau seret dan lepaskan berkas PDF ke jendela aplikasi hingga muncul area **`Lepaskan file PDF di sini untuk diunggah (maks. 5 MB)`**.
3. **Banner Status Dokumen:**
   - **`Menunggu pemrosesan dokumen.`** disertai tombol **`Proses sekarang`**.
   - **`Sedang mengekstrak teks dan membuat embedding RAG...`** saat backend PyMuPDF + Ollama mengekstrak dan mengindeks potongan dokumen.
   - Pesan kesalahan disertai tombol **`Coba lagi`** jika pemrosesan gagal.
   - **`Siap untuk tanya jawab (N halaman terindeks)`** saat dokumen siap digunakan.

#### B. Ringkasan Materi (`Ringkas Materi`, `Buat Ulang Ringkasan`, dan Tutup Otomatis / *Auto-Collapse*)
- Pada dokumen berstatus siap, klik **`Ringkas Materi`** untuk memunculkan kartu **`Ringkasan Materi`** beserta poin-poin utamanya (`Baru dibuat` pada generasi pertama; `Tersimpan` saat dimuat ulang dari cache basis data).
- Klik **`Buat Ulang Ringkasan`** kapan saja untuk meminta model menyusun ulang ringkasan.
- Begitu Anda mulai mengirim pertanyaan chat, kartu ringkasan **otomatis menutup (*collapse*)** agar area percakapan menjadi lega dan mudah di-scroll. Gunakan tombol **`Lihat Ringkasan`** / **`Tutup`** di kanan banner kapan saja untuk membuka atau menutupnya kembali.

#### C. Tanya Jawab RAG, Sitasi Halaman, dan Pengaman Anti-Halusinasi

![Jawaban RAG lengkap dengan sitasi halaman sumber](../qa/assets/screenshot_1_rag_chat_sitasi.png)

- Klik pil **`Gaya: Santai`** di atas banner dokumen (atau buka **Konfigurasi → Chat** di sidebar) bila ingin mengganti gaya penjelasan sebelum bertanya.
- Anda dapat langsung menekan tombol *quick prompt* (saat belum ada chat) atau mengetik pertanyaan di kolom **`Materi apa hari ini...`**. *(Catatan: tombol mikrofon dikte suara hanya bersifat eksperimental pada browser yang mendukung Web Speech API dan saat ini masuk kategori **Out of Scope** pengembangan penuh — gunakan input ketik teks sebagai jalur utama.)*
- Setiap jawaban relevan dilengkapi pil sumber seperti **`Halaman 1`**, **`Halaman 2`** yang menampilkan cuplikan konteks ketika diarahkan kursor (*hover*), serta tombol salin dan buat ulang jawaban.

![Penolakan aman Di luar cakupan materi pada pertanyaan luar dokumen](../qa/assets/screenshot_2_insufficient_context.png)

- Bila pertanyaan tidak berdasar pada isi dokumen (di bawah ambang kemiripan semantik terkalibrasi `0,65` dan tidak cocok kata kuncinya), asisten menampilkan penanda **`Di luar cakupan materi`** dengan pesan baku:
  > *"Informasi tersebut tidak ditemukan dalam materi."*

#### D. Mode Composer `Tugas` dan Riwayat Percakapan

![Riwayat chat Ruang Paham tetap tersimpan setelah dimuat ulang](../qa/assets/screenshot_3_pesan_chat_reloaded.png)

- Switch di bawah kotak input (**`Chat` | `Tugas`**) memungkinkan Anda menuliskan rencana aktivitas secara natural (mis. *"Kuis basis data Jumat dan presentasi kelompok minggu depan"*), menekan **`Susun`**, meninjau **`Hasil pemilahan`** (ubah judul, kuadran, atau tanggal tenggat), lalu menekan **`Simpan semua`** untuk langsung mengirimkannya ke `/matrix`.
- Seluruh riwayat chat tersimpan berurutan di basis data (`pesan_chat`). Klik judul dokumen di sidebar **`Percakapan`** untuk berpindah topik, atau hapus dokumen melalui ikon hapus di item sidebar untuk menghapus berkas beserta seluruh potongan dan riwayat chat-nya.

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
1. **Toolbar Atas (`Cari tugas...` dan Filter Status):**
   - Ketik kata kunci pada kotak **`Cari tugas...`** untuk menyaring daftar tugas secara instan.
   - Pilih tab **`Semua`**, **`Aktif`**, atau **`Selesai`**; di sebelah kanannya tampil ringkasan **`X/Y selesai`**.
2. **Menambah Tugas Lewat Bahasa Natural (`Susun`) atau `Tambah manual`:**
   - **Bahasa Natural:** Ketik satu atau beberapa kegiatan pada kolom **`Ceritakan tugasmu, mis. Besok kuliah jam 8, lalu kerjakan laporan`** di bagian bawah layar *(ikon mikrofon bersifat eksperimental dan masuk Out of Scope penuh rilis ini; gunakan ketik teks sebagai jalur utama)*, lalu klik **`Susun`** untuk meninjau hasil pemilahan kuadran dan tenggat sebelum disimpan.
   - **Tambah Manual dan Kalender Klik Tenggat:**

   ![Modal Tambah Tugas Manual dengan Jendela Kalender Klik Tenggat](assets/matrix-kalender-tenggat.png)

   - Klik ikon pensil (**`Tambah manual`**) di kiri tombol mikrofon untuk membuka modal **`Tambah Tugas Manual`**.
   - Isi **`Judul tugas`** (maks. `150` karakter), pilih **`Kuadran`** (`Do` / `Decide` / `Delegate` / `Delete`), lalu klik **`Tenggat`** untuk membuka jendela kalender interaktif.
   - Pilih tanggal cukup dengan mengklik hari pada kalender, klik pintasan **`Hari ini`** / **`Besok`** / **`+7 Hari`**, atau klik nama bulan/tahun di bagian atas kalender untuk berpindah bulan/tahun tanpa mengetik angka. Klik **`Tambah`** untuk menyimpan.
3. **Menandai Selesai, Memindah Kuadran, Sunting, dan Hapus:**
   - Klik kotak centang di sebelah kiri kartu tugas untuk menandai selesai/belum selesai (teks tugas tercoret dan hitungan selesai otomatis diperbarui).
   - **Pindah Kuadran (Seret dan Lepas atau Dialog Sunting):** Seret kartu ke kuadran lain menggunakan pegangan **`Seret tugas ...`**; perubahan langsung tampak (*Optimistic UI*) dan bertahan saat halaman dimuat ulang (`mendesak` dan `penting` ikut disesuaikan sesuai `BR-01`). Pada perangkat non-seret atau papan ketik, klik ikon pensil (**`Edit ...`**) lalu ubah **Kuadran**.
   - **Edit Tugas:** Klik ikon pensil pada kartu tugas untuk membuka dialog **`Edit Tugas`** (ubah judul, kuadran, dan tenggat), lalu klik **`Simpan`**.
   - **Hapus Tugas:** Klik ikon tempat sampah pada kartu tugas, lalu konfirmasi **`Hapus`** pada dialog **`Hapus tugas ini?`**.

---

### 4.4 Profil dan Statistik Aktivitas Belajar (`/profile`)

![Halaman Profil dan statistik streak belajar](../qa/assets/screenshot_4_profil_streak.png)

Di halaman **`Edit Profil`** (`/profile`), Anda dapat:
- Mengubah bagian **`Identitas`**: **`Nama Lengkap`**, **`Username`**, **`Nomor Telepon`**, dan **`Bio (Maksimal 120 karakter)`**. Bidang **`Email`** mengikuti akun login dan dikunci agar konsisten dengan autentikasi.
- Mengubah bagian **`Info Akademik`**: **`Institusi / Universitas`**, **`Jurusan / Program Studi`**, **`Semester / Tingkat`**, dan **`Kota / Domisili`**.
- Menyimpan pembaruan dengan tombol **`Simpan Perubahan`**.
- Melihat ringkasan **`Aktivitas Belajar`**: jumlah **`File diunggah`** (`READY`), **`Tugas dikerjakan`**, dan penghitung **`{streak} streak belajar!`**.
- Mengakhiri sesi akun melalui tombol **`Keluar dari Akun`**.

---

### 4.5 Gaya Penjelasan AI, Setelan Umum, dan Pusat Bantuan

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
  - **`Laporkan Bug`** dan **`Kirim Feedback`**: tulis keterangan (`5–2000 karakter`) lalu kirim; daftar laporan dan *feedback* Anda langsung tersimpan dan tampil pada riwayat kiriman di sisi kanan/bawah.

---

### 4.6 Tampilan Mobile (`360px`), Tema Gelap, dan Kontrol Papan Ketik

![Tampilan mobile 360px dengan tema gelap di Ruang Paham](../qa/assets/screenshot_5_sprint3_360px_dark_ui.png)

- **Layar Sempit (`360px`):** Sidebar otomatis berubah menjadi panel geser (*drawer*), 4 kuadran Matriks tersusun 1 kolom vertikal, dan seluruh halaman utama bebas scroll horizontal (`maxRight = 360`). Tekan ikon **`Buka menu navigasi`** di kiri atas untuk membuka menu, atau tekan **`Esc`** untuk menutup drawer maupun dialog yang aktif.
- **Navigasi Keyboard:** Seluruh tautan sidebar, komposer, pemilih kuadran, kalender klik, dialog edit/hapus, akordion FAQ, dan dropdown profil dapat dioperasikan memakai tombol **`Tab`** / **`Shift+Tab`**, **`Enter`**, dan **`Space`**.

---

### 4.7 Referensi Pesan Galat PDF dan Pemecahan Masalah (*Troubleshooting*)

| Kode Internal | Pesan yang Ditampilkan ke Pengguna | Penyebab Utama | Langkah Penyelesaian |
|---|---|---|---|
| `INVALID_PDF` / `CORRUPT` | `"Berkas PDF tidak valid atau rusak."` | Berkas bukan PDF valid, ekstensi diubah paksa, atau file korup. | Ekspor ulang materi ke PDF asli dari dokumen sumber lalu unggah kembali. |
| `ENCRYPTED` | `"Berkas PDF terenkripsi dan tidak dapat diproses."` | Berkas PDF dikunci kata sandi (*password-protected*). | Buka proteksi/cetak ke PDF tanpa password terlebih dahulu. |
| `EMPTY` | `"Berkas PDF tidak memiliki halaman."` | Dokumen PDF memiliki `0` halaman. | Periksa ulang file sebelum mengunggah. |
| `NO_TEXT` | `"Dokumen tidak memiliki cukup teks (kemungkinan hasil pindai)."` | Isi PDF hanya gambar scan dengan teks terekstrak kurang dari `100` karakter. | Jalankan OCR pada PDF agar teks dapat dibaca, lalu unggah ulang. |
| `FILE_TOO_LARGE` | `"Ukuran berkas PDF melebihi batas 5 MB."` | Ukuran berkas lebih besar dari `5 MB`. | Kompres PDF atau pecah menjadi beberapa berkas per bab (≤ `5 MB` dan ≤ `20` halaman). |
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

Mengacu pada standar operasional sistem PahaMIn, dokumentasi untuk **Administrator Sistem** mencakup konfigurasi lingkungan, basis data `14` tabel, layanan AI Lokal (`Ollama`) maupun Cloud (`Gemini`), keamanan, dan verifikasi sistem ([Runbook Lokal](../panduan/RUNBOOK_LOKAL.md)):

| Area Administrasi | Tanggung Jawab Utama Administrator | Rujukan Teknis |
|---|---|---|
| **Basis Data, Edge Functions, dan RLS Supabase** | Menjalankan **11 berkas migrasi SQL** (`202611180001` s.d. `202612270001_admin_monitoring_maintenance.sql`), menerapkan (*deploy*) **2 Edge Functions** (`admin-pengguna` dan `hapus-akun-mandiri`), memeriksa bucket privat `dokumen-pdf`, mengatur Auth (*Confirm email* OFF per `KD-01`, Redirect URLs, dan OAuth PKCE), serta memperbarui dan menjalankan verifikasi RLS 14 tabel. | [Runbook Lokal](../panduan/RUNBOOK_LOKAL.md), [database-design.md](../design/database-design.md), [verifikasi_crud_dan_rls.sql](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) |
| **Konfigurasi Lingkungan (`.env`)** | Mengatur `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `FASTAPI_URL`, dan `PAHAMIN_ADMIN_EMAIL` di `web/.env.local` (atau env hosting agar login admin lewat `/login` otomatis diarahkan ke `/admin`); serta `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET` (`dokumen-pdf`), `AI_PROVIDER` (`ollama`/`gemini`), `LLM_CONTEXT_TOKENS` (`4096`), dan `ENABLE_DOCS` (`false`) di `api/.env` tanpa `SUPABASE_SERVICE_ROLE_KEY` (`DD-02` / `DD-08`). | [Runbook Lokal](../panduan/RUNBOOK_LOKAL.md), [deployment-design.md](../design/deployment-design.md) |
| **Panel Operasional `/admin` dan Layanan AI** | Memantau metrik agregat sistem, kesehatan layanan dan rasio RAG (`AdminMonitoring`), mode `/maintenance`, batas model aktif (`GET /llm/limits`), moderasi status laporan `umpan_balik`, dan akun pengguna lewat `/admin`, serta menyalakan `ollama` (atau `Gemini`), FastAPI (`uvicorn`), dan Next.js. | [Runbook Lokal](../panduan/RUNBOOK_LOKAL.md), [README.md](../../README.md) |
| **Pengujian, RTM, dan Jaminan Mutu** | Menjalankan uji unit Python (**46/46**), uji unit gateway Node (**14/14**), Vitest (**149/149** pada 37 berkas = **209/209** total lokal), `tsc`, `eslint`, serta memelihara **RTM**, **DUPL**, dan daftar periksa rilis. | [RTM](../testing/DUPL.md), [DUPL.md](../testing/DUPL.md), [CI Workflow](../../.github/workflows/ci.yml) |
