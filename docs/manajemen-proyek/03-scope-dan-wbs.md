# 03. Project Scope Management & Work Breakdown Structure (WBS)

> **Keterkaitan Materi Kuliah:** Chapter 5 (*Project Scope Management — Scope Planning, Requirements Management, Scope Statement, WBS 100% Rule, Scope Validation, Scope Control*) serta analisis penerapan **WBS Waterfall vs Agile Scrum (Hibrida)**.

---

## 1. Proses Project Scope Management pada PahaMIn

1. **Plan Scope Management:** Ditetapkan pada Bab 2 PMP (`PMP_PahaMIn_INTERCORP_v2.docx`) beserta batas otorisasi perubahan lingkup pada Project Charter.
2. **Collect Requirements (`2.1`):** Wawancara mahasiswa/calon pengguna dan analisis kebutuhan bisnis INTERCORP oleh System Analyst (`W04–W06`), dibantu fasilitas ChatGPT Pro secara terstruktur pascapelatihan AI `W03`.
3. **Define Scope (`2.2`):** Didokumentasikan secara atomik dalam [`../spesifikasi/project-requirements.md`](../spesifikasi/project-requirements.md) (PRD) dan [`../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.3.md`](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.3.md) (`FR-*`, `NFR-*`, `BAT-*`, `BR-*`).
4. **Create WBS (`1.2`):** Pemecahan 100% lingkup menjadi **7 paket utama (`1.0–7.0`)** beserta *WBS Dictionary*.
5. **Validate Scope:** Dilakukan secara inkremental melalui *Sprint Review* pada `W13–W24` (`S1`), UAT formal bersama Department Sponsor pada `W28` (`6.7`), dan evaluasi akhir `W39–W40` (`7.6`).
6. **Control Scope:** Mencegah *scope creep* (seperti permintaan mendadak *AI Quiz Generator* atau dukungan *offline*) melalui prosedur *Integrated Change Control* (lihat [Modul 02](02-integration-dan-kelayakan-finansial.md)).

---

## 2. Scope Baseline (In-Scope vs Out-of-Scope)

| Kategori | Ruang Lingkup Resmi Baseline PMP 40 Minggu |
|---|---|
| **In-Scope** | 1. Autentikasi dan manajemen akun pengguna.<br>2. **Matriks Eisenhower** (`Do`, `Decide`, `Delegate`, `Delete`) untuk pengelolaan dan prioritas tugas.<br>3. **Ruang Paham** (unggah PDF maks. 5 MB / 20 halaman, ekstraksi, ringkasan otomatis, tanya jawab berbasis **RAG** dengan rujukan halaman tepat, dan riwayat percakapan).<br>4. Profil pengguna dan statistik aktivitas belajar (*streak*).<br>5. Preferensi aksesibilitas (tema, ukuran teks, tampilan responsif).<br>6. Umpan balik dan pelaporan kendala pengguna.<br>7. Manajemen subscription paket **Free** (`2 PDF & 15 AI/bulan`) dan **Plus** (`Rp39.000/bulan`; `20 PDF & 200 AI/bulan`) beserta pembatasan kuota.<br>8. Integrasi payment gateway **Midtrans** (checkout, perpanjangan, verifikasi webhook idempoten, riwayat transaksi).<br>9. Quality Assurance (fungsional, integrasi, keamanan, mutu RAG, performa 25 user bersamaan, subscription, UAT).<br>10. Infrastruktur & deployment **AWS wilayah Jakarta**, pilot komersial 8 minggu (`W30–W37`), dokumentasi akhir, dan serah terima operasional (`W39`). |
| **Out-of-Scope** | 1. **AI Quiz Generator** (dikeluarkan dari baseline proyek).<br>2. **Peluncuran komersial berskala besar** (hanya pilot terbatas 500 akun / 250 MAU).<br>3. **Pemeliharaan dan operasional rutin pascaproyek** (diserahterimakan ke Divisi Produk & Operasional INTERCORP pada `W39` dengan anggaran operasional terpisah).<br>4. Mode offline dan aplikasi mobile native. |

---

## 3. Work Breakdown Structure (WBS) — Prinsip *100% Rule*

