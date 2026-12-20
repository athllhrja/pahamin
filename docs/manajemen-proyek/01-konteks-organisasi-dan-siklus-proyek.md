# 01. Konteks Organisasi, Siklus Proyek & Pendekatan Manajemen Proyek PahaMIn

> **Keterkaitan Materi Kuliah:** Pertemuan 1 (*Pengantar Manajemen Proyek & Mengapa Proyek TIK Bisa Gagal*) dan Pertemuan 2 (*Organisasi & Proses Manajemen Proyek — System Approach, Three Sphere Model, Struktur Organisasi, dan 5 Process Groups*).

---

## 1. Mengapa PahaMIn Dikelola sebagai Proyek (Bukan Sekadar "Bikin Aplikasi")

Pada mata kuliah Manajemen Proyek TIK, ditekankan pergeseran pola pikir **from "Bikin Aplikasi" to "Mengelola Proyek"**. Banyak proyek perangkat lunak gagal bukan karena pengembang tidak bisa menulis kode, melainkan karena tujuan yang kabur, komunikasi buruk, *scope creep*, estimasi jadwal/biaya yang tidak realistis, lemahnya pembagian peran, dan risiko teknis yang tidak diantisipasi.

**PahaMIn** adalah aplikasi web *Software as a Service* (SaaS) yang dikembangkan oleh **INTERCORP** selama **40 minggu kerja (W01–W40)** untuk membantu pelajar dan mahasiswa mengatasi dua masalah utama:
1. **Kesulitan menentukan prioritas tugas akademik** → diatasi melalui **Matriks Eisenhower** (`Do`, `Decide`, `Delegate`, `Delete`).
2. **Inefisiensi memahami materi PDF yang panjang** → diatasi melalui **Ruang Paham** berbasis **Retrieval-Augmented Generation (RAG)** dengan ringkasan otomatis, tanya jawab terarah, dan rujukan nomor halaman akurat (`≥ 90%`).

| Dimensi Perbandingan | Proyek Pengembangan PahaMIn (W01–W40) | Operasional Rutin INTERCORP (Pasca-W39) |
|---|---|---|
| **Sifat Pekerjaan** | Sementara (*temporary*), memiliki awal (`W01`) dan akhir jelas (`W40`) | Berkelanjutan (*ongoing*), berulang setiap bulan |
| **Tujuan** | Membangun aplikasi SaaS freemium, menguji pilot 8 minggu (W30–W37), dan menyerahkan sistem | Menjaga SLA layanan harian, billing rutin, dukungan pelanggan, dan pemeliharaan server |
| **Hasil (Deliverable)** | Produk unik: web app PahaMIn di AWS Jakarta + integrasi Midtrans + dokumentasi & berita acara serah terima | Layanan operasional yang stabil dan berkelanjutan |
| **Penanggung Jawab** | Tim Proyek 6 Peran di bawah Project Manager (Calvin Immanuel Lado) | Divisi Produk dan Operasional INTERCORP (pasca serah terima W39) |

---

## 2. Project vs Product & Quadruple Constraint

Dalam manajemen proyek TIK, **Proyek $\neq$ Produk**:
- **Proyek** adalah rangkaian usaha sementara (`W01–W40`) untuk melahirkan produk dan memvalidasinya hingga pilot komersial terbatas.
- **Produk** adalah hasil nyatanya (platform PahaMIn dengan model *freemium* **Free** dan **Plus** Rp39.000/bulan) yang akan terus hidup dan dikelola secara operasional setelah proyek ditutup pada `W40`.

Keberhasilan proyek PahaMIn dikendalikan oleh keseimbangan **Quadruple Constraint**:

