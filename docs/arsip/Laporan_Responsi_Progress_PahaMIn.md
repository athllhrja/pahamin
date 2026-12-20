# LAPORAN RESPONSI PROGRESS PAHAMIN

> **Catatan Arsip Historis (Snapshot 4 Desember 2026 — Akhir Sprint 1 / Pra-Integrasi):**  
> Dokumen ini merupakan arsip kondisi repositori saat pemeriksaan responsi 4 Desember 2026 sebelum penggabungan branch `Backend-AI-FastAPI` dan integrasi gateway `/api/ai/*`. Untuk status terkini (`v0.3.0` — integrasi RAG end-to-end, migrasi SQL, unit test, & live E2E), rujuk [CHANGELOG.md](../../CHANGELOG.md) dan [docs/qa/DUPL_PahaMIn_INTERCORP.md](../qa/DUPL_PahaMIn_INTERCORP.md).

## Progress Implementasi Sistem PahaMIn

**Tim:** INTERCORP  
**Program:** S1 Informatika, Universitas Telkom  
**Tanggal laporan:** 4 Desember 2026  
**Dasar laporan:** pemeriksaan kode dan dokumentasi yang tersedia di repository proyek

## 1. Ringkasan

PahaMIn telah melewati tahap rancangan awal dan memiliki prototipe frontend dengan halaman landing, login, pendaftaran, Matriks Tugas, Ruang Paham, serta Profil. Form autentikasi menggunakan validasi Zod dan Supabase Auth; halaman Matriks, dokumen, dan profil telah memiliki sebagian pemanggilan data Supabase.

Status saat ini adalah **implementasi awal dengan integrasi parsial**. Belum ada berkas migrasi SQL/schema database pada repository dan konfigurasi Supabase lokal tidak tersedia saat pemeriksaan. Backend FastAPI baru menyediakan pemeriksaan kesehatan. Pemrosesan PDF, pipeline RAG, ringkasan, serta chat berbasis dokumen belum terhubung. Dengan demikian, rancangan data dan alur utama sudah terdokumentasi, tetapi beberapa belum diwujudkan dan diverifikasi pada lingkungan database/backend aktif.

## 2. Status Pengerjaan

| Area | Status | Bukti dan batasan |
|---|---|---|
| Frontend | **Terimplementasi sebagian** | Route landing, login, register, matrix, ruang-paham, dan profile tersedia di web/app/; komponen UI berada di web/components/. |
| Autentikasi | **Kode tersedia; integrasi belum terverifikasi** | Login/daftar/logout memakai Supabase Auth; proxy memeriksa sesi dan melindungi beberapa route. Kredensial/env Supabase tidak tersedia untuk uji koneksi. |
| Database | **Rancangan tersedia; penerapan belum terbukti** | DPPL v1.3 mendefinisikan enam tabel, pgvector, RLS, dan Storage. Tidak ditemukan file migrasi SQL atau bukti bahwa schema sudah diterapkan pada proyek Supabase. |
| Matriks Tugas | **Fungsi dasar tersedia** | Membaca, menambah, mengubah status, dan memindahkan kuadran melalui tabel tugas sudah ditulis. Integrasi nyata menunggu schema dan kredensial aktif; penanganan error hasil query perlu diperkuat. |
| Ruang Paham | **UI dan sebagian unggah tersedia; AI belum terintegrasi** | UI memilih PDF, memeriksa tipe/ukuran di browser, mengirim metadata ke tabel dokumen, dan mencoba mengunggah ke Storage. Belum ada pemanggilan endpoint pemrosesan atau chat AI. Balasan asisten saat ini berupa teks simulasi. |
| Profil | **UI dan sebagian baca/simpan tersedia** | Halaman membaca hitungan dokumen/tugas dan metadata profil. Pembaruan sebagian melalui Supabase Auth dan tabel profil. Belum diuji terhadap database aktif. |
| FastAPI | **Fondasi saja** | GET /health mengembalikan status JSON. Belum ada endpoint proses dokumen, ringkasan, atau chat; dependency FastAPI dan PyMuPDF tercantum pada manifest. |
| Validasi | **Sebagian di frontend** | Zod untuk login/daftar; cek MIME dan batas 5 MB untuk PDF; input tugas dipotong 150 karakter dan bio 120 karakter. Validasi schema backend belum tersedia untuk fitur produk. |
| DFD/Class/Robustness ke kode | **Pemetaan parsial** | Struktur halaman dan komponen merealisasikan sebagian alur; class diagram dipakai sebagai acuan domain. DFD dan robustness diagram tidak ditemukan sebagai artefak terpisah pada berkas teks yang diperiksa. |
| Pengujian dan screenshot runtime | **Belum terverifikasi** | Tidak tersedia kredensial Supabase. Upaya membuka aplikasi lokal melalui browser dokumentasi tidak berhasil, sehingga gambar di bawah adalah acuan Figma, bukan bukti screenshot runtime. |

