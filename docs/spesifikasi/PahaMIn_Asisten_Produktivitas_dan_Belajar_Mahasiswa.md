# PahaMIn: Asisten Produktivitas dan Belajar Mahasiswa

## 1. Deskripsi Produk

PahaMIn adalah aplikasi web Software as a Service (SaaS) yang dikembangkan oleh **INTERCORP** untuk membantu pelajar dan mahasiswa mengelola prioritas tugas dan memahami materi perkuliahan. Aplikasi ini menyatukan dua pilar utama:

- **Manajemen prioritas tugas** dengan konsep Matriks Eisenhower (Matriks Tugas).
- **Asisten pemahaman materi perkuliahan** lewat pemrosesan dokumen PDF berbasis kecerdasan buatan menggunakan arsitektur **Retrieval-Augmented Generation (RAG)** dengan rujukan halaman (Ruang Paham).

Sistem dikembangkan melalui proyek berdurasi **40 minggu kerja** (W01–W40) untuk dijalankan pada lingkungan pilot **AWS wilayah Jakarta** (EC2, RDS for PostgreSQL dengan `pgvector`, S3, dan Amazon Bedrock) serta terintegrasi dengan model bisnis freemium (**Free** dan **Plus**) melalui payment gateway **Midtrans**.

## 2. Latar Belakang, Keputusan RAG, dan Masalah yang Ditangani

Mahasiswa mengelola dua hal sekaligus: banyak tugas dengan urgensi berbeda, dan banyak materi berformat PDF (slide, modul, jurnal). Berdasarkan kebutuhan produk dalam Project Management Plan (PMP), PahaMIn memecahkan dua masalah utama berikut:

### a. Kesulitan Prioritas Tugas

PahaMIn mengklasifikasikan tugas ke empat kuadran Matriks Eisenhower berdasarkan kombinasi atribut "mendesak" dan "penting":

| Mendesak | Penting | Kuadran |
|---|---|---|
| Ya | Ya | Do (Lakukan) |
| Tidak | Ya | Decide (Jadwalkan) |
| Ya | Tidak | Delegate (Delegasikan) |
| Tidak | Tidak | Delete (Abaikan) |

### b. Inefisiensi Memahami Materi Panjang & Justifikasi Penggunaan RAG

Mencari informasi spesifik dalam dokumen akademik panjang memakan waktu, sedangkan AI generatif umum rentan berhalusinasi di luar materi. PahaMIn menetapkan pendekatan **Retrieval-Augmented Generation (RAG)** (bukan non-RAG *full-context prompting*) berdasarkan empat pertimbangan:

1. **Grounding dan Akurasi Sitasi Halaman:** Jawaban Ruang Paham wajib merujuk potongan dokumen PDF yang relevan disertai nomor halaman tepat (target kualitas AI ≥90%) dan menyatakan informasi tidak cukup bila bukti tidak ditemukan (≥90% kasus tanpa bukti).
2. **Efisiensi Biaya Token Cloud:** Mengirim seluruh teks PDF berulang kali setiap pertanyaan akan melampaui pagu biaya inference Amazon Bedrock pada tahap pilot (Rp25.000.000/bulan); RAG hanya mengirim potongan relevan.
3. **Latensi Respons Cepat:** Target waktu mulai respons AI ≤5 detik terjaga karena konteks yang diproses ringkas dan terindeks melalui `pgvector`.
4. **Isolasi Data Pengguna:** Retrieval dibatasi per ID pengguna dan per ID dokumen sehingga tidak ada akses silang antar-akun.

| Masalah | Penanganan di PahaMIn |
|---|---|
| AI umum menjawab di luar materi kuliah | Retrieval RAG dibatasi pada potongan paling relevan dari dokumen terpilih milik pengguna |
| Privasi dokumen dan isolasi akun | Kontrol akses per akun, enkripsi AWS (KMS/Secrets Manager/SSL), dan isolasi data |
| Sulit memantau kebiasaan belajar | Profil pengguna dengan statistik aktivitas dan streak belajar |
| Monetisasi & keberlanjutan layanan | Paket Free dan Plus (Rp39.000/bulan) dengan pembatasan kuota dan pembayaran Midtrans |

## 3. Fitur Utama dan Model Freemium

### Akun dan Sesi
Registrasi, login, manajemen akun, dan pembatasan akses per pengguna.

