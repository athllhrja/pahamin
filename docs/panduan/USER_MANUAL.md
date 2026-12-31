# Panduan Pengguna Akhir (*End-User Manual*) — PahaMIn

**Nama Produk:** PahaMIn (*Partner Belajar Mahasiswa Indonesia*)\
**Versi Aplikasi:** `v2.0.0`\
**Versi Dokumen:** `2.3.0`\
**Terakhir Diperbarui:** `2026-12-31`\
**Status:** `Draft`\
**Sasaran Pembaca:** Mahasiswa (Pengguna Akhir) dan Administrator Operasional (`/admin`)\
**Dokumen Rujukan Teknis:** [SKPL PahaMIn](../requirements/SKPL.md) (`v2.5.1`), [DPPL PahaMIn](../design/DPPL.md) (`v2.5.1`), [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md), dan [DUPL](../testing/DUPL.md)

---

## 1. Gambaran Umum dan Batasan Penggunaan

**PahaMIn** adalah aplikasi web produktivitas akademik untuk mahasiswa yang menggabungkan **asisten belajar berbasis dokumen PDF** dan **manajemen prioritas tugas berbasis Matriks Eisenhower** dalam satu ruang kerja pribadi.

### Peta Halaman Aplikasi

| Halaman | Peran | Kegunaan Utama |
|---|---|---|
| `/` | Publik | Halaman awal pengenalan fitur PahaMIn. |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Publik | Masuk akun, daftar akun baru, dan atur ulang kata sandi. |
| `/ruang-paham` | Mahasiswa | Asisten belajar PDF, ringkasan materi, ekstraksi tugas/jadwal dari PDF, dan komposer `Chat` \| `Tugas`. |
| `/matrix` | Mahasiswa | Papan prioritas tugas 4 kuadran (`Do`, `Decide`, `Delegate`, `Delete`) dan fitur `Saran AI`. |
| `/mata-kuliah` | Mahasiswa | Pengelolaan periode semester dan daftar mata kuliah (kode, warna, ikon). |
| `/kalender` | Mahasiswa | Kalender akademik bulanan, agenda kuliah/UTS/UAS, tenggat tugas, dan peringatan kepadatan jadwal. |
| `/produktivitas` | Mahasiswa | Rekap ketepatan waktu pengerjaan tugas (WIB), distribusi kuadran, dan beban kerja mingguan. |
| `/riwayat-aktivitas` | Mahasiswa | Linimasa aktivitas belajar dan ekspor data akun (**JSON** & **CSV**). |
| `/profile` | Mahasiswa | Ubah biodata, info akademik, ringkasan aktivitas belajar, keluar akun, dan hapus akun permanen. |
| `/settings` (alias `/pengaturan`) | Mahasiswa | Pengaturan tema, ukuran teks, bahasa, dan notifikasi pengingat. |
| `/pengaturan/chat` | Mahasiswa | Pemilihan gaya penjelasan AI (`Santai`, `Analogi`, `Step-by-step`). |
| `/bantuan` | Mahasiswa | Daftar pertanyaan umum (`FAQ`), laporkan bug, dan kirim *feedback*. |
| `/maintenance` | Publik / Sistem | Halaman pemberitahuan ketika sistem sedang dalam mode pemeliharaan oleh Administrator. |
| `/admin` | Administrator | Panel pengelolaan operasional khusus Administrator. |

### Batasan Penggunaan yang Perlu Diketahui
- **Berkas PDF:** Hanya mendukung berkas **PDF tanpa kunci kata sandi** berukuran maksimal **`5 MB`**.
- **Halaman dan isi teks:** Sistem membaca maksimal **`20 halaman`** pertama per dokumen dan membutuhkan minimal **`100 karakter`** teks yang dapat diseleksi (PDF hasil pindai gambar tanpa teks tidak dapat diproses).
- **Kuota dokumen:** Maksimal **`10 dokumen aktif`** per akun. Anda dapat mengarsipkan dokumen lama agar slot aktif kembali longgar, hingga batas total **`30 dokumen`** (gabungan aktif dan arsip).
- **Panjang teks:** Pertanyaan chat dan catatan tugas natural maksimal **`1000 karakter`**, judul tugas **`150 karakter`**, bio profil **`120 karakter`**, dan laporan/umpan balik **`5–2000 karakter`**.
- **Batas frekuensi permintaan:** Untuk menjaga kestabilan layanan, tanya jawab chat dan pemilahan tugas natural dibatasi **`20 kali per menit`**, sedangkan pemrosesan PDF, buat ulang ringkasan, ekstraksi tugas PDF, dan `Saran AI` dibatasi **`5 kali per menit`**.

### Catatan Ketersediaan Fitur
- **Fitur yang tersedia sebagian:** Pilihan bahasa **`English (Preview)`** baru menerjemahkan menu navigasi dan beberapa halaman utama; sebagian halaman, dialog, dan pesan pemberitahuan masih berbahasa Indonesia. Tombol **mikrofon (dikte suara)** bergantung pada dukungan peramban dan bersifat opsional; mengetik teks tetap menjadi cara utama.
- **Fitur yang tidak tersedia pada versi ini:** Pembuatan kuis atau bank soal otomatis, kolaborasi tim antarmahasiswa, pengelolaan SKS/KRS, mode luring (*offline*), serta pilihan zona waktu selain WIB (`Asia/Jakarta`).
- **Catatan verifikasi:** Sebagian fitur lanjutan (termasuk login OAuth Google, pembaruan versi PDF, pengalihan halaman pemeliharaan, dan beberapa halaman akademik/kalender pada lingkungan *hosting*) masih dalam tahap penyempurnaan verifikasi langsung. Jika Anda menemui kendala, laporkan melalui menu **`/bantuan`**.