| Batasan Proyek | Target Baseline PMP 40 Minggu |
|---|---|
| **Scope (Ruang Lingkup)** | Autentikasi, Matriks Eisenhower, Ruang Paham (PDF + RAG + sitasi + riwayat), Profil & Statistik, Preferensi Aksesibilitas, Umpan Balik, Subscription Free/Plus & pembayaran Midtrans, deployment AWS Jakarta, QA/UAT, dan pilot 8 minggu. *AI Quiz Generator*, peluncuran komersial besar, dan operasional rutin pasca-W39 berada di luar lingkup. |
| **Time (Waktu)** | **40 minggu kerja** (`W01–W40`), terdiri atas 7 fase termasuk 6 sprint konstruksi (`W13–W24`), QA/UAT (`W25–W29`), Pilot (`W30–W37`), dan Penutupan (`W38–W40`). |
| **Cost (Biaya)** | Total anggaran **Rp1.064.043.750** (`Subtotal Rp967.312.500` + `Contingency Reserve 10% Rp96.731.250`) untuk 10 periode anggaran, dengan `Rp0` beban untuk inventaris perangkat dan langganan **ChatGPT Pro gratis** dari perusahaan. |
| **Quality (Kualitas)** | Standar **ISO/IEC 25010:2023**: 100% kebutuhan *Must* lulus, `p95` muat halaman `≤ 2,5 dtk`, API non-AI `≤ 500 ms`, pemrosesan PDF `≤ 2 mnt`, AI mulai merespons `≤ 5 dtk`, akurasi & sitasi RAG `≥ 90%`, ketersediaan pilot `≥ 99,9%`, dan `0` kebocoran akses lintas akun. |

---

## 3. System Approach & Three Sphere Model

Berdasarkan konsep *System Approach* dalam Manajemen Proyek TI, sebuah proyek tidak pernah berdiri sendiri di ruang hampa, melainkan berada di pertemuan tiga lingkup (*Three Sphere Model*): **Business**, **Organization / People**, dan **Technology**.

```mermaid
flowchart TB
    subgraph ENV["Lingkungan Organisasi & Regulasi (INTERCORP, Komdigi PSE, Pasar Mahasiswa)"]
        B["<b>BUSINESS SPHERE</b><br/>• SaaS Freemium (Free vs Plus Rp39.000/bln)<br/>• Pagu proyek Rp1,064 M & pilot 500 akun / 250 MAU<br/>• BEP operasional 1.750 pelanggan Plus<br/>• Justifikasi RAG: kendali biaya token bedrock"]
        P["<b>ORGANIZATION / PEOPLE SPHERE</b><br/>• Executive & Department Sponsor + Finance<br/>• 6 peran tim inti (6.455 jam-orang)<br/>• Pelatihan AI W03 & ChatGPT Pro gratis<br/>• 6 program Team Bonding (Tuckman)"]
        T["<b>TECHNOLOGY SPHERE</b><br/>• Next.js (TypeScript) + Tailwind + shadcn/ui<br/>• FastAPI + PyMuPDF + RAG Amazon Bedrock<br/>• AWS Jakarta (EC2, RDS pgvector, S3, Cognito, WAF)<br/>• Payment Gateway Midtrans & GitHub Actions CI/CD"]
        B <--> P
        P <--> T
        T <--> B
    end
```

**Dampak Ripple Effect (Satu Perubahan Memengaruhi Banyak Sisi):**
Misalnya ketika diputuskan tidak memakai LLM *full-context* non-RAG melainkan arsitektur **RAG (`Amazon Bedrock + pgvector`)**:
- *Technology:* Perlu pipeline chunking (±500 token, overlap 50), database vektor `pgvector`, dan verifikasi sitasi halaman.
- *Business:* Menjaga estimasi biaya cloud tetap dalam pagu `Rp25.000.000/bulan` saat pilot dan menghindari pembengkakan biaya token.
- *People/Quality:* QA dan System Analyst perlu menyiapkan dataset uji berlabel pada `W26` untuk memastikan akurasi dan penolakan saat bukti tidak cukup mencapai `≥ 90%`.

---

## 4. Struktur Organisasi Proyek PahaMIn

Secara teori, proyek dapat dijalankan pada struktur **Functional**, **Matrix**, atau **Projectized**:

| Tipe Struktur | Ciri Utama | Kesesuaian pada Proyek PahaMIn |
|---|---|---|
| **Functional** (*Department is King*) | Keputusan dan staf terkotak di departemen masing-masing; komunikasi lintas fungsi lambat. | **Kurang cocok** untuk PahaMIn karena pengembangan aplikasi RAG membutuhkan sinkronisasi cepat antara SA, Frontend, Backend/AI, QA, dan DevOps. |
| **Projectized** (*Project is King*) | Tim bekerja khusus di bawah Project Manager dengan otonomi penuh. | **Diterapkan pada level tim inti:** 6 personel (PM penuh waktu + 5 spesialis) melaporkan progres langsung ke PM di luar birokrasi departemen teknis. |
| **Matrix** (*Two Directions, One Team*) | Berbagi otoritas antara fungsi organisasi dan Project Manager. | **Diterapkan pada tata kelola korporat INTERCORP:** PM memegang kendali operasional harian tim, tetapi keputusan strategis bisnis, akses peserta pilot, validasi anggaran, dan persetujuan perubahan besar terhubung dengan *Department Sponsor*, *Finance*, dan *Executive Sponsor*. |