Sesuai kaidah *100% Rule* pada manajemen lingkup, seluruh pekerjaan proyek PahaMIn (`100%` In-Scope termasuk manajemen proyek, perancangan, pembangunan, AWS/DevOps, QA, dan pilot/penutupan) terwakili dalam WBS dan tidak ada pekerjaan di luar lingkup yang dimasukkan.

![Work Breakdown Structure PahaMIn](PMP/PMP_WBS_Baru.png)

### Kamus WBS Lengkap (`1.0` – `7.0`)

| WBS | Paket Kerja | Deskripsi Pekerjaan | Deliverable |
|---|---|---|---|
| **1.0** | **Project Management** | Perencanaan, koordinasi, dan pengendalian proyek (`W01–W40`). | Dokumen manajemen proyek |
| `1.1` | Penyusunan Project Charter & kickoff | Tujuan, lingkup awal, stakeholder, kewenangan PM, dan kickoff. | Project Charter & notulen kickoff |
| `1.2` | Penyusunan PMP | Rencana scope, jadwal, biaya, SDM, mutu, komunikasi, risiko, pengadaan. | Dokumen PMP (`PMP_PahaMIn_INTERCORP_v2.docx`) |
| `1.3` | Monitoring & pengendalian proyek | Pemantauan progres, milestone, deviasi baseline, perubahan. | Status Report & Change Request Log |
| `1.4` | Pengelolaan stakeholder & komunikasi | Keterlibatan stakeholder, koordinasi rapat, pelaporan. | Stakeholder Register, Comm. Matrix, notulen |
| `1.5` | Pengendalian biaya & risiko | Realisasi anggaran, identifikasi risiko, mitigasi. | Cost Report & Risk Register |
| **2.0** | **Requirements & Design** | Analisis kebutuhan dan perancangan sistem (`W04–W12`). | Dokumen kebutuhan & rancangan sistem |
| `2.1` | Wawancara & analisis kebutuhan | Mengumpulkan kebutuhan pengguna & bisnis INTERCORP. | Hasil wawancara & analisis kebutuhan |
| `2.2` | Penyusunan SKPL | Kebutuhan fungsional, nonfungsional, batasan, kriteria uji. | Dokumen SKPL |
| `2.3` | Penyusunan DPPL | Rancangan teknis, database, API, komponen, interaksi. | Dokumen DPPL |
| `2.4` | Perancangan arsitektur sistem | Hubungan frontend, backend, DB, layanan AI, dan AWS. | System Architecture Diagram |
| `2.5` | Perancangan UI/UX | User flow, wireframe, design system, prototipe Figma. | Wireframe, Design System, prototipe Figma |
| `2.6` | Perancangan subscription | Paket Free/Plus, kuota, alur bayar & perpanjangan Midtrans. | Rancangan subscription & Payment Flow |
| **3.0** | **Frontend Development** | Pengembangan antarmuka aplikasi Next.js (`W13–W24`). | Frontend aplikasi PahaMIn |
| `3.1` | UI autentikasi & akun | Halaman registrasi, login, dan pengaturan akun. | UI autentikasi & manajemen akun |
| `3.2` | UI Matriks Eisenhower | Antarmuka pengelolaan & pengelompokan 4 kuadran tugas. | UI Matriks Eisenhower |
| `3.3` | UI Ruang Paham | Antarmuka unggah PDF, ringkasan, tanya jawab AI, sitasi, riwayat. | UI Ruang Paham |
| `3.4` | UI profil & statistik | Halaman profil dan visualisasi statistik aktivitas belajar. | UI profil & dashboard statistik |
| `3.5` | UI preferensi aksesibilitas | Pengaturan tema, ukuran teks, preferensi tampilan. | UI pengaturan aksesibilitas |
| `3.6` | UI feedback | Formulir masukan dan pelaporan kendala pengguna. | UI feedback pengguna |
| `3.7` | UI subscription & pembayaran | Halaman paket Free/Plus, upgrade, checkout, riwayat transaksi. | UI subscription & pembayaran |
| **4.0** | **Backend & AI/API Development** | Pengembangan logika sistem, database, API, RAG, & Midtrans (`W13–W24`). | Backend & layanan AI PahaMIn |
| `4.1` | Database & REST API | Skema PostgreSQL, relasi, migrasi, REST API FastAPI. | Database PostgreSQL & REST API docs |
| `4.2` | Autentikasi & otorisasi | Mekanisme autentikasi, sesi, pembatasan akses per akun. | Modul autentikasi & otorisasi |
| `4.3` | Logika bisnis & pengelolaan tugas | Pengelolaan tugas, profil, statistik, dan feedback. | Business logic & API fitur terkait |
| `4.4` | Pemrosesan & penyimpanan PDF | Unggah, validasi isi, ekstraksi PyMuPDF, chunking, penyimpanan. | PDF Processing Pipeline |
| `4.5` | RAG & integrasi AI | Embedding, retrieval `pgvector`, integrasi Amazon Bedrock & sitasi. | RAG Pipeline & AI API |
| `4.6` | Subscription & kuota | Pengelolaan paket, masa berlaku, pembatasan PDF & AI bulanan. | Subscription & Quota Management Module |
| `4.7` | Integrasi Midtrans | Pembuatan transaksi, verifikasi webhook idempoten, aktivasi paket. | Modul integrasi Midtrans & API bayar |
| **5.0** | **AWS & DevOps** | Penyediaan dan pengelolaan infrastruktur AWS Jakarta (`W09–W29`). | Infrastruktur AWS siap pakai |
| `5.1` | Konfigurasi infrastruktur AWS | EC2, RDS PostgreSQL (`pgvector`), S3, VPC, jaringan pendukung. | AWS Environment |
| `5.2` | Konfigurasi CI/CD | Otomasi build, testing, deploy via GitHub Actions. | CI/CD Pipeline |
| `5.3` | Keamanan infrastruktur | IAM, Security Group, WAF, SSL/TLS, KMS, Secrets Manager, Cognito. | Konfigurasi keamanan infrastruktur |
| `5.4` | Monitoring & logging | Pemantauan performa, log, alarm ketersediaan via CloudWatch. | Monitoring Dashboard & Alert System |
| `5.5` | Backup & recovery | Backup terjadwal & uji pemulihan database serta dokumen. | Backup Policy & Recovery Test Report |
| `5.6` | Deployment aplikasi | Deployment penuh ke lingkungan pilot AWS (`W29`). | Aplikasi siap akses peserta pilot |
| **6.0** | **Quality Assurance** | Pengujian dan verifikasi kualitas menyeluruh (`W09–W28`). | Dokumen hasil pengujian aplikasi |
| `6.1` | Functional Testing | Penyusunan Test Plan (`6.1a`) & uji fungsi/regresi (`6.1b`). | Test Plan, Test Case, Functional Report |
| `6.2` | Integration Testing | Uji integrasi frontend, backend, DB, AI Bedrock, dan Midtrans. | Integration Test Report |
| `6.3` | Security Testing | Uji kerentanan, otorisasi, isolasi akun, prompt injection. | Security Test Report |
| `6.4` | AI Quality Testing | Uji akurasi jawaban, retrieval, dan ketepatan sitasi halaman (`≥ 90%`). | AI Evaluation Report |
| `6.5` | Performance Testing | Uji latensi (`p95 ≤ 2,5s`, AI `≤ 5s`) & beban 25 pengguna bersamaan. | Performance Test Report |
| `6.6` | Subscription & Payment Testing | Uji kuota Free/Plus, pembayaran sandbox Midtrans, webhook, kedaluwarsa. | Subscription & Payment Test Report |
| `6.7` | User Acceptance Testing | Verifikasi kebutuhan pengguna & persetujuan Department Sponsor (`W28`). | UAT Report & Sign-off |
| **7.0** | **Pilot & Closing** | Pelaksanaan pilot komersial, evaluasi, serah terima, penutupan (`W30–W40`). | Dokumen penerimaan & penutupan |
| `7.1` | Pelaksanaan pilot komersial | Pilot 8 minggu (`W30–W37`): 500 akun, 250 MAU (225 Free, 25 Plus). | Pilot Implementation Report |
| `7.2` | Pengumpulan feedback pengguna | Survei, wawancara, dan metrik penggunaan selama pilot. | User Feedback Report |
| `7.3` | Evaluasi produk & model bisnis | Evaluasi MAU, konversi Plus, pendapatan, retensi, biaya cloud (`W38`). | Product & Business Evaluation Report |
| `7.4` | Penyusunan dokumentasi akhir | Dokumentasi teknis, panduan pengguna, panduan operasional. | Technical, User, & Operation Manual |
| `7.5` | Serah terima operasional | Penyerahan kode, akses AWS, aset, dan knowledge transfer (`W39`). | Berita Acara Serah Terima & KT |
| `7.6` | Sponsor Acceptance | Persetujuan hasil proyek oleh Department Sponsor (`W40`). | Project Acceptance Document |
| `7.7` | Project Closure | Evaluasi akhir, *lessons learned*, administrasi penutupan (`W40`). | Project Closure & Lessons Learned |

