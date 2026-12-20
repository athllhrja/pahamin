# 09. Project Risk Management & Project Procurement Management

> **Keterkaitan Materi Kuliah:** Bab 9 & 10 PMP (*Risk Identification, Qualitative & Quantitative Risk Matrix 5×5, Risk Response Strategy, Studi Kasus Trade-off Triple Constraint pada Teknologi AI, serta Procurement Management & Kontrol Biaya Cloud*).

---

## Bagian A — Project Risk Management

Setiap minggu PM meninjau probabilitas ($P$, skala 1–5), dampak ($I$, skala 1–5), skor ($P \times I$), dan status mitigasi bersama pemilik risiko (`1.5`). Risiko yang menyentuh baseline lingkup, jadwal, atau anggaran dieskalasikan kepada sponsor sesuai kewenangan (dengan melibatkan Finance bila berdampak pada biaya).

### 1. Risk Register Resmi Baseline 40 Minggu (Tabel 19 PMP)

| ID | Risiko | Kategori | $P$ | $I$ | Skor | Pemilik | Rencana Mitigasi & Respons |
|---|---|---|---|---|---|---|---|
| **R-01** | Kapasitas AWS atau latensi tidak memenuhi target (`p95 ≤ 2,5s`, AI `≤ 5s`) | Teknis | 3 | 5 | **15** *(Tinggi)* | DevOps / PM | Uji beban 25 user (`W27`), pasang alarm CloudWatch, sesuaikan kapasitas EC2/RDS. Penambahan biaya butuh persetujuan sponsor. |
| **R-02** | Jawaban AI keliru, tidak bersumber, atau hasil retrieval RAG tidak relevan (`< 90%`) | Mutu AI | 3 | 4 | **12** *(Sedang)* | QA / Backend | Gunakan dataset uji berlabel (`W26`), evaluasi sitasi halaman, paksa penolakan bila bukti tidak cukup, uji *prompt injection*, catat kegagalan. |
| **R-03** | Gangguan layanan atau kehilangan data selama pilot | Operasional | 2 | 5 | **10** *(Sedang)* | DevOps | Aktifkan Amazon RDS **Multi-AZ** saat pilot (`W29–W37`), backup berkala via AWS Backup, dan uji *restore* sebelum go-live (`5.5`). |
| **R-04** | Biaya AWS atau model AI Amazon Bedrock melebihi anggaran (`Rp25 jt/bln` pilot) | Biaya | 3 | 4 | **12** *(Sedang)* | PM | Pantau AWS Cost Explorer tiap minggu bersama DevOps, tegakkan kuota paket Free/Plus (`BAT-08`), pasang *budget alert*, ajukan cadangan jika perlu. |
| **R-05** | Keterlambatan penyelesaian analisis kebutuhan, integrasi sistem, atau pengujian | Jadwal | 4 | 4 | **16** *(Tinggi)* | PM | Pantau jalur kritis & *near-critical* (`TS=1m`) mingguan, prioritaskan kebutuhan *Must*, sesuaikan alokasi kerja, dan eskalasi bila milestone terancam. |
| **R-06** | Jumlah peserta pilot tidak mencapai target (`500 akun / 250 MAU`) | Stakeholder | 3 | 3 | **9** *(Sedang)* | PM | SA memantau pendaftaran & mengoordinasikan rekrutmen (`Rp15 jt`), minta dukungan akses calon pengguna via Department Sponsor, tambah sesi sosialisasi. |
| **R-07** | Akses silang akun, kebocoran dokumen, atau kerentanan pemrosesan PDF/dependensi | Keamanan | 2 | 5 | **10** *(Sedang)* | Backend / QA | Otorisasi ketat per akun (`user_id`), validasi isi PDF non-ekstensi, pemindaian dependensi, uji penolakan lintas akun (`404`), dan audit log (`W25`). |

### 2. Matriks Probabilitas – Dampak ($5 \times 5$) (Tabel 20 PMP)

*Skala Tingkat Risiko:* **1–7 Rendah**, **8–14 Sedang**, **15–25 Tinggi**.

| Dampak ($I$) \ Probabilitas ($P$) | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **5** *(Sangat Tinggi)* | 5 *(Rendah)* | **R-03, R-07** (`10` Sedang) | **R-01** (`15` Tinggi) | 20 *(Tinggi)* | 25 *(Tinggi)* |
| **4** *(Tinggi)* | 4 *(Rendah)* | 8 *(Sedang)* | **R-02, R-04** (`12` Sedang) | **R-05** (`16` Tinggi) | 20 *(Tinggi)* |
| **3** *(Sedang)* | 3 *(Rendah)* | 6 *(Rendah)* | **R-06** (`9` Sedang) | 12 *(Sedang)* | 15 *(Tinggi)* |
| **2** *(Rendah)* | 2 *(Rendah)* | 4 *(Rendah)* | 6 *(Rendah)* | 8 *(Sedang)* | 10 *(Sedang)* |
| **1** *(Sangat Rendah)* | 1 *(Rendah)* | 2 *(Rendah)* | 3 *(Rendah)* | 4 *(Rendah)* | 5 *(Rendah)* |

---

## Bagian B — Studi Kasus Manajemen Risiko: *Trade-Off* AI pada Prototipe Lokal vs Baseline 40 Minggu

