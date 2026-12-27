# Product Requirements Document PahaMIn

| Informasi | Nilai |
|---|---|
| Produk | PahaMIn (*Partner Belajar Mahasiswa Indonesia*) |
| Tim | INTERCORP |
| Status dokumen | Tersinkron ke `SKPL v2.1.0` / `DPPL v2.1.0` untuk target rilis aplikasi **`v2.0.0`** (`P0 + P1 + P2`) |
| Versi | 2.1 |
| Terakhir diperbarui | 27 Desember 2026 |
| Sumber utama | Keputusan scope terbaru, [SKPL PahaMIn](../requirements/SKPL.md), [DPPL PahaMIn](../design/DPPL.md), [Panduan Persiapan Tim](../panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.md), serta `docs/panduan/UI_DESIGN_REFERENCE.md` dan ekspor layar Figma *(artefak Project Charter/PMP tersimpan terpisah pada cabang `manajemen-proyek-TIK`)* |

> [!NOTE]
> Dokumen ini merupakan **Product Requirements Document (PRD) (`v2.1`)** yang menyelaraskan evolusi rilis `v1.0.0`–`v1.3.0` serta ekspansi cakupan bisnis dan aturan bisnis pada **[SKPL PahaMIn v2.1.0](../requirements/SKPL.md)** dan **[DPPL PahaMIn v2.1.0](../design/DPPL.md)** (`P0`, `P1`, dan `P2`). Spesifikasi kebutuhan rinci (`87 FR`, `54 NFR`), aturan bisnis (`BR-01`–`BR-21` dan usulan `BR-22`–`BR-25`), serta desain teknis rinci dikelola pada direktori standar [`docs/requirements/`](../requirements/) dan [`docs/design/`](../design/).

---

## 1. Ringkasan Produk

PahaMIn adalah aplikasi web produktivitas dan asisten belajar akademik untuk mahasiswa Indonesia yang menggabungkan pengelolaan prioritas tugas berbasis **Matriks Eisenhower**, pengorganisasian akademik (**periode semester, mata kuliah, kalender ujian/agenda**), analisis produktivitas serta pengingat aktif, dan **Ruang Paham** — asisten dokumen PDF berbasis *Retrieval-Augmented Generation* (RAG) anti-halusinasi.

Desain UI/UX inti tersedia di Figma (`docs/design-reference/figma-exports/`). Implementasi tetap berpegang pada arah visual tersebut sesuai `docs/panduan/UI_DESIGN_REFERENCE.md` dan `docs/panduan/.cursorrules`. Penambahan antarmuka untuk fitur `v2.0` (`ACAD`, `PROD`, kalender, pusat notifikasi, dan kedaulatan privasi) wajib mengikuti token warna, tipografi, dan pola shell Figma yang telah disetujui.

---

## 2. Masalah dan Tujuan

### 2.1 Masalah Pengguna

- Mahasiswa memiliki banyak tugas lintas mata kuliah dan kesulitan menentukan prioritas yang perlu dikerjakan lebih dahulu.
- Tugas sering menumpuk menjelang ujian karena jadwal kuliah/ujian dan tenggat tugas tidak terhubung dalam satu pandangan beban kerja.
- Mahasiswa perlu memahami materi akademik PDF yang panjang secara cepat tanpa tersesat pada jawaban AI yang mengarang (halusinasi).
- Mahasiswa membutuhkan pengingat tenggat, evaluasi progres ketepatan waktu, serta kendali penuh atas privasi dan kepemilikan datanya.

### 2.2 Tujuan Produk (`BG-01` s.d. `BG-05`)