---

## 4. Perbandingan WBS Waterfall vs Agile Scrum (Penerapan Hibrida di PahaMIn)

Pada materi perkuliahan dan studi kasus tim, WBS dapat disusun menurut **Fase (Waterfall)** atau **Epic & Sprint (Agile Scrum)**. PahaMIn menggunakan keduanya secara komplementer:

| Aspek | Pendekatan Berbasis Fase (WBS `1.0–7.0`) | Pendekatan Agile Scrum (Fase Construction `W13–W24`) |
|---|---|---|
| **Pengelompokan** | Berdasarkan fase & spesialisasi kerja (`Management`, `Design`, `Frontend`, `Backend`, `DevOps`, `QA`, `Closing`) | Berdasarkan **Epic** nilai pengguna (*Auth & Akun*, *Matriks Eisenhower*, *Ruang Paham RAG*, *Profil & Aksesibilitas*, *Subscription & Midtrans*) dipecah ke **6 Sprint × 2 minggu** |
| **Kelebihan untuk PahaMIn** | Memastikan *stage-gate* persetujuan charter, SKPL, DPPL, UAT, serah terima W39, dan kontrol biaya 10 periode berjalan rapi. | Memungkinkan fitur inti diuji secara bertahap tiap 2 minggu (`6.1b` & `6.2`), sehingga kendala integrasi RAG/Bedrock atau webhook Midtrans terdeteksi sebelum minggu ke-24. |
| **Definition of Done (DoD) Sprint** | Verifikasi gerbang fase sesuai Tabel 9 PMP | Kode lolos peer review & CI, validasi Zod/Pydantic aktif, isolasi akun teruji, terdeploy ke staging AWS, dan didemokan pada Sprint Review. |