## 3. Implementasi Database

### Rancangan

DPPL v1.3 memodelkan enam tabel aplikasi:

| Tabel | Peran dalam rancangan |
|---|---|
| profil_pengguna | Preferensi dan cache streak pengguna |
| tugas | Data tugas serta prioritas Matriks Eisenhower |
| dokumen | Metadata PDF, status pemrosesan, dan ringkasan |
| potongan_dokumen | Teks chunk, halaman, dan embedding vector(768) |
| pesan_chat | Pertanyaan dan jawaban per dokumen |
| umpan_balik | Feedback dan laporan bug |

Rancangan juga mencakup Supabase Auth, bucket privat dokumen-pdf, ekstensi pgvector, kebijakan RLS berbasis auth.uid(), dan kebijakan Storage per pengguna. Detail tabel, kebijakan, dan alur tersimpan pada DPPL; temuan ini menunjukkan **rancangan**, bukan bukti bahwa SQL telah dijalankan.

### Keterhubungan yang tampak di kode

Frontend merujuk tabel profil_pengguna, tugas, dokumen, dan pesan_chat, serta bucket Storage dokumen-pdf. Pada repository yang diperiksa, belum ditemukan migrasi SQL untuk keenam tabel, trigger profil, kebijakan RLS, fungsi pencarian vektor, konfigurasi bucket, atau tipe database yang dihasilkan. Berkas web/.env.local dan api/.env juga tidak tersedia.

**Kesimpulan database:** desain telah cukup rinci untuk menjadi dasar implementasi, tetapi status deployment schema dan RLS harus dikonfirmasi melalui migrasi yang dapat diulang dan pemeriksaan proyek Supabase.

## 4. Pemetaan Diagram ke Kode

| Artefak desain | Implementasi yang dapat ditelusuri | Status |
|---|---|---|
| DFD / alur data | Route Next.js mengambil dan mengirim data Supabase; komponen frontend menangani tugas, dokumen, profil, dan autentikasi. | Sebagian. DFD formal tidak ditemukan di berkas teks yang ditinjau; alur backend AI dalam DPPL masih berupa rancangan. |
| Class diagram domain/layanan | MatrixView, RuangPahamView, ProfileView, form Auth, server pages, dan model data UI mewakili sebagian tanggung jawab domain. | Sebagian. Struktur aktual berorientasi halaman/komponen; kelas layanan dan repository pada diagram belum tersedia sebagai implementasi terpisah. |
| Robustness diagram | Elemen boundary tampak pada halaman/form, control pada handler UI, dan entity pada operasi Supabase. | Belum dapat ditelusuri langsung. Tidak ditemukan robustness diagram formal atau pasangan pemetaan diagram-ke-kode. |
| Sequence autentikasi | Urutan validasi form, Supabase Auth, cookie/session, proxy, dan route privat telah diringkas dalam docs/perancangan/Class_Diagram_PahaMIn.md. | Kode alur tersedia; eksekusi end-to-end belum dibuktikan pada Supabase aktif. |

Untuk memenuhi traceability, diagram perlu disimpan bersama dokumentasi, setiap elemen penting dipetakan ke modul/endpoint/tabel, lalu skenario alurnya diverifikasi melalui pengujian integrasi.

## 5. Validasi Data dan Penanganan Error

**Yang sudah terlihat:**

- Login memakai Zod: email wajib dan format email harus valid; kata sandi minimal enam karakter.
- Pendaftaran memakai Zod: nama minimal dua karakter dan maksimal 100; email valid; kata sandi 8–72 karakter.
- Upload di UI menolak file yang MIME-nya bukan PDF dan ukuran lebih dari 5 MB.
- Judul tugas dipangkas dan dibatasi sampai 150 karakter; bio profil dibatasi sampai 120 karakter.
- Form Auth menampilkan pesan validasi per field dan pesan kegagalan autentikasi.

**Yang belum lengkap atau perlu diperkuat:**

- Endpoint produk FastAPI belum ada; validasi input Pydantic baru tampak untuk respons /health, bukan request fitur.
- Belum ada pemeriksaan isi file PDF di backend, batas 20 halaman, atau validasi dokumen rusak.
- Form profil dan pembuatan tugas belum memakai schema Zod tersendiri.
- Beberapa operasi Supabase mengabaikan properti error yang dikembalikan client. Error query tidak selalu memicu blok catch, sehingga rollback optimistik dan toast belum dapat diandalkan pada semua kegagalan.
- Belum ada bukti hasil pengujian kasus valid, input kosong/salah, file terlalu besar, akses lintas pengguna, atau kegagalan layanan.