Pada fase prototipe awal (lihat laporan teknis pada `main` dan analisis kendala infrastruktur lokal), tim menemukan keterbatasan nyata apabila Ruang Paham dijalankan pada mesin tunggal/VPS ber-CPU tanpa GPU menggunakan model lokal (`Ollama Qwen2.5 3B` + `nomic-embed-text`):
1. **Bottleneck Sumber Daya & Latensi:** Inferensi LLM di CPU membebani CPU/RAM bersama Next.js dan FastAPI sehingga waktu respons berisiko melampaui target `≤ 5 detik`.
2. **Akurasi Retrieval Bahasa Indonesia:** Model embedding ringan umum kurang optimal menangkap istilah akademik Indonesia, tabel, maupun rumus dibanding model terkelola.
3. **Trade-Off Triple Constraint (Biaya – Waktu – Kualitas):** Mengganti model menjadi lebih besar di server sendiri menaikkan biaya infrastruktur secara tajam; mempertahankan model kecil menurunkan kualitas sitasi di bawah `90%`.

**Keputusan Manajemen Risiko pada Baseline PMP 40 Minggu:**
- **Arsitektur Target Pilot:** Memindahkan inferensi & embedding ke **Amazon Bedrock** serta pencarian vektor ke **Amazon RDS PostgreSQL (`pgvector`)** di region Jakarta (risiko latensi & kualitas LLM dikurangi lewat layanan terkelola).
- **Tetap Mempertahankan RAG (Bukan Non-RAG Long-Context):** Untuk mengendalikan risiko **R-04** (pembengkakan biaya token Bedrock agar tetap `≤ Rp25 juta/bulan` saat pilot) sekaligus menjaga akurasi sitasi halaman `≥ 90%` (**R-02**).
- **Pembatasan Teknis & Kuota Bisnis:** Membatasi ukuran PDF (`5 MB`, `20 halaman`), `TOP_K = 5` chunk, serta memonetisasi paket **Free** (`2 PDF / 15 AI`) dan **Plus** (`20 PDF / 200 AI`, `Rp39.000/bulan`).

---

## Bagian C — Project Procurement Management (Bab 10 PMP)

Karena PahaMIn bersifat proyek perangkat lunak berbasis cloud, pengadaan (*Make-or-Buy Decision*) difokuskan pada layanan infrastruktur, API AI terkelola, gateway pembayaran, dan pelatihan — **bukan** pengadaan perangkat keras (laptop menggunakan inventaris kantor INTERCORP, `Rp0`).

### Daftar Pengadaan & Mekanisme Kontrol (Tabel 21 PMP)

| Item Pengadaan | Kebutuhan Spesifikasi | Mekanisme Kontrol Biaya & Kontrak |
|---|---|---|
| **AWS Compute & Database** | EC2 (`2× t3.medium`), Amazon RDS PostgreSQL (`db.t4g.medium`, `pgvector`, Multi-AZ saat pilot), VPC/ALB/NAT/Route 53 (`~Rp25 jt/bln` pilot; `Rp142 jt` total 40m). | Region utama Jakarta; validasi harga via *AWS Pricing Calculator*; tagging biaya per environment; review mingguan PM + DevOps. |
| **Storage & Backup** | Amazon S3 (`100 GB` awal untuk PDF & artefak) dan AWS Backup (snapshot & retensi). | Estimasi GB/bulan & lifecycle policy; enkripsi KMS, akses privat per akun, serta uji *restore* pra-rilis (`5.5`). |
| **WAF, Logging, Monitoring** | AWS WAF, Secrets Manager, Cognito, KMS, CloudWatch dashboard & alarm. | Tetapkan masa retensi log; aktifkan *AWS Budget Alert* dan pantau biaya transfer data. |
| **Model AI & Embedding (RAG)** | **Amazon Bedrock** untuk kapasitas pilot maks. `950 PDF` & `8.375 pertanyaan AI/bulan`. | Pemilihan model berbasis benchmark mutu (`≥ 90%`), biaya token, dukungan region Jakarta, & kepatuhan privasi; ditegakkan oleh modul kuota Free/Plus. |
| **Payment Gateway** | **Midtrans** untuk transaksi paket Plus Rp39.000/bulan (`Rp1 jt` pagu biaya transaksi/rekonsiliasi pilot). | Uji sandbox lengkap (`6.6`), verifikasi signature webhook idempoten, rekonsiliasi transaksi bersama Finance. |
| **Pelatihan & Tools Kerja** | Pelatihan wajib AI `W03` (`Rp6 jt`), dana kompetensi individu (`Rp12 jt`), software/lisensi (`Rp7 jt`: Figma, CI, security tools, domain/SSL). | ChatGPT Pro gratis disediakan perusahaan (`Rp0` anggaran proyek). Pencairan dana kompetensi butuh persetujuan PM + bukti pembayaran. |

> *Catatan PMP:* Seluruh angka estimasi layanan AWS mengacu pada kalkulasi perencanaan melalui [AWS Pricing Calculator](https://calculator.aws/), [Amazon RDS Pricing](https://aws.amazon.com/rds/postgresql/pricing/), dan [Amazon Bedrock Pricing](https://aws.amazon.com/bedrock/pricing/), dan diverifikasi kembali secara berkala seiring perubahan tarif atau volume aktual.

---

## Navigasi Modul
- Sebelumnya: [08. Human Resource Management & Team Bonding](08-human-resource-dan-team-bonding.md)
- Selanjutnya: [10. Project Closing, Serah Terima Operasional & Lessons Learned](10-closing-dan-serah-terima.md)
