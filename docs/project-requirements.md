# Product Requirements Document PahaMIn

| Informasi | Nilai |
|---|---|
| Produk | PahaMIn |
| Organisasi | INTERCORP |
| Status dokumen | Baseline selaras Project Charter & PMP 40 Minggu (Revisi Final) |
| Versi | 2.1 |
| Terakhir diperbarui | 20 Desember 2026 |
| Sumber utama | [`docs/manajemen-proyek/PMP/PMP_PahaMIn_INTERCORP_v2.docx`](manajemen-proyek/PMP/PMP_PahaMIn_INTERCORP_v2.docx), [`docs/manajemen-proyek/PC/Project_Charter_PahaMIn_Baru.docx`](manajemen-proyek/PC/Project_Charter_PahaMIn_Baru.docx), dan [`docs/panduan/UI_DESIGN_REFERENCE.md`](panduan/UI_DESIGN_REFERENCE.md) |

Dokumen ini menjelaskan masalah pengguna, ruang lingkup, kebutuhan fungsional, standar kualitas ISO/IEC 25010:2023, batas sistem, model freemium, dan roadmap 40 minggu yang selaras dengan PMP.

## 1. Ringkasan Produk

PahaMIn adalah aplikasi web Software as a Service (SaaS) berdurasi proyek **40 minggu** untuk membantu pelajar dan mahasiswa mengelola prioritas tugas melalui **Matriks Eisenhower** serta memahami materi akademik melalui **Ruang Paham** berbasis dokumen PDF dengan pendekatan **Retrieval-Augmented Generation (RAG)**.

Produk menerapkan model bisnis freemium (**Free** dan **Plus** seharga Rp39.000/bulan) yang terintegrasi dengan payment gateway **Midtrans**. Desain UI/UX sudah tersedia di Figma (`docs/design-reference/figma-exports/`) sebagai acuan visual utama implementasi.

## 2. Masalah, Tujuan, dan Keputusan Konsep AI

### 2.1 Masalah Pengguna

- Mahasiswa memiliki banyak tugas akademik dan kesulitan menentukan prioritas yang harus dikerjakan terlebih dahulu.
- Mahasiswa membutuhkan ringkasan dan tanya jawab terarah atas dokumen PDF perkuliahan yang panjang tanpa halusinasi.
- Pengguna membutuhkan pelacakan kebiasaan belajar dan fleksibilitas kuota pemrosesan sesuai kebutuhan pemakaian.

### 2.2 Tujuan Produk

1. Mempermudah pengguna mengelompokkan dan mengelola prioritas tugas melalui Matriks Eisenhower (`Do`, `Decide`, `Delegate`, `Delete`).
2. Menyediakan ringkasan dan tanya jawab berbasis dokumen PDF dengan sitasi nomor halaman akurat melalui pendekatan **RAG**.
3. Menyediakan statistik aktivitas belajar, preferensi aksesibilitas, serta kanal umpan balik pengguna.
4. Menyediakan paket layanan **Free** dan **Plus** dengan manajemen kuota otomatis serta pembayaran melalui **Midtrans**.
5. Melaksanakan pilot komersial 8 minggu (W30–W37) dengan target 500 akun terdaftar, 250 pengguna aktif bulanan (225 Free & 25 Plus), dan hingga 25 pengguna bersamaan.

### 2.3 Keputusan Konsep AI: RAG vs Non-RAG

PahaMIn diputuskan menggunakan **RAG (Amazon Bedrock + PostgreSQL `pgvector`)** dibandingkan pendekatan non-RAG (*full-context prompting*) karena:

- Menjamin *grounding* pada isi PDF serta sitasi nomor halaman tepat (target kualitas AI ≥90%) dan penolakan jujur bila bukti tidak cukup.
- Mengendalikan biaya token Amazon Bedrock selama pilot (batas biaya cloud Rp25.000.000/bulan) agar tidak mengirim seluruh teks PDF pada setiap pertanyaan.
- Menjaga latensi waktu mulai respons AI ≤5 detik dan memastikan isolasi konteks per akun dan dokumen.

### 2.4 Di Luar Ruang Lingkup (Out-of-Scope)

- AI Quiz Generator.
- Peluncuran komersial berskala besar.
- Pemeliharaan dan operasional rutin setelah penutupan proyek (diserahterimakan ke Divisi Produk dan Operasional pada W39 dengan anggaran operasional terpisah).
- Mode offline dan aplikasi mobile native.