---

## 2. Akses Aplikasi dan Mulai Cepat (*Quick Start*)

### Prasyarat Penggunaan
Gunakan peramban modern (Chrome, Edge, atau Firefox versi terkini) dan buka alamat aplikasi PahaMIn yang aktif. Untuk panduan instalasi mandiri di komputer lokal, lihat [README.md](../../README.md) dan [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md).

### Langkah 1 — Membuka Aplikasi dan Masuk Akun
![Halaman awal publik PahaMIn](assets/landing-page.png)

1. Buka halaman utama (`/`). Klik **`Coba PahamIn`** atau **`Dapatkan gratis`** untuk menuju `/login` atau `/register`.
2. **Daftar akun baru (`/register`):** Isi **Nama Lengkap**, **Email**, dan **Password** (`8–72` karakter, minimal 1 huruf besar, 1 huruf kecil, dan 1 angka), lalu klik **`Daftar`**.
3. **Masuk akun (`/login`):** Masukkan email dan kata sandi, atau pilih tombol **Google**, **GitHub**, atau **Discord** apabila diaktifkan pada layanan Anda. Akun mahasiswa akan diarahkan ke `/ruang-paham`, sedangkan akun administrator diarahkan ke `/admin`.

### Langkah 2 — Mengenal Navigasi Utama
- **Sidebar Kiri (Desktop) / Panel Geser (Mobile):**
  - **`Notebook baru`** — Memulai sesi belajar baru yang kosong di `/ruang-paham`.
  - **`Ruang Paham`** (`/ruang-paham`) — Asisten belajar PDF dan ringkasan materi.
  - **`Matriks Tugas`** (`/matrix`) — Papan prioritas tugas 4 kuadran Eisenhower.
  - **`Mata Kuliah`** (`/mata-kuliah`) — Pengelolaan semester dan mata kuliah.
  - **`Kalender Akademik`** (`/kalender`) — Jadwal kuliah, ujian, dan tenggat tugas.
  - **`Produktivitas`** (`/produktivitas`) — Rekap ketepatan waktu dan beban mingguan.
  - **`Riwayat & Ekspor`** (`/riwayat-aktivitas`) — Linimasa aktivitas dan unduh data JSON/CSV.
  - **Konfigurasi → `Chat`** (`/pengaturan/chat`) — Pilihan gaya penjelasan AI.
  - **Daftar `Percakapan`** — Daftar dokumen PDF Anda (dilengkapi tab **`Aktif`** | **`Arsip`**, filter **`Semua Kategori`**, status **`Siap`** / **`Memproses`** / **`Gagal`**, dan tombol hapus).
  - **`Setelan & bantuan`** (`/settings`) — Pengaturan tampilan, bahasa, notifikasi, dan pusat bantuan.
- **Header Atas:**
  - Tombol **`Buka menu navigasi`** (tampil di layar sempit/mobile).
  - Ikon lonceng **`Notifikasi`** untuk melihat pengingat tenggat dan *streak*, lengkap dengan tombol **`Tandai semua dibaca`**.
  - Ikon profil di kanan atas berisi menu **`Profil`**, **`Setelan & bantuan`**, dan **`Keluar`**.

### Langkah 3 — Sesi Belajar Pertama
1. Buka `/ruang-paham` dan pastikan tombol sakelar di bawah kotak input berada pada mode **`Chat`**.
2. Seret berkas PDF ke layar atau klik **`Add +`** untuk memilih berkas PDF (maksimal `5 MB`, `20` halaman).
3. Tunggu hingga banner dokumen menampilkan **`Siap untuk tanya jawab (N halaman terindeks)`**.
4. Klik **`Ringkas Materi`** untuk membaca ringkasan otomatis, atau ketik pertanyaan pada kolom **`Materi apa hari ini...`** lalu kirim.

---

## 3. Autentikasi, Privasi, dan Data Akun

### 3.1 Masuk, Pemulihan Kata Sandi dan Mode Pemeliharaan

![Halaman Login PahaMIn dengan OAuth Google, GitHub, dan Discord](assets/login-page.png)

- **Masuk (`/login`):** Tersedia kolom `Email`, `Password` (dengan ikon tampilkan/sembunyikan sandi), opsi `Remember me`, tombol **`Login`**, tautan **`Forgot Password?`**, serta tombol masuk sosial (**Google**, **GitHub**, **Discord**). Jika email atau kata sandi salah, sistem menampilkan pesan kesalahan umum demi keamanan akun.
- **Lupa Kata Sandi (`/forgot-password` → `/reset-password`):** Masukkan email terdaftar untuk menerima tautan pemulihan (pengiriman ulang dapat dilakukan setelah jeda `60 detik`), lalu buat kata sandi baru yang memenuhi aturan kekuatan sandi.
- **Halaman Pemeliharaan (`/maintenance`):** Jika Administrator mengaktifkan mode pemeliharaan, pengguna akan diarahkan sementara ke halaman **`Sedang Dalam Pemeliharaan`** yang menampilkan pesan dari pengelola, tombol **`Muat ulang`**, dan tautan **`Masuk sebagai admin`** khusus Administrator.