1. **`BG-01` — Prioritasi dan Siklus Tugas Efektif:** Membantu mahasiswa mengelompokkan, memantau progres status, menjadwalkan ulang keterlambatan, dan menyelesaikan tugas dalam empat kuadran prioritas Eisenhower tanpa beban kognitif berlebih.
2. **`BG-02` — Pemahaman Materi Berbasis Bukti:** Membantu mahasiswa memperoleh ringkasan materi, jawaban RAG bersitasi halaman yang terverifikasi, serta ekstraksi draf tugas/jadwal dari dokumen PDF miliknya.
3. **`BG-03` — Keterpaduan Perencanaan Akademik:** Menghubungkan tugas Matriks dan dokumen materi dengan mata kuliah, periode semester aktif, dan jadwal ujian/kegiatan akademik untuk mendeteksi kepadatan beban waktu.
4. **`BG-04` — Progres, Pengingat, dan Kedaulatan Data:** Menyediakan analitik produktivitas, pengingat tenggat/*streak* yang aktif dan bebas *spam*, riwayat aktivitas, ekspor data, serta penghapusan akun mandiri dan transparansi pemrosesan AI lokal vs *cloud*.
5. **`BG-05` — Operasional Aman dan Terkelola:** Menyediakan otorisasi ketat berbasis kepemilikan data mahasiswa serta panel administrasi operasional (`/admin`) yang hanya mengelola metrik agregat, akun dasar, batas model AI, dan tindak lanjut laporan tanpa pernah mengakses isi dokumen, percakapan, atau tugas pribadi mahasiswa.

### 2.3 Bukan Tujuan Produk (*Non-Goals*)

- **Generator kuis atau ujian otomatis:** Pembuatan soal latihan otomatis dan penilaian kuis tetap dihapus dari ruang lingkup produk (termasuk penghapusan prompt kuis sisa dari antarmuka maupun retrieval).
- **Jawaban AI di luar sumber materi:** Asisten dokumen tidak boleh menjawab sebagai chatbot pengetahuan umum bila konteks dokumen pengguna tidak mendukung.
- **Sistem Informasi Akademik (SIAKAD) penuh:** PahaMIn tidak mengelola pengisian KRS resmi kampus, SKS, presensi kelas, transkrip/IPK, maupun sinkronisasi portal akademik eksternal.
- **Manajemen proyek kompleks / kolaborasi tim:** Tidak ada *Gantt chart*, *critical path method*, atau ruang kerja berbagi tugas antarmahasiswa.
- **Mode offline penuh:** Aplikasi memerlukan koneksi jaringan ke layanan data/AI.
- **Pengawasan isi data pribadi oleh admin:** Administrator operasional dilarang membaca isi PDF, potongan teks, percakapan chat, atau daftar tugas individual mahasiswa.

---

## 3. Pengguna dan Peran

### 3.1 Mahasiswa

Pengguna utama yang mendaftar/masuk (email/kata sandi atau OAuth PKCE), mengelola tugas Matriks beserta prasyarat/tenggat/status, mengelola periode semester/mata kuliah/kalender akademik, mengunggah serta mengarsipkan PDF, membaca ringkasan, mengekstrak draf jadwal dari dokumen, bertanya kepada materi, memantau statistik produktivitas, menerima pengingat aktif, dan mengendalikan data pribadinya (ekspor dan hapus akun mandiri).

### 3.2 Administrator Operasional (`/admin`)

Pengelola internal pada panel terpisah dengan autentikasi terverifikasi untuk memantau statistik agregat sistem, memantau batas konfigurasi model LLM aktif, menambah/menghapus akun pengguna secara terkontrol, dan menindaklanjuti status laporan bug/umpan balik (`baru`, `diproses`, `selesai`), tanpa akses terhadap konten belajar pribadi mahasiswa.

### 3.3 Administrator Teknis (Anggota Tim)

Pengelola infrastruktur penerapan sistem (*deployment*), migrasi basis data, rahasia server, kebijakan privasi mode lokal/*cloud*, dan pemantauan layanan.

### 3.4 Tim Pengembang

| Anggota | Tanggung jawab |
|---|---|
| Calvin Immanuel Lado | *Backend* aplikasi, basis data/Supabase, autentikasi, integrasi UI–basis data, dan penerapan sistem (*deployment*). |
| Krisna Putra Wicaksana | *Frontend* Next.js, implementasi UI sesuai Figma, Matriks Tugas, dan aksesibilitas. |
| Andi Athallah Radja | *Backend* AI FastAPI/Python, PyMuPDF, *pipeline* RAG, dan integrasi Ollama/Gemini. |
| Alda | QA *lead*, koordinasi *sprint*, pengujian *prompt*, pengambilan sampel data, dokumentasi, dan dukungan UI. |

---

## 4. Ruang Lingkup dan Prioritas

### 4.1 Ruang Lingkup Terimplementasi (`v1.0.0` – `v1.2.0` dan Harmonisasi `P0`)

- Autentikasi email/kata sandi, pemulihan sandi, proteksi sesi cookie SSR, dan OAuth PKCE (`Google`, `GitHub`, `Discord`).
- Matriks Eisenhower 4 kuadran (`Do`, `Decide`, `Delegate`, `Delete`) dengan drag-and-drop, kontrol non-drag, pencarian/filter status, input bahasa natural (`Chat | Tugas`), kalender klik `tenggat`, edit/hapus, dan rollback optimistik.
- Ruang Paham RAG PDF (≤ 5 MB, ≤ 20 halaman, kuota 10 dokumen aktif) dengan ringkasan tersimpan/regenerasi, tanya jawab 3 gaya penjelasan (`Santai`, `Analogi`, `Step-by-step`), sitasi halaman, dan penolakan aman di luar cakupan materi (`threshold 0,65`).
- Profil biodata dan informasi akademik, statistik belajar, pengaturan tema/ukuran teks/bahasa/notifikasi, pusat bantuan FAQ + laporan bug/umpan balik, dan panel admin operasional (`/admin`).
- Dukungan dual-provider AI pada backend (`Ollama` lokal sebagai default privasi lokal, serta opsi `Gemini` cloud 24/7 dengan persetujuan transparansi).

### 4.2 Cakupan Pengembangan Baseline `v2.0` (`P0`–`P2`)

- **Perbaikan Kritis dan Konsistensi (`P0`):** Penyelarasan batas input *chat* `1000` karakter UI–API, pembatasan laju generasi ringkasan dan ekstraksi, pemisahan dokumen gagal permanen vs sementara pada alur pengulangan proses (*retry*), kunci konkurensi pemrosesan PDF, validasi kesesuaian penyedia/model *embedding*, verifikasi deterministik sitasi halaman dan pembersihan jalur kuis, penguncian optimistis (*optimistic locking*) mutasi tugas (`BR-21`), penghapusan akun mandiri mahasiswa, dan transparansi persetujuan mode AI Lokal vs *Cloud*.
- **Ekspansi Akademik dan Produktivitas Inti (`P1`):** Manajemen periode semester dan mata kuliah (`ACAD`), siklus status tugas (`Belum Mulai`, `Sedang Dikerjakan`, `Selesai`, `Diarsipkan`) beserta *timestamp* selesai, penanganan dan penjadwalan ulang tugas terlambat, klasifikasi serta arsip dokumen bebas kuota aktif, penautan dokumen–tugas, ekstraksi draf tugas/jadwal dari dokumen PDF (keterlibatan manusia dalam proses / *Human-in-the-Loop*), pusat notifikasi pengingat aktif (tenggat dan *streak*), serta rekap produktivitas periodik.
- **Peningkatan Perencanaan dan Akuntabilitas Lanjutan (`P2`):** Kalender akademik terpadu beserta deteksi bentrok beban menjelang ujian, estimasi durasi dan pengulangan tugas ringan, prasyarat tunggal antartugas anti-siklus, pembaruan versi dokumen PDF tanpa merusak kejelasan riwayat *chat*, rekomendasi prioritas/rencana belajar AI (*Human-in-the-Loop*), analisis beban kerja mingguan, riwayat aktivitas dan ekspor data pribadi, serta lokalisasi antarmuka Bahasa Inggris (`FR-SET-04` berstatus `Could Have`).

### 4.3 Di Luar Ruang Lingkup Produk (*Out of Scope*)

- **Fitur input obrolan suara / dikte suara penuh dan *text-to-speech*:** Belum stabil lintas browser/server (`use-voice-input.ts` masih eksperimental browser) sehingga tetap berada di luar lingkup rilis inti.
- **Generator kuis dan penilaian otomatis.**
- **SIAKAD penuh (KRS, transkrip nilai, presensi) dan kolaborasi multi-pengguna.**
- **Mode luring (*offline*) dan infrastruktur klaster terdistribusi *enterprise* (Redis/antrean multi-wilayah).**

---

## 5. Perjalanan Utama Pengguna

### 5.1 Mengakses Aplikasi dan Kedaulatan Akun

1. Pengguna masuk melalui email/kata sandi (memenuhi kebijakan kompleksitas `BR-19`) atau OAuth PKCE.
2. Sistem membatasi halaman serta seluruh data privat sesuai `auth.uid()` dan mengarahkan sesi tak valid ke `/login`.
3. Pengguna dapat memantau status mode pemrosesan AI aktif (Lokal vs Cloud), meninjau riwayat aktivitas, mengekspor data, atau menghapus akunnya sendiri secara bersih.

### 5.2 Mengelola Perencanaan Akademik dan Matriks Tugas

1. Pengguna (opsional) mendefinisikan periode semester aktif, mata kuliah, dan agenda kuliah/ujian.
2. Pengguna membuat tugas secara manual, via input bahasa natural, atau via ekstraksi dokumen PDF; sistem meninjau keabsahan tanggal dan meminta persetujuan untuk draf AI sebelum masuk Matriks.
3. Tugas dikelompokkan otomatis ke empat kuadran (`BR-01`), dipantau siklus progresnya (`Belum Mulai → Sedang Dikerjakan → Selesai → Diarsipkan`), dijaga dari konflik suntingan paralel (`BR-21`), ditandai jika terlambat dengan opsi *reschedule*, serta dimunculkan pengingatnya sesuai preferensi.

### 5.3 Memahami Dokumen dan Ekstraksi AI di Ruang Paham

1. Pengguna mengunggah PDF (≤ 5 MB, ≤ 20 halaman) dan menetapkan kategori/mata kuliah terkait.
2. FastAPI memvalidasi isi berkas, memecah menjadi chunk (`±500` token, overlap `50`), membuat embedding 768 dimensi (`Ollama` lokal atau `Gemini` cloud), serta mencatat identitas provider embedding.
3. Pengguna membaca ringkasan tercache/regenerasi, bertanya dengan 3 gaya penjelasan (hanya dari dokumen aktif dengan sitasi halaman terverifikasi, atau penolakan aman bila konteks tidak cukup), mengarsipkan dokumen lama agar kuota tetap lega, atau mengekstrak draf tugas/jadwal dari dokumen RPS/silabus.

### 5.4 Administrasi Operasional (`/admin`)

1. Administrator terverifikasi masuk ke `/admin` menggunakan autentikasi terpisah.
2. Administrator memantau metrik agregat sistem, batas LLM aktif, mengelola daftar akun dasar, dan menindaklanjuti status laporan `umpan_balik` (`baru`, `diproses`, `selesai`) tanpa akses ke isi dokumen, percakapan, atau tugas pribadi mahasiswa.

---

## 6. Ringkasan Kelompok Kebutuhan dan Pengukuran Keberhasilan

Seluruh kebutuhan fungsional, nonfungsional, dan aturan bisnis rinci didefinisikan dan dipelihara terpusat pada **[SKPL PahaMIn (`docs/requirements/SKPL.md`)](../requirements/SKPL.md)**:

| Kelompok Kebutuhan | Cakupan pada `SKPL v2.0` | Prioritas Fase |
|---|---|---|
| `FR-AUTH-01..07` | Autentikasi, pemulihan akun, dan proteksi sesi | Baseline (`v1.x`) + `BR-19` |
| `FR-TASK-01..20` | Matriks 4 kuadran, input natural, cari/filter, siklus status, terlambat, validasi tenggat, tautan, prasyarat, durasi/ulang | Baseline + `P0`/`P1`/`P2` |
| `FR-ACAD-01..04` | Periode semester, mata kuliah, kalender akademik terpadu, deteksi kepadatan ujian | `P1` dan `P2` |
| `FR-DOC-01..17` | Unggah/validasi PDF, kategori, arsip bebas kuota, versioning, gagal permanen vs sementara, penguncian konkurensi, dan cek penyedia | Baseline + `P0`/`P1`/`P2` |
| `FR-SUM-01..05` | Ringkasan tercache dan regenerasi terlindungi batas laju | Baseline + `P0` |
| `FR-CHAT-01..09` | RAG anti-halusinasi (`0,65`), riwayat, gaya adaptif lintas sesi, verifikasi sitasi, dan bebas jalur kuis | Baseline + `P0` |
| `FR-AI-01..02` | Ekstraksi tugas/jadwal dari PDF dan rekomendasi prioritas/jadwal (*Human-in-the-Loop*) | `P1` dan `P2` |
| `FR-PROF-01..04`, `FR-PROD-01..02` | Profil, biodata akademik, statistik selaras, rekap tepat waktu, dan analisis beban mingguan | Baseline + `P0`/`P1`/`P2` |
| `FR-SET-01..08`, `FR-UI-01..02` | Tema, teks, bahasa (`Could Have`), pengingat aktif (`BR-12`), bantuan, umpan balik, dan state UI aman | Baseline + `P1`/`P2` |
| `FR-PRIV-01..03`, `FR-ADM-01..04` | Riwayat aktivitas dan ekspor data, hapus akun mandiri, transparansi AI cloud, dan panel `/admin` | Baseline + `P0`/`P2` |
| `NFR-*` (`54` item) | Kinerja (`PERF`), Keamanan (`SEC`), Jaringan Profil Lokal/Cloud (`NET`), UX (`UX`), Keandalan dan Konkurensi (`REL`), Privasi (`PRV`) | Baseline + `P0`/`P1` |

### Metrik Keberhasilan Produk

- **Kinerja AI dan UI:** Median chat RAG `≤ 10 detik` (`P95 ≤ 20 detik`), ringkasan tercache `≤ 2 detik`, ekstraksi jadwal PDF `≤ 15 detik` (median), dan interaksi Matriks 100 tugas `≤ 100 ms`.
- **Akurasi dan Keandalan RAG:** Penolakan luar materi `≥ 9/10`, `0%` sitasi halaman fiktif di luar potongan terambil, akurasi ekstraksi tanggal/tugas eksplisit `≥ 80%`, `0` dokumen `READY` tanpa vektor lengkap.
- **Keamanan dan Privasi:** `0` kebocoran data lintas akun (`RLS`), `0` sisa berkas/baris saat penghapusan akun mandiri/dokumen, `100%` deteksi konflik suntingan tugas paralel (*Optimistic Locking*), dan `100%` keterbukaan status AI Lokal vs Cloud.

---

## 7. Keputusan Produk yang Telah Ditetapkan

Seluruh item `Open` pada PRD `v2.0` sebelumnya telah ditutup melalui `KD-01`–`KD-15`, `TL-01`–`TL-02`, keputusan rilis `v1.2.0`, dan ketetapan baseline `SKPL v2.0`:

| Topik Keputusan | Ketetapan Berlaku | Acuan |
|---|---|---|
| Autentikasi dan Sandi | Email/kata sandi (`8..72` char, huruf besar, kecil, angka) + OAuth PKCE opsional; verifikasi email nonaktif di demo lokal; lupa/reset sandi tersedia. | `KD-01`, `BR-19` |
| Pengelolaan Tugas dan Konflik | Sunting, hapus berkonfirmasi, tenggat (`FR-TASK-12`), siklus status (`FR-TASK-15`), dan **Optimistic Locking** (tolak simpan kedua bila data berubah paralel). | `KD-02`, `BR-06`, `BR-21` |
| Perencanaan Akademik dan Ekstraksi PDF | Periode semester, mata kuliah, kalender akademik, serta ekstraksi jadwal/tugas dari PDF masuk cakupan `SKPL v2.0` (*Human-in-the-Loop*). | `FR-ACAD-*`, `FR-AI-01` |
| Kuota, Arsip, dan Retensi | Maks 10 dokumen aktif per akun; dokumen arsip bebas kuota aktif; hapus dokumen menghapus Storage dulu baru metadata *cascade*; mahasiswa berhak hapus akun mandiri. | `KD-05`, `KD-06`, `BR-11` |
| Model AI dan Mode Cloud | Lokal bawaan `qwen2.5:3b` + `nomic-embed-text` (`768d`, ambang `0,65`); Cloud opsional `AI_PROVIDER=gemini` (`gemini-embedding-001` + `gemini-2.5-flash`) dengan transparansi dan validasi kesesuaian penyedia per dokumen. | `TL-02`, `BR-16`, `BR-20` |
| Pengaturan Bahasa dan Pengingat | `FR-SET-04` (bahasa `id`/`en`) dipertahankan berprioritas `Could Have` menuju lokalisasi nyata; pengingat tugas dan *streak* berjalan aktif *in-app* serta idempoten. | `FR-SET-04`, `FR-SET-08`, `BR-12` |
| Panel Admin `/admin` | Panel operasional terpisah untuk ringkasan agregat, batas LLM, kelola akun dasar, dan moderasi laporan `umpan_balik`, tanpa akses ke konten pribadi mahasiswa. | `FR-ADM-01..04`, `BR-10` |

---

## 8. Arsitektur dan Batasan Inti

PahaMIn mempertahankan arsitektur terpisah sebagai batasan yang tidak dapat dilanggar:
1. **Frontend dan CRUD Data (`Next.js` + TypeScript + Zod + Zustand):** Menangani UI sesuai desain Figma, autentikasi SSR (`@supabase/ssr`), serta operasi CRUD tugas, mata kuliah, semester, kalender, profil, preferensi, notifikasi, dan metadata dokumen **langsung ke Supabase PostgreSQL/Storage** dengan RLS.
2. **Backend AI (`FastAPI` Python):** Menangani **khusus** pemrosesan PDF (`PyMuPDF`), chunking, embedding, pencarian vektor, ringkasan, tanya jawab RAG, ekstraksi tugas/jadwal dari dokumen, dan rekomendasi prioritas/jadwal menggunakan `Ollama` lokal atau `Gemini` cloud.

> Rincian aturan bisnis lengkap (`BR-01`–`BR-21` dan usulan `BR-22`–`BR-25`), spesifikasi kebutuhan atomik (`87 FR`, `54 NFR`), *Decision Table*, dan *State Transition Table* dimuat pada **[SKPL PahaMIn](../requirements/SKPL.md)** dan **[Business Rules](../requirements/business-rules.md)**.