## 3. Pengguna dan Tim Proyek

### 3.1 Pengguna Sasaran & Peserta Pilot

Pelajar dan mahasiswa yang menggunakan paket **Free** (kuota 2 unggahan PDF dan 15 pertanyaan AI per bulan) atau paket **Plus** (Rp39.000/bulan; kuota 20 unggahan PDF dan 200 pertanyaan AI per bulan). Setiap pengguna hanya dapat mengakses data miliknya sendiri.

### 3.2 Sponsor dan Tim Proyek INTERCORP

| Pihak / Personel | Peran | Tanggung Jawab Utama |
|---|---|---|
| Direktur Utama INTERCORP | Executive Sponsor | Pendanaan, arah strategis, persetujuan perubahan besar, dan penutupan proyek. |
| Kepala Divisi Produk & Operasional | Department Sponsor | Prioritas bisnis, akses peserta pilot, UAT, dan penerimaan hasil proyek. |
| Calvin Immanuel Lado | Project Manager (Full-time W01–W40) | Perencanaan, kontrol jadwal/anggaran/risiko, koordinasi tim, team bonding, dan serah terima. |
| Nadia Putri Maheswari | System Analyst | Analisis kebutuhan, penyusunan SKPL/DPPL, perancangan subscription, UAT, dan evaluasi pilot. |
| Andi Athallah Radja | Backend & AI/API Engineer | Database PostgreSQL/pgvector, FastAPI, autentikasi, PDF pipeline, RAG (Bedrock), kuota, dan Midtrans. |
| Krisna Putra Wicaksana | Frontend Engineer / UI Designer | Prototipe Figma, UI Next.js (Auth, Matriks, Ruang Paham, Profil, Aksesibilitas, Feedback, Subscription/Bayar). |
| Bagas Pratama | QA Engineer | Test plan/case, uji fungsional, integrasi, keamanan, mutu RAG, performa (25 user), pembayaran, dan UAT. |
| Dimas Arya Prakoso | DevOps Engineer | Infrastruktur AWS Jakarta (EC2, RDS, S3, VPC, WAF, CloudWatch, Backup), CI/CD GitHub Actions, deployment pilot. |

*Catatan fasilitas tim:* INTERCORP menyediakan langganan **ChatGPT Pro gratis** (biaya proyek Rp0) bagi seluruh enam anggota tim, didukung satu pelatihan wajib penggunaan AI secara efektif dan aman pada **W03** serta dana kompetensi individu Rp2.000.000/orang.

## 4. Ruang Lingkup Produk

### 4.1 In-Scope

- Autentikasi dan manajemen akun pengguna.
- Matriks Eisenhower (membuat, mengubah, menyelesaikan, menghapus, serta memindahkan tugas antar-kuadran dengan rollback optimistik).
- Ruang Paham (unggah PDF, ekstraksi, ringkasan, tanya jawab berbasis RAG dengan rujukan nomor halaman, dan riwayat percakapan).
- Profil pengguna dan statistik aktivitas pembelajaran.
- Preferensi aksesibilitas (tema, ukuran teks, dan preferensi tampilan).
- Umpan balik dan pelaporan kendala pengguna.
- Manajemen subscription paket **Free** dan **Plus**, pembatasan kuota penggunaan PDF/AI bulanan, serta integrasi payment gateway **Midtrans** (pembayaran, perpanjangan, verifikasi webhook, riwayat transaksi).
- QA lengkap, deployment pilot AWS Jakarta, dokumentasi akhir, dan serah terima operasional W39.

## 5. Perjalanan Utama Pengguna

### 5.1 Mengakses Aplikasi & Paket Layanan
1. Pengguna mendaftar atau masuk dengan akun yang terautentikasi.
2. Pengguna default berada pada paket **Free** (2 PDF & 15 AI/bulan) dan dapat meng-upgrade ke paket **Plus** (Rp39.000/bulan) melalui checkout **Midtrans**.

### 5.2 Mengelola Tugas (Matriks Eisenhower)
1. Pengguna menambah tugas beserta tingkat urgensi dan kepentingan.
2. Sistem memetakan tugas ke kuadran `Do`, `Decide`, `Delegate`, atau `Delete`.
3. Pengguna memindahkan kuadran via drag-and-drop atau menu kontrol alternatif; bila simpan gagal, UI melakukan rollback dan menampilkan notifikasi error.