### 3.2 Privasi Pemrosesan AI: Mode Lokal vs Mode Cloud
Pada bagian bawah komposer di `/ruang-paham` dan bagian atas `/bantuan`, terdapat lencana yang menunjukkan mode pemrosesan AI yang sedang aktif:
- **`Mode Lokal Tanpa Kirim Keluar`:** Materi PDF dan pertanyaan Anda diproses secara lokal di perangkat/server tanpa dikirim ke layanan AI eksternal.
- **`Mode Cloud Terenkripsi`:** Materi PDF dan pertanyaan diproses melalui layanan AI *cloud* terenkripsi. Sebelum mengirim materi pertama kali dalam mode ini, sistem menampilkan dialog **`Persetujuan Pemrosesan AI Cloud`** — klik **`Setuju & Lanjutkan`** untuk menyetujui, atau **`Batal`** jika tidak ingin melanjutkan.

### 3.3 Riwayat Aktivitas dan Ekspor Data (`/riwayat-aktivitas`)

![Halaman Riwayat Aktivitas dan Ekspor Data Portabel JSON/CSV](assets/riwayat-aktivitas-aman.png)

1. **Ekspor Data Portabel:** Menampilkan ringkasan jumlah tugas, agenda, dokumen, dan mata kuliah pada akun Anda.
   - Klik **`Unduh JSON`** untuk menyimpan salinan data dalam format JSON (`pahamin-export-YYYY-MM-DD.json`).
   - Klik **`Unduh CSV`** untuk menyimpan salinan data dalam format tabel spreadsheet (`pahamin-export-YYYY-MM-DD.csv`).
2. **Linimasa Riwayat Aktivitas:** Menampilkan catatan aktivitas belajar Anda (zona waktu WIB), dilengkapi filter **`Semua`**, **`Tugas`**, **`Dokumen`**, dan **`Agenda`**.

### 3.4 Hapus Akun Permanen (`/profile`)
Anda dapat menghapus akun beserta seluruh data belajar secara mandiri:
1. Buka halaman **`/profile`** dan klik **`Hapus Akun Permanen`**.
2. Pada dialog konfirmasi, ketik frasa persis **`HAPUS AKUN`**, lalu konfirmasi.
3. Seluruh data profil, tugas, agenda, dokumen PDF, riwayat percakapan, serta akun Anda akan dihapus permanen dan tidak dapat dipulihkan kembali.

---

## 4. Ruang Paham — Asisten Belajar PDF (`/ruang-paham`)

![Tampilan awal Ruang Paham dengan navigasi lengkap, switch Chat/Tugas, dan lencana mode AI](assets/ruang-paham-beranda-aman.jpg)

### 4.1 Mengunggah, Mengelompokkan, Mengarsipkan, dan Memperbarui Versi PDF
1. Klik **`Notebook baru`** di sidebar untuk membuka layar **`Sederhanakan Materimu`**.
2. Klik **`Add +`** atau seret berkas PDF ke layar hingga muncul indikator **`Lepaskan file PDF di sini untuk diunggah (maks. 5 MB)`**.
3. **Status Dokumen pada Banner Atas:**
   - **`Menunggu pemrosesan dokumen.`** — tersedia tombol **`Proses sekarang`**.
   - **`Sedang mengekstrak teks dan membuat embedding RAG...`** — dokumen sedang dibaca sistem.
   - **Gagal sementara** — pesan penyebab ditampilkan beserta tombol **`Coba lagi`**.
   - **Gagal permanen** (berkas bukan PDF, terenkripsi, rusak, kosong, atau hasil pindai tanpa teks) — pesan penyebab ditampilkan beserta tombol **`Unggah ulang PDF valid`**.
   - **Perlu indeks ulang** (jika mode penyedia AI berubah) — tombol tersedia **`Indeks ulang`**.
   - **`Siap untuk tanya jawab (N halaman terindeks)`** — dokumen siap digunakan.
4. **Pengaturan Dokumen di Banner & Sidebar:**

   ![Filter tab Aktif/Arsip dan kategori dokumen pada daftar Percakapan di sidebar](assets/sidebar-filter-percakapan.png)

   - **Versi (`v1`, `v2`, ...):** Menunjukkan versi dokumen aktif.
   - **Kategori & Mata Kuliah:** Pilih kategori (**`Materi Kuliah`**, **`Silabus / RPS`**, **`Referensi / Jurnal`**, **`Lembar Tugas`**) dan kaitkan dengan mata kuliah. Gunakan tab **`Aktif`** | **`Arsip`** serta dropdown **`Semua Kategori`** di sidebar untuk menyaring daftar dokumen.
   - **`Perbarui Versi`:** Unggah berkas PDF versi terbaru untuk menggantikan materi lama sambil tetap menandai riwayat percakapan dari versi sebelumnya.
   - **`Arsipkan` / `Pulihkan`:** Dokumen yang diarsipkan tidak dihitung dalam kuota **`10 dokumen aktif`** dan tetap dapat dibaca ringkasannya atau dipulihkan selama slot aktif tersedia.

### 4.2 Ringkas Materi (`Ringkas Materi` dan *Auto-Collapse*)

![Tampilan Ruang Paham dengan kartu Ringkasan Materi terbuka](assets/ruang-paham-ringkasan-aman.jpg)