### Matriks Tugas (Eisenhower)
- Membuat tugas (judul, mendesak, penting), menandai selesai, mengubah, dan menghapus tugas.
- Memindahkan tugas antar-kuadran dengan drag-and-drop maupun kontrol alternatif yang aksesibel di keyboard dan layar sentuh, disertai *Optimistic UI* dan pemulihan saat gagal simpan.

### Ruang Paham (PDF & RAG)
- Unggah PDF, validasi, ekstraksi teks, chunking, indexing vektor di PostgreSQL `pgvector`, ringkasan otomatis, tanya jawab AI dengan sitasi nomor halaman, dan riwayat percakapan per dokumen.
- Status proses terlihat jelas (`PENDING`, `PROCESSING`, `READY`, `FAILED`).

### Profil, Statistik, Aksesibilitas, dan Umpan Balik
- Halaman profil beserta visualisasi statistik aktivitas pembelajaran.
- Pengaturan preferensi aksesibilitas (tema, ukuran teks, dan preferensi tampilan).
- Formulir umpan balik dan pelaporan kendala pengguna.

### Subscription & Pembayaran (Midtrans)
- **Paket Free (Gratis):** kuota **2 unggahan PDF** dan **15 pertanyaan AI per bulan**.
- **Paket Plus (Rp39.000/bulan):** kuota **20 unggahan PDF** dan **200 pertanyaan AI per bulan**.
- Upgrade langganan, perpanjangan, verifikasi webhook transaksi, dan riwayat pembayaran melalui **Midtrans** (tanpa pembelian token AI secara terpisah).

### Di Luar Lingkup Proyek
- AI Quiz Generator.
- Peluncuran komersial berskala besar.
- Pemeliharaan dan operasional rutin pascapenutupan proyek (diserahkan kepada Divisi Produk dan Operasional pada W39).

## 4. Target Mutu & Pilot Komersial (ISO/IEC 25010:2023)

| Area | Target Baseline PMP |
|---|---|
| Fitur fungsional | 100% kebutuhan prioritas *Must* pada SKPL lulus pengujian |
| Performa | p95 muat halaman ≤2,5 detik; API non-AI ≤500 ms; pemrosesan PDF ≤2 menit; AI mulai merespons ≤5 detik |
| Kualitas AI (RAG) | ≥90% jawaban akurat dengan sitasi halaman tepat; ≥90% kasus tanpa bukti menyatakan informasi tidak cukup |
| Keamanan & Ketersediaan | 0 akses silang akun/PDF; 0 kerentanan kritis/tinggi; ketersediaan ≥99,9% selama pilot W30–W37; uji backup & restore lulus |
| Subscription & Pembayaran | Seluruh skenario kuota Free/Plus, pembayaran sukses/gagal, dan webhook Midtrans lulus tanpa transaksi ganda |
| Skala Pilot (W30–W37) | 500 akun terdaftar; 250 pengguna aktif bulanan (225 Free & 25 Plus); hingga 25 pengguna bersamaan |

## 5. Arsitektur & Tools Target vs Prototipe Lokal

| Kategori | Target Baseline PMP (AWS Pilot) | Prototipe Lokal Saat Ini (`web/` & `api/`) |
|---|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS v4, shadcn/ui, Zod, react-hook-form, Zustand | Sama (termasuk komponen auth, matrix, ruang-paham, profile) |
| Backend & PDF/RAG | FastAPI (Python), PyMuPDF, Pydantic | Sama (endpoint `/health`, `/documents/process`, `/summary`, `/chat`) |
| Database & Vector | Amazon RDS for PostgreSQL + `pgvector` (Multi-AZ saat pilot) | Supabase PostgreSQL + `pgvector` + RLS |
| Storage & Auth | Amazon S3 + AWS Cognito / IAM | Supabase Storage + Supabase Auth |
| Layanan AI (RAG) | Amazon Bedrock (inference & embedding) | Ollama lokal (`nomic-embed-text` & model chat lokal) |
| Pembayaran | Midtrans Payment Gateway (Free & Plus) | Belum diimplementasikan pada prototipe lokal |
| Infra & DevOps | AWS EC2, VPC/ALB/NAT/Route 53, WAF/KMS/Secrets Manager, CloudWatch, AWS Backup, GitHub Actions | Loopback lokal (`127.0.0.1`) |
| Kolaborasi & AI Tim | Teams, Jira, Confluence, Outlook, GitHub, Figma, dan ChatGPT Pro (gratis INTERCORP) | GitHub & Figma |