Dengan demikian, tata kelola PahaMIn memadukan **tim pelaksana berorientasi Projectized** (lincah dan terintegrasi di bawah satu PM) dengan **tata kelola korporat bergaya Strong Matrix** (sponsor dan divisi keuangan tetap mengendalikan nilai bisnis dan batasan investasi).

---

## 5. Lima Kelompok Proses (*Process Groups*) & Pendekatan Hibrida 40 Minggu

Dalam *PMBOK®*, lima kelompok proses (**Initiating, Planning, Executing, Monitoring & Controlling, Closing**) tidak berjalan seperti air terjun kaku yang terputus, melainkan saling tumpang tindih (*overlapping*) dan berulang sepanjang proyek.

Pada PahaMIn, proyek menggunakan **pendekatan Hibrida**:
- **Tata Kelola Fase (Stage-Gate) Berstruktur** untuk *Inception*, *Planning*, *System Design*, *QA/UAT*, *Pilot*, dan *Closing* agar selaras dengan persetujuan sponsor dan audit baseline.
- **Agile Scrum (6 Sprint × 2 Minggu)** pada fase *Construction* (`W13–W24`) agar fitur UI, Backend/AI RAG, Midtrans, dan QA terintegrasi secara inkremental dan risiko teknis terdeteksi sejak dini.

### Pemetaan 5 Process Groups terhadap 7 Fase PahaMIn (`W01–W40`)

| Process Group | Aktivitas Kunci di PahaMIn | Fase & Periode PMP | Deliverable Utama |
|---|---|---|---|
| **1. Initiating** | Penyusunan & pengesahan *Project Charter*, penetapan 6 peran tim, identifikasi stakeholder awal, dan *Kickoff Meeting*. | **Inception/Kickoff** (`W01–W02`) | `Project Charter Approved`, Working Agreement & Ice-Breaking |
| **2. Planning** | Pelatihan AI wajib (`W03`), wawancara kebutuhan, rancangan subscription, SKPL, PMP baseline (WBS, jadwal, anggaran, RACI, kualitas, risiko, komunikasi), arsitektur sistem, UI/UX Figma, DPPL, setup awal AWS, dan Test Plan. | **Planning** (`W03–W08`) & **System Design** (`W09–W12`) | `Planning Completed` (SKPL, PMP v2) & `System Design Completed` (DPPL, Figma, AWS Setup, Test Plan) |
| **3. Executing** | Pengembangan aplikasi dalam 6 sprint (Frontend Next.js, Backend FastAPI/RAG Bedrock, Subscription & Midtrans, CI/CD, keamanan & backup AWS), pengujian QA/UAT, dan pelaksanaan pilot komersial terbatas 8 minggu (500 akun, 250 MAU). | **Construction** (`W13–W24`), **Testing & QA** (`W25–W29`), **Pilot** (`W30–W37`) | `Development Completed`, `UAT Approved`, `Pilot Completed` |
| **4. Monitoring & Controlling** | Pemantauan progres harian (*Daily Scrum*), kontrol jadwal & jalur kritis mingguan (`1.3`), pengelolaan stakeholder & komunikasi (`1.4`), kontrol biaya cloud/EVM & risiko (`1.5`), uji fungsional/regresi tiap sprint (`6.1b`, `6.2`), serta *Integrated Change Control*. | **Sepanjang Proyek** (`W01–W40`) | Status Report, Risk Register, Cost Report, QA/UAT Reports, Change Request Log |
| **5. Closing** | Evaluasi produk & bisnis pascapilot (`W38`), penyusunan dokumentasi akhir (`7.4`), serah terima operasional & *knowledge transfer* ke Divisi Produk & Operasional (`W39`), *Sponsor Acceptance*, dan *Project Closure* + *Lessons Learned* (`W40`). | **Closing** (`W38–W40`) | `Project Closed`, Berita Acara Serah Terima, Lessons Learned |

---

## Navigasi Modul Berikutnya
- Lanjut ke [02. Project Integration Management & Analisis Kelayakan Finansial](02-integration-dan-kelayakan-finansial.md)
- Kembali ke [Indeks Utama Repository](../../README.md)