- Klik **`Ringkas Materi`** pada dokumen yang sudah siap untuk menampilkan ringkasan dan poin-poin utama (label **`Baru dibuat`** saat pertama kali dibuat, atau **`Tersimpan`** saat dibuka kembali).
- Klik **`Buat Ulang Ringkasan`** jika ingin menyusun ulang ringkasan.
- Saat Anda mulai mengirim pertanyaan di kolom chat, panel ringkasan **menutup otomatis** agar ruang percakapan lebih luas. Klik **`Lihat Ringkasan`** atau **`Tutup`** di kanan atas banner kapan saja untuk membuka atau menutupnya kembali.

### 4.3 Tanya Jawab Materi, 3 Gaya Penjelasan, Sitasi Halaman, dan Anti-Halusinasi

![Jawaban Ruang Paham lengkap dengan sitasi halaman sumber](assets/rag-chat-sitasi-aman.jpg)

- **3 Gaya Penjelasan:** Pilih gaya **`Santai`**, **`Analogi`**, atau **`Step-by-step`** melalui menu **Konfigurasi → `Chat`** (`/pengaturan/chat`).
- **Mengajukan Pertanyaan:** Pilih salah satu saran pertanyaan cepat pada dokumen baru, atau ketik pertanyaan Anda pada kolom **`Materi apa hari ini...`** (maksimal `1000` karakter) lalu kirim.
- **Sitasi Halaman Sumber:** Setiap jawaban yang ditemukan dalam materi dilengkapi tombol rujukan halaman seperti **`Halaman 1`**, **`Halaman 4`**, dan seterusnya, beserta tombol **`Salin`** untuk menyalin jawaban.

![Penolakan aman Di luar cakupan materi pada pertanyaan di luar isi dokumen](assets/rag-insufficient-context-aman.jpg)

- **Pengaman Anti-Halusinasi:** Apabila pertanyaan Anda tidak dibahas di dalam dokumen PDF aktif, asisten tidak mengarang jawaban dan menampilkan lencana **`Di luar cakupan materi`** dengan pesan:
  > *"Informasi tersebut tidak ditemukan dalam materi."*

### 4.4 Ekstrak Tugas dan Jadwal dari PDF
Pada dokumen yang sudah siap dan tidak diarsipkan, klik **`Ekstrak Tugas & Jadwal`** di banner dokumen:
1. Sistem membaca isi dokumen (misalnya silabus atau RPS) untuk menemukan daftar tugas dan jadwal penting (maksimal `20` item).
2. Hasil ekstraksi ditampilkan sebagai **draf tinjauan** — Anda dapat mengubah judul, kuadran, dan tenggat atau menghapus item sebelum menyimpannya ke **`Matriks Tugas`**.

### 4.5 Mode Komposer `Chat` | `Tugas`

![Mode komposer Tugas di Ruang Paham dengan kotak input kegiatan dan tombol Susun](assets/komposer-mode-tugas-aman.jpg)

- Geser tombol sakelar di bawah kotak input ke **`Tugas`** untuk menuliskan beberapa rencana kegiatan dalam bahasa sehari-hari (atau pilih salah satu contoh di bawah kotak input), lalu klik **`Susun`**.
- Tinjau daftar **`Hasil pemilahan`** (Anda dapat mengubah judul, kuadran, atau tenggat setiap item), lalu klik **`Simpan semua`** untuk memasukkannya ke `/matrix`.
- **Catatan Penggunaan:**
  - Jika layanan AI sedang tidak tersedia saat memilah kalimat, sistem otomatis menggunakan pemilah lokal dengan penanda **`Mode lokal`**.
  - Jika sebagian item gagal disimpan atau proses dibatalkan di tengah jalan, item yang belum tersimpan tetap tertinggal di daftar draf agar dapat Anda coba simpan ulang.
  - Hindari memuat ulang (*refresh*) halaman saat proses penyimpanan sedang berlangsung; jika halaman telanjur dimuat ulang, periksa `/matrix` terlebih dahulu sebelum mengulang input.

---

## 5. Matriks Tugas, Mata Kuliah dan Kalender Akademik

### 5.1 Matriks Tugas Eisenhower (`/matrix`)

![Halaman Matriks Tugas Eisenhower 4 Kuadran dengan filter Arsip, tombol Saran AI, dan komposer natural](assets/matrix-eisenhower-v2-aman.jpg)

| Kuadran | Label di UI | Subjudul Prioritas | Penggunaan yang Disarankan |
|---|---|---|---|
| **Q1** | **`Do`** | `URGENT & IMPORTANT` | Mendesak dan penting — kerjakan segera (tenggat dekat, kuis besok). |
| **Q2** | **`Decide`** | `IMPORTANT, NOT URGENT` | Penting tetapi tidak mendesak — jadwalkan rutin (skripsi, persiapan UTS). |
| **Q3** | **`Delegate`** | `URGENT, NOT IMPORTANT` | Mendesak tetapi berdampak kecil — selesaikan cepat atau delegasikan. |
| **Q4** | **`Delete`** | `NEITHER` | Tidak mendesak dan tidak penting — evaluasi atau tunda/hapus. |

#### Fitur dan Cara Menggunakan `/matrix`
1. **Pencarian & Filter Toolbar:**
   - Gunakan kotak **`Cari tugas…`**, tab filter status (**`Semua`**, **`Aktif`**, **`Selesai`**, **`Arsip`**), serta dropdown filter **Mata Kuliah** untuk menyaring tampilan tanpa mengubah urutan tugas.