### Pemetaan 6 Sprint Construction (`W13–W24`, masing-masing 2 minggu)
- **Sprint 1 (`W13–W14`):** Fondasi DB & REST API (`4.1`), pipeline CI/CD (`5.2`), awal keamanan AWS (`5.3`), awal UI Auth (`3.1`).
- **Sprint 2 (`W15–W16`):** Autentikasi & otorisasi penuh (`4.2`), finalisasi UI Auth (`3.1`), awal UI Matriks (`3.2`), awal logika tugas (`4.3`), monitoring (`5.4`), awal uji integrasi (`6.2`).
- **Sprint 3 (`W17–W18`):** Penyelesaian UI & logika Matriks (`3.2`, `4.3`), pemrosesan & penyimpanan PDF (`4.4`), awal UI Ruang Paham (`3.3`), lanjutan logging (`5.4`).
- **Sprint 4 (`W19–W20`):** Finalisasi pipeline PDF (`4.4`), awal implementasi RAG Bedrock & sitasi (`4.5`), lanjutan UI Ruang Paham (`3.3`), awal UI Profil (`3.4`).
- **Sprint 5 (`W21–W22`):** Finalisasi RAG & sitasi (`4.5`), penyelesaian UI Ruang Paham & Profil (`3.3`, `3.4`), awal UI & modul Subscription kuota (`3.7`, `4.6`), awal UI Aksesibilitas (`3.5`).
- **Sprint 6 (`W23–W24`):** Finalisasi Subscription, kuota & integrasi **Midtrans** (`4.6`, `4.7`, `3.7`), UI Aksesibilitas & Feedback (`3.5`, `3.6`), serta awal implementasi Backup & Recovery (`5.5`).

---

## Navigasi Modul
- Sebelumnya: [02. Integration & Kelayakan Finansial](02-integration-dan-kelayakan-finansial.md)
- Selanjutnya: [04. Time Management, Network Diagram, CPM, PERT & Gantt](04-time-cpm-pert-dan-gantt.md)