### 5.3 Memahami Dokumen (Ruang Paham RAG)
1. Sistem memvalidasi kuota unggahan paket aktif (Free/Plus) serta format & ukuran PDF sebelum memproses.
2. Backend FastAPI mengekstrak teks (PyMuPDF), memecah menjadi chunk, membuat embedding ke PostgreSQL `pgvector`, dan menyiapkan ringkasan.
3. Pengguna mengajukan pertanyaan; sistem melakukan retrieval vektor pada dokumen milik pengguna tersebut dan menghasilkan jawaban melalui layanan AI (Amazon Bedrock pada target AWS; Ollama pada prototipe lokal) disertai nomor halaman sumber.

## 6. Kebutuhan Fungsional Ringkas

### 6.1 Autentikasi & Akses (`FR-AUTH`)
- `FR-AUTH-01` s.d. `FR-AUTH-04` (Must): Registrasi, login dengan pesan gagal netral, logout, proteksi rute, dan isolasi data per akun.

### 6.2 Matriks Tugas (`FR-TASK`)
- `FR-TASK-01` s.d. `FR-TASK-05` (Must): Tambah tugas, klasifikasi kuadran Eisenhower otomatis, tandai selesai, pemindahan drag-and-drop maupun alternatif aksesibel keyboard/sentuh dengan rollback optimistik, serta responsivitas layar kecil.

### 6.3 Ruang Paham & RAG (`FR-RAG`)
- `FR-RAG-01` s.d. `FR-RAG-09` (Must): Validasi PDF di server (non-ekstensi), ekstraksi PyMuPDF, chunking ±500 token overlap 50 token, penyimpanan embedding `pgvector`, retrieval maksimal 5 chunk milik pengguna, jawaban tergrounding sumber beserta sitasi halaman (menyatakan informasi tidak cukup bila bukti tidak memadai), ringkasan tersimpan, dan riwayat percakapan per dokumen.

### 6.4 Profil, Preferensi Aksesibilitas & Umpan Balik (`FR-PROFILE`, `FR-SET`)
- `FR-PROFILE-01` s.d. `FR-PROFILE-02` (Must): Statistik jumlah dokumen siap, aktivitas chat, dan streak belajar khusus pemilik akun.
- `FR-SET-01` s.d. `FR-SET-03` (Must/Should): Preferensi tema, ukuran teks, tampilan aksesibel, FAQ, serta pengiriman umpan balik/laporan kendala.

### 6.5 Subscription & Pembayaran Midtrans (`FR-SUB`)
- `FR-SUB-01` (Must): Sistem menetapkan paket default **Free** (kuota 2 unggahan PDF dan 15 pertanyaan AI per bulan).
- `FR-SUB-02` (Must): Sistem menyediakan paket **Plus** (Rp39.000/bulan; kuota 20 unggahan PDF dan 200 pertanyaan AI per bulan).
- `FR-SUB-03` (Must): Sistem menegakkan batas kuota unggahan PDF dan pertanyaan AI sesuai paket aktif sebelum pemrosesan dijalankan.
- `FR-SUB-04` (Must): Sistem terintegrasi dengan **Midtrans** untuk membuat transaksi pembayaran, memverifikasi signature webhook secara idempoten (tanpa transaksi ganda), mengaktifkan/memperpanjang masa berlaku paket, dan menampilkan riwayat transaksi.

## 7. Standar Kualitas & Kebutuhan Nonfungsional (ISO/IEC 25010:2023)

Mengacu pada Tabel 8 PMP:

| Area | Kriteria Target | Metode Verifikasi |
|---|---|---|
| Fitur Fungsional | 100% kebutuhan prioritas *Must* pada SKPL lulus pengujian | Functional & regression testing oleh QA (WBS 6.1) |
| Performa | p95 muat halaman ≤2,5 detik; API non-AI ≤500 ms; pemrosesan PDF ≤2 menit; AI mulai merespons ≤5 detik | Uji beban 25 pengguna bersamaan di staging (WBS 6.5) |
| Kualitas AI (RAG) | ≥90% jawaban sesuai sumber dengan sitasi halaman tepat; ≥90% kasus tanpa bukti dijawab informasi tidak cukup | Penilaian dataset berlabel oleh QA & SA (WBS 6.4) |
| Keamanan | 0 akses silang akun/PDF tanpa izin; 0 kerentanan kritis/tinggi terbuka sebelum pilot | Uji otorisasi, scan dependensi/berkas, audit log (WBS 6.3) |
| Ketersediaan | Ketersediaan ≥99,9% selama pilot W30–W37; backup & pemulihan berhasil diuji | CloudWatch monitoring & uji restore pra-rilis (WBS 5.5) |
| Subscription & Midtrans | Seluruh skenario kuota Free/Plus, pembayaran berhasil/gagal, aktivasi & rekonsiliasi lulus; 0 transaksi ganda | Uji sandbox Midtrans, webhook & kuota (WBS 6.6) |
| Kemudahan Penggunaan | Alur utama berfungsi pada desktop & mobile; fitur aksesibilitas berfungsi | Uji responsif, navigasi, aksesibilitas & UAT (WBS 6.7) |