2. **Menambah Tugas (Bahasa Natural atau Manual):**
   - **Bahasa Natural:** Ketik satu atau beberapa kegiatan pada kotak komposer di bagian bawah, lalu klik **`Susun`** untuk meninjau draf sebelum disimpan.
   - **Tambah Manual & Kalender Klik Tenggat:**

   ![Modal Tambah Tugas Manual dengan kalender klik tenggat](assets/matrix-kalender-tenggat.jpg)

   - Klik ikon tambah manual di komposer untuk membuka dialog **`Tambah Tugas`**, isi **Judul tugas** (maksimal `150` karakter), pilih **Kuadran** (`Do`, `Decide`, `Delegate`, `Delete`), pilih **Tenggat** melalui kalender klik (tersedia pintasan **`Hari ini`**, **`Besok`**, **`+7 Hari`**; tanggal lampau memerlukan konfirmasi tambahan), lalu klik **`Tambah`**.
   - Untuk mengatur rincian tambahan seperti **Mata Kuliah**, **Tautan Dokumen PDF**, **Estimasi Durasi (menit)**, **Prasyarat Tugas**, atau **Pengulangan Tugas**, buka menu **Edit** pada kartu tugas.
3. **Memindahkan Kuadran (*Drag-and-Drop* & Papan Ketik):**
   - Seret kartu tugas ke kuadran tujuan untuk mengubah prioritasnya secara langsung. Jika tugas yang sama diubah dari tab/perangkat lain secara bersamaan, sistem akan memuat data terbaru dan menampilkan pemberitahuan agar perubahan tidak saling menimpa.
   - Tanpa menyeret, Anda juga dapat membuka tombol **Edit** pada kartu tugas untuk mengganti kuadran atau statusnya.
4. **Penanda `Terlambat`, Prasyarat & *Override*:**
   - Tugas aktif yang melewati tenggat (zona waktu WIB) otomatis menampilkan penanda **`Terlambat`**. Khusus tugas terlambat di kuadran **`Decide`**, tersedia tombol saran untuk menaikkannya ke kuadran **`Do`**.
   - Jika tugas memiliki **Prasyarat Tugas** yang belum selesai, sistem akan menampilkan dialog konfirmasi sebelum Anda tetap menandainya selesai.
5. **Rekomendasi Prioritas (`Saran AI`):**
   - Klik **`Saran AI`** di kanan atas toolbar `/matrix` untuk mendapatkan saran urutan pengerjaan dan penyesuaian kuadran berdasarkan tugas aktif dan jadwal ujian mendatang.
   - Seluruh saran bersifat usulan; perubahan hanya diterapkan pada item yang Anda centang dan konfirmasi. Jika layanan AI sedang tidak tersedia, sistem menampilkan rekomendasi lokal sebagai alternatif.

### 5.2 Semester dan Mata Kuliah (`/mata-kuliah`)

![Halaman Semester dan Mata Kuliah dengan bagian Periode Semester dan Daftar Mata Kuliah](assets/mata-kuliah-aman.png)

Halaman **`Semester & Mata Kuliah`** membantu Anda mengelompokkan tugas, agenda kalender, dan dokumen PDF per semester.

#### A. Mengelola Periode Semester
1. Klik **`Tambah Semester`**, isi **`Nama Semester`** (mis. *"Ganjil 2026/2027"*), pilih **`Tanggal Mulai`** dan **`Tanggal Selesai`**, lalu klik **`Simpan`**.
2. Pada setiap kartu semester tersedia status **`Aktif`** atau **`Diarsipkan`**:
   - Klik **`Arsipkan`** / **`Aktifkan`** untuk mengubah status keaktifan semester.
   - Klik ikon pensil untuk memperbarui detail semester, lalu klik **`Perbarui`**.
   - Klik ikon tempat sampah dan konfirmasi **`Hapus`**. Menghapus semester tidak menghapus mata kuliah di dalamnya (mata kuliah tetap tersimpan sebagai mata kuliah umum tanpa semester).

#### B. Mengelola Daftar Mata Kuliah
1. Gunakan dropdown filter di kanan atas untuk menyaring tampilan: **`Semester Aktif & Umum`**, **`Semua Semester`**, **`Tanpa Semester`**, atau pilih semester tertentu.
2. Klik **`Tambah Mata Kuliah`**, lalu isi **`Nama Mata Kuliah`**, **`Kode (Opsional)`**, **`Periode Semester`**, **`Ikon Non-Warna`**, dan **Warna**. Periksa **`Pratinjau`** sebelum menekan **`Simpan`**.
3. Gunakan ikon pensil untuk menyunting atau ikon tempat sampah untuk menghapus mata kuliah. Menghapus mata kuliah tidak menghapus tugas maupun dokumen PDF yang pernah ditautkan.

### 5.3 Kalender Akademik dan Peringatan Kepadatan Ujian (`/kalender`)

![Halaman Kalender Akademik bulanan WIB dengan tombol Tambah Agenda dan panel Detail harian](assets/kalender-akademik-aman.png)

Halaman **`Kalender Akademik`** menyatukan agenda perkuliahan/ujian dan tenggat tugas aktif dalam tampilan bulanan (`Sen`–`Min`) berbasis zona waktu **WIB (`Asia/Jakarta`)**.