## 6. Koneksi Frontend, Backend, dan Layanan Data

**Frontend → Supabase:** pemanggilan client/server Supabase telah tersedia. Proxy memeriksa sesi; halaman privat memuat data, dan komponen melakukan sebagian operasi CRUD. Aktivasi memerlukan nilai env Supabase dan schema yang cocok.

**Frontend → FastAPI:** integrasi produk belum ada. Manifest frontend menyediakan FASTAPI_URL, tetapi tidak ditemukan route handler Next.js atau pemanggilan FastAPI untuk memproses unggahan, meringkas, atau menjawab pertanyaan. Backend hanya mengaktifkan CORS lokal dan endpoint /health.

**FastAPI → Ollama/Supabase:** belum diimplementasikan pada kode yang diperiksa. Dependensi dan variabel contoh menjadi persiapan konfigurasi, bukan bukti pipeline berjalan.

**Dampak:** alur RAG dari upload → ekstraksi → chunking/embedding → retrieval → jawaban → penyimpanan riwayat belum dapat didemonstrasikan sebagai integrasi end-to-end.

## 7. Tampilan Aplikasi

Gambar berikut diambil dari ekspor desain Figma yang tersimpan di repository. Gambar ini menunjukkan **acuan rancangan UI**, bukan screenshot aplikasi yang sedang berjalan.

### Matriks Tugas

![Acuan Figma untuk Matriks Tugas](../design-reference/figma-exports/MATRIKS%20TUGAS.png)

### Ruang Paham

![Acuan Figma untuk Ruang Paham](../design-reference/figma-exports/Main%20Content%20Shell.png)

Screenshot runtime belum dapat disertakan pada laporan ini: browser dokumentasi tidak berhasil mengakses server lokal, dan Supabase belum dikonfigurasi untuk menampilkan sesi/data aktual. Setelah environment tersedia, lampirkan screenshot dari /login, /matrix, /ruang-paham, dan /profile dengan data demonstrasi yang aman.

## 8. Risiko dan Prioritas Berikutnya

1. **Siapkan database yang dapat direproduksi:** buat dan tinjau migrasi untuk keenam tabel, FK/constraint, pgvector, trigger, RLS, serta bucket dan kebijakan Storage; verifikasi isolasi dua akun.
2. **Konfigurasikan lingkungan lokal:** isi web/.env.local dan api/.env dari secret resmi proyek, tanpa memasukkan nilai rahasia ke laporan atau Git.
3. **Tuntaskan jalur integrasi AI:** buat route handler Next.js yang meneruskan JWT ke FastAPI, endpoint Pydantic untuk proses dokumen/ringkasan/chat, layanan ekstraksi PDF dan Ollama, serta pembaruan status dan riwayat.
4. **Perbaiki konsistensi error:** cek error pada setiap operasi Supabase; lakukan rollback state dan tampilkan notifikasi ketika penyimpanan gagal.
5. **Lengkapi validasi:** tambahkan schema untuk tugas/profil dan validasi PDF sisi backend termasuk isi file, batas ukuran/halaman, serta bentuk request.
6. **Tutup traceability dan QA:** simpan DFD/robustness diagram, petakan elemen ke kode dan tabel, lalu jalankan pengujian unit/integrasi serta skenario keamanan sebelum demo.

## 9. Kesimpulan

Fondasi produk dan sebagian layar serta alur data sudah diimplementasikan. Autentikasi dan operasi Supabase telah memiliki kode awal, tetapi belum dapat dianggap terverifikasi karena proyek Supabase belum dikonfigurasi pada lingkungan yang diperiksa. Database memiliki rancangan enam tabel; penerapan migrasi/RLS belum terbukti. FastAPI masih sebatas /health, sementara integrasi RAG dan koneksi frontend ke backend AI belum tersedia. Fokus progres berikutnya adalah penerapan schema database, penyelesaian API AI, penanganan error yang konsisten, dan verifikasi end-to-end.

## Sumber Pemeriksaan

- README.md dan docs/CONTEKST_PROYEK3.md — konteks proyek dan status.
- docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.3.md — arsitektur, ERD, RLS, API, dan rancangan interaksi.
- docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.3.md dan docs/spesifikasi/project-requirements.md — kebutuhan produk.
- docs/perancangan/Class_Diagram_PahaMIn.md — model domain/layanan dan alur autentikasi.
- web/app/, web/components/, web/lib/, web/proxy.ts — implementasi frontend.
- api/main.py, api/schemas.py, api/routers/health.py — implementasi backend yang tersedia.