## 8. Arsitektur Target PMP vs Kondisi Prototipe Lokal

| Komponen | Baseline Arsitektur PMP (AWS Pilot) | Prototipe Lokal Saat Ini (`web/` & `api/`) |
|---|---|---|
| Web Frontend | Next.js, TypeScript, Tailwind CSS v4, shadcn/ui, Zod, Zustand | Sudah tersedia prototipe halaman auth, matrix, ruang-paham, dan profile |
| Backend & AI API | FastAPI (Python), PyMuPDF, Pydantic, endpoint RAG & Midtrans | Tersedia endpoint `/health`, `/documents/process`, `/summary`, `/chat` |
| Database & Vector | Amazon RDS for PostgreSQL + `pgvector` (Multi-AZ saat pilot) | Skema prototipe pada Supabase PostgreSQL + `pgvector` + RLS |
| Auth & Object Storage | AWS Cognito & Amazon S3 (bucket privat) | Supabase Auth & Supabase Storage pada prototipe lokal |
| Model AI & RAG | Amazon Bedrock (inference & embedding) | Ollama lokal (`nomic-embed-text` & model chat lokal) |
| Payment Gateway | Midtrans (pembayaran, webhook, aktivasi Plus) | Masuk rancangan SKPL/DPPL & roadmap sprint Construction |
| Infra & Keamanan | AWS EC2, VPC/ALB, WAF, KMS, Secrets Manager, CloudWatch, AWS Backup, GitHub Actions | Lingkungan pengembangan loopback `127.0.0.1` |

## 9. Roadmap Proyek (40 Minggu)

| Fase | Periode | Fokus & Deliverable Utama | Milestone |
|---|---|---|---|
| Inception/Kickoff | W01–W02 | Charter, tata kelola, kickoff, Working Agreement & team ice-breaking | Project Charter Approved |
| Planning | W03–W08 | **Pelatihan AI wajib W03 (ChatGPT Pro gratis)**, wawancara pengguna, rancangan subscription, SKPL, dan PMP baseline | Planning Completed |
| System Design | W09–W12 | Arsitektur sistem, prototipe UI/UX Figma, DPPL, konfigurasi awal AWS, dan penyusunan test plan | System Design Completed |
| Construction | W13–W24 | 6 Sprint (2 minggu/sprint): Frontend, Backend/RAG, Subscription & Midtrans, AWS CI/CD/Monitoring, QA per sprint | Development Completed |
| Testing & QA | W25–W29 | Security (W25), AI Quality (W26), Subscription/Midtrans & Performance 25 user (W26–W27), Backup/Restore, UAT (W28), Fix & Deploy Pilot (W29) | UAT Approved |
| Pilot | W30–W37 | Pilot komersial terbatas 8 minggu (500 akun, 250 MAU: 225 Free & 25 Plus), pengumpulan feedback, dokumentasi akhir | Pilot Completed |
| Closing | W38–W40 | Evaluasi produk & bisnis (W38), serah terima operasional (W39), Sponsor Acceptance & Project Closure (W40) | Project Closed |

## 10. Riwayat Penyesuaian Dokumen

- **v2.1 (20 Desember 2026):** Diselaraskan penuh dengan Project Charter dan PMP 40 Minggu INTERCORP pasca-revisi dosen: menegaskan keputusan arsitektur **RAG**, model freemium **Free & Plus** dengan **Midtrans**, arsitektur target **AWS Jakarta**, tim 6 peran, jadwal 40 minggu, standar mutu ISO/IEC 25010:2023, serta pelatihan AI tunggal W03 (terkait fasilitas ChatGPT Pro gratis perusahaan).