#### A. Menjelajah Kalender dan Menambah Agenda
1. Gunakan tombol **`Hari ini`** atau panah bulan sebelumnya/berikutnya untuk berpindah bulan. Setiap tanggal menampilkan ringkasan jumlah agenda (**`N agd`**) dan tenggat tugas (**`N tgs`**).
2. Klik **`Tambah Agenda`** (atau **`+ Agenda`** di panel kanan) lalu isi **`Judul Agenda`**, **`Jenis Agenda`** (**`Kuliah`**, **`UTS`**, **`UAS`**, atau **`Kegiatan Akademik`**), **`Mata Kuliah`**, serta waktu **`Mulai (WIB)`** dan **`Selesai (WIB)`**, lalu klik **`Tambah Agenda`**.

#### B. Panel Detail Harian dan Peringatan Kepadatan
- Klik tanggal mana saja untuk melihat daftar **Agenda** (beserta tombol ubah dan hapus) dan daftar **Tenggat Tugas** pada hari tersebut di panel **`Detail`**.
- Sistem otomatis menandai tanggal dengan ikon peringatan segitiga kuning apabila:
  - **`Beban Padat (N tugas)`:** terdapat **`≥ 3` tugas aktif** bertenggat pada tanggal yang sama.
  - **`Dekat Jadwal Ujian`:** terdapat tugas aktif pada hari yang sama atau **`1–2` hari sebelum** jadwal **`UTS`** / **`UAS`**.
  - **`Padat & Dekat Ujian (N tugas)`:** kepadatan tugas dan kedekatan jadwal ujian terjadi bersamaan.

---

## 6. Produktivitas, Profil, Pengaturan dan Pusat Bantuan

### 6.1 Rekap Produktivitas (`/produktivitas`)

![Halaman Rekap Produktivitas dengan 4 kartu metrik WIB, Distribusi Kuadran Eisenhower, dan Analisis Beban Tugas Mingguan](assets/produktivitas-aman.png)

Halaman **`Rekap Produktivitas`** merangkum perkembangan pengerjaan tugas Anda (zona waktu WIB):
- **Filter:** Pilih **Semester** dan rentang waktu (**`7 Hari`**, **`30 Hari`**, atau **`Semua`**).
- **4 Kartu Metrik Utama:** **`Selesai Tepat Waktu`**, **`Selesai Terlambat`**, **`Rasio Tepat Waktu`** (`%`), dan **`Aktif Terlambat Saat Ini`**.
- **`Distribusi Kuadran Eisenhower`:** Grafik proporsi tugas aktif dan selesai di setiap kuadran.
- **`Analisis Beban Tugas Mingguan (7 Hari)`:** Menampilkan peringatan otomatis (**`Beban Minggu Ini Padat`** atau **`Mendekati Jadwal Ujian (UTS/UAS)`**), ringkasan **`Tugas Aktif 7 Hari`**, **`Total Estimasi Durasi`**, **`Belum Ada Estimasi`**, serta rincian beban per kuadran dan per mata kuliah.

### 6.2 Profil dan Statistik Aktivitas Belajar (`/profile`)

![Halaman Edit Profil dan kartu Aktivitas Belajar](assets/profil-aktivitas-belajar-aman.png)

Di halaman **`Edit Profil`** (`/profile`), Anda dapat:
- Memperbarui **`Identitas`** (`Nama Lengkap`, `Username`, `Nomor Telepon`, dan `Bio` maksimal `120` karakter; kolom `Email` mengikuti akun terdaftar).
- Memperbarui **`Info Akademik`** (`Institusi / Universitas`, `Jurusan / Program Studi`, `Semester / Tingkat`, dan `Kota / Domisili`), lalu menekan **`Simpan Perubahan`**.
- Membuka pintasan **`Riwayat & Ekspor Data`** di kanan atas untuk mengunduh salinan data akun.
- Memantau kartu **`Aktivitas Belajar`**: **`Dokumen siap`**, **`Tugas selesai`**, **`Pertanyaan diajukan`**, serta penghitung **`streak belajar!`** harian (zona waktu WIB).
- Mengakhiri sesi melalui **`Keluar dari Akun`** atau menghapus akun secara permanen melalui **`Hapus Akun Permanen`** (lihat §3.4).

### 6.3 Gaya Penjelasan AI, Setelan Preferensi dan Pusat Bantuan

#### A. Gaya Penjelasan Chat (`/pengaturan/chat`)

![Halaman Gaya Penjelasan di /pengaturan/chat](assets/pengaturan-chat-aman.png)

Pilih gaya penyampaian jawaban AI yang paling nyaman bagi Anda: **`Santai`**, **`Analogi`**, atau **`Step-by-step`**. Pilihan langsung tersimpan dan digunakan pada percakapan Ruang Paham berikutnya.

#### B. Setelan Preferensi (`/settings` atau `/pengaturan`)

![Halaman Setelan dan Bantuan dalam tema Gelap (Dark)](assets/settings-tema-dark-aman.jpg)

- **`Tema`**: **`Terang (Light)`**, **`Gelap (Dark)`**, atau **`Ikuti Sistem`**.
- **`Ukuran Teks`**: **`Kecil`**, **`Normal`**, atau **`Besar`**.
- **`Bahasa`**: **`Bahasa Indonesia`** atau **`English (Preview)`** *(terjemahan Bahasa Inggris saat ini baru mencakup sebagian menu dan halaman utama)*.
- **`Preferensi Notifikasi`**:
  - **`Pengingat Tugas`** (`Aktif` / `Mati`): mengaktifkan pengingat tugas dengan pilihan **`Ambang Pengingat Tenggat`** **`1`–`7` hari** sebelum tenggat.
  - **Pengingat *Streak***: mengingatkan Anda menjaga rangkaian belajar harian.
  - Semua pengingat tampil pada ikon lonceng **`Notifikasi`** di header atas; klik item untuk menandai dibaca atau klik **`Tandai semua dibaca`**.

  ![Panel Notifikasi Header menampilkan pengingat Jaga Streak Hari Ini dan tombol Tandai semua dibaca](assets/panel-notifikasi.png)

- Klik **`FAQ, Bug & Feedback`** untuk membuka halaman **`/bantuan`**.

#### C. Pusat Bantuan (`/bantuan`)

![Halaman Pusat Bantuan dengan tab FAQ, Laporkan Bug, dan Kirim Feedback](assets/bantuan-faq-aman.png)

- **`FAQ`**: Daftar pertanyaan umum mengenai syarat PDF, alasan jawaban di luar materi, cara kerja Matriks Eisenhower, dan privasi dokumen.
- **`Laporkan Bug`** & **`Kirim Feedback`**: Kirim laporan kendala atau saran (`5–2000` karakter) dan pantau status penanganannya pada riwayat kiriman Anda. Klik **`Kembali ke Setelan`** untuk kembali ke `/settings`.

### 6.4 Tampilan Mobile (`360px`), Tema Gelap dan Kontrol Papan Ketik

![Tampilan mobile 360px dengan tema gelap di Ruang Paham](assets/mobile-360px-dark.jpg)

- **Tampilan Mobile (`360px`):** Navigasi kiri berubah menjadi panel geser yang dapat dibuka melalui tombol menu di kiri atas, sedangkan papan Matriks tersusun satu kolom vertikal agar nyaman dibaca di layar ponsel.
- **Tema Gelap:** Seluruh halaman utama mendukung mode gelap yang dapat diatur melalui `/settings`.
- **Kontrol Papan Ketik:** Menu navigasi, komposer, dialog, kalender, dan akordion FAQ dapat dioperasikan menggunakan tombol **`Tab`** / **`Shift+Tab`**, **`Enter`**, **`Space`**, dan **`Esc`** untuk menutup panel/dialog.

### 6.5 Pemecahan Masalah Umum PDF

| Pesan di Aplikasi | Penyebab Utama | Langkah Penyelesaian |
|---|---|---|
| *"Berkas PDF tidak valid atau rusak."* | Berkas bukan PDF asli atau rusak. | Ekspor ulang materi ke format PDF lalu klik **`Unggah ulang PDF valid`**. |
| *"Berkas PDF terenkripsi dan tidak dapat diproses."* | PDF terkunci kata sandi. | Buka kunci kata sandi PDF terlebih dahulu, lalu unggah ulang. |
| *"Berkas PDF tidak memiliki halaman."* | Dokumen kosong (`0` halaman). | Periksa kembali isi berkas sebelum mengunggah. |
| *"Dokumen tidak memiliki cukup teks (kemungkinan hasil pindai)."* | PDF berupa gambar pindai dengan teks `< 100` karakter. | Ubah PDF pindai dengan OCR agar teks dapat diseleksi, lalu unggah ulang. |
| *"Ukuran berkas PDF melebihi batas 5 MB."* | Ukuran berkas melebihi `5 MB`. | Kompres PDF atau pecah per bab (≤ `5 MB` dan ≤ `20` halaman). |
| *"Pemrosesan dokumen melewati batas waktu. Silakan coba lagi."* | Layanan AI sedang sibuk atau waktu proses habis. | Tunggu beberapa saat lalu klik **`Coba lagi`**. |
| *"Layanan AI lokal atau penyimpanan sedang tidak tersedia."* | Layanan AI atau jaringan sedang terganggu. | Pastikan koneksi stabil atau layanan lokal sedang berjalan, lalu coba lagi. |
| *"Batas maksimal 10 dokumen per akun telah tercapai."* | Kuota `10` dokumen aktif (atau total `30` dokumen) sudah penuh. | Arsipkan dokumen lama atau hapus dokumen yang tidak diperlukan di daftar **`Percakapan`**. |

### 6.6 Pertanyaan Umum (*FAQ*)
1. **Apakah isi PDF saya dapat dilihat mahasiswa lain?**\
   Tidak. Dokumen PDF, riwayat percakapan, tugas, agenda, preferensi, dan laporan Anda disimpan terpisah per akun sehingga hanya pemilik akun yang dapat mengaksesnya.
2. **Mengapa jawaban Ruang Paham muncul `Di luar cakupan materi`?**\
   Ruang Paham membatasi jawaban hanya pada isi `20` halaman pertama dokumen PDF aktif agar tidak mengarang informasi di luar materi kuliah Anda.
3. **Bagaimana cara membuka kembali ringkasan materi setelah mulai bertanya?**\
   Panel ringkasan menutup otomatis agar ruang chat lebih lega. Klik **`Lihat Ringkasan`** pada banner dokumen bagian atas untuk membukanya kembali kapan saja.

---

## 7. Panduan Khusus Peran Administrator (`/admin`)

Bagian ini ditujukan khusus bagi **Administrator Operasional** PahaMIn. Pengguna mahasiswa tidak memiliki akses ke halaman `/admin`.

### 7.1 Cara Masuk Panel `/admin`
- Masuk melalui halaman **`/login`** atau buka langsung **`/admin`** menggunakan akun Administrator yang telah didaftarkan oleh pengelola sistem.
- Setelah terverifikasi, Administrator diarahkan langsung ke panel **`/admin`**. Percobaan masuk yang gagal berulang kali (`5` kali dalam `15` menit) akan ditahan sementara demi keamanan.

### 7.2 Menu dan Fitur Panel Operasional `/admin`

![Panel Admin Ringkasan dan Pemantauan Sistem](../qa/assets/v2_admin_ringkasan.png)

1. **Ringkasan & Pemantauan (`menu=ringkasan`):**
   - Menampilkan ringkasan angka agregat pengguna, dokumen, tugas, dan laporan umpan balik (tanpa menampilkan isi pribadi tugas, PDF, atau percakapan mahasiswa).
   - Menampilkan panel pemantauan status layanan serta informasi batas penggunaan model AI yang sedang aktif.

![Panel Admin Manajemen Pengguna](../qa/assets/v2_admin_pengguna-aman.png)

2. **Manajemen Pengguna (`menu=pengguna`):**
   - Mencari akun berdasarkan nama atau email dengan paginasi `20` baris per halaman.
   - Menambah akun baru atau menghapus akun pengguna non-admin yang tidak lagi memiliki berkas PDF.

![Panel Admin Moderasi Umpan Balik](../qa/assets/v2_admin_umpan_balik-aman.png)

3. **Moderasi Umpan Balik (`menu=umpan-balik`):**
   - Menyaring laporan bug dan saran mahasiswa berdasarkan **jenis** (`Semua jenis`, `Bug`, `Saran`) dan **tanggal**, lalu memperbarui status penanganan (`baru`, `diproses`, `selesai`). *(Pencarian kata kunci hanya tersedia pada tab `Pengguna`.)*

4. **Pemeliharaan Sistem (`menu=pemeliharaan`):**
   - Mengaktifkan atau menonaktifkan halaman **`/maintenance`** beserta pesan pemberitahuan bagi pengguna. Administrator tetap dapat mengakses `/admin` selama mode pemeliharaan aktif.

> Untuk panduan instalasi teknis, konfigurasi variabel lingkungan, migrasi basis data, dan status pengujian sistem, lihat [RUNBOOK_LOKAL.md](RUNBOOK_LOKAL.md), [DPPL.md](../design/DPPL.md), dan [DUPL.md](../testing/DUPL.md).

---

## 8. Struktur Manual dan Acuan W10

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

---

## 9. Riwayat Revisi

| Versi Dokumen | Tanggal | Ringkasan | Dasar |
|---|---|---|---|
| `2.1.0` | `2026-12-29` | Menetapkan dokumen sebagai canonical master, mencatat keterbatasan materi W10, memperjelas risiko retry fallback, dan membedakan versi dokumen dari versi aplikasi/baseline isi teknis. | Koreksi terkendali pasca Stage 5; inspeksi source pada `HEAD` `10e7d5d8...` |
| `2.1.1` | `2026-12-29` | Mengganti catatan W10 berbasis PDF materi yang tersedia, memetakan lima area dokumentasi ke manual dan Runbook, serta membedakan ketentuan W10 dari rubrik/template khusus dosen yang belum tersedia. Status penyelesaian pengembangan tetap tidak diklaim. | Controlled correction berdasarkan PDF W10 lampiran pengguna dan verifikasi independen pasca Stage 5. |
| `2.1.2` | `2026-12-29` | Menegaskan PDF W10 sebagai sumber audit yang tersedia, ketentuan cakupan menyeluruh lima area halaman 21, dan status `NOT VERIFIABLE` untuk rubrik/template khusus dosen yang belum tersedia. Memisahkan pernyataan waktu penyusunan di halaman 22 dari status pengembangan PahaMIn yang tidak terbukti selesai. | Koreksi terkontrol berdasarkan PDF W10 lampiran pengguna dan pemeriksaan repository. |
| `2.2.0` | `2026-12-31` | Penyelarasan faktual terhadap `SKPL.md v2.5.0`, `DPPL.md v2.5.0`, `DUPL.md v2.6.5`, `ADR-13` (`Accepted`, Opsi A), dan kode aktual `HEAD 6699c04`: menambahkan pembedaan status fitur, memperbarui jalur konfirmasi draf tugas §4.5, meluruskan tombol banner dokumen §4.1, tab filter `/matrix` §5.1, serta parameter `menu=umpan-balik` dan filter §7.2. | Audit dan revisi faktual `USER_MANUAL.md` terhadap `HEAD 6699c04`, `SKPL.md v2.5.0`, dan `DPPL.md v2.5.0`. |
| `2.3.0` | `2026-12-31` | Revisi terbatas berorientasi pengguna: (1) mengganti 9 screenshot aktual pada §4.2, §4.3 (2 gambar), §4.5, §5.1, §6.2, §6.3 A, §6.3 C, dan §6.4 sesuai urutan lampiran dan menghapus rujukan gambar lama yang digantikan; (2) menyederhanakan bahasa ke sudut pandang pengguna akhir tanpa rincian arsitektur internal, API/database, atau laporan audit teknis; serta (3) memindahkan bagian `Struktur Manual dan Acuan W10` (§8) dan `Riwayat Revisi` (§9) ke akhir dokumen secara utuh. | Revisi terbatas `USER_MANUAL.md` dan pembaruan aset screenshot aktual (`2026-12-31`). |
