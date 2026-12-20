# 07. Project Quality Management & Strategi Pengujian PahaMIn

> **Keterkaitan Materi Kuliah:** Pertemuan 10 (*Project Quality Management — ISO 9000/25010, Quality Planning, Quality Assurance, Quality Control, Cost of Quality, 7 Basic Tools of Quality, Six Sigma/DMAIC, dan Software Testing*).

---

## 1. Tiga Proses Quality Management pada PahaMIn

Mengacu pada definisi kualitas (*Conformance to Requirements* & *Fitness for Use*), kualitas pada PahaMIn tidak hanya diuji di akhir (`W25–W28`), melainkan dikelola dalam tiga proses berkesinambungan:
1. **Quality Planning (`W03–W12`):** Menetapkan standar **ISO/IEC 25010:2023**, kriteria penerimaan SKPL, matriks verifikasi proses, dan Test Plan (`6.1a`) sebelum satu baris kode produksi ditulis.
2. **Quality Assurance (`W13–W29`):** Menjaga *proses* kerja tetap benar melalui standar desain UI/UX Figma, peer review GitHub, pipeline CI GitHub Actions, latihan & verifikasi manusia atas output ChatGPT Pro (`W03`), serta audit keamanan.
3. **Quality Control (`W13–W29`):** Memeriksa *hasil/produk* melalui Unit/Contract Test, Functional & Regression Testing (`6.1b`), Integration Testing (`6.2`), Security Testing (`6.3`), AI Quality/RAG Evaluation (`6.4`), Performance/Load Testing (`6.5`), Payment Testing (`6.6`), dan UAT (`6.7`).

---

## 2. Standar Kualitas Proyek Berbasis ISO/IEC 25010:2023 (Tabel 8 PMP)

Keenam aspek kualitas TI (*Functionality, Features, System Outputs, Performance, Reliability, Maintainability*) dioperasionalkan dalam target kuantitatif berikut:

| Area Kualitas | Kriteria Target Baseline PMP | Metode Verifikasi (WBS) |
|---|---|---|
| **Fitur Fungsional** | **100%** kebutuhan prioritas *Must* pada SKPL lulus pengujian. | Functional & regression testing oleh QA (`6.1b`). |
| **Performa** | • `p95` waktu muat halaman `≤ 2,5 detik`<br>• API non-AI `≤ 500 ms`<br>• Pemrosesan PDF `≤ 2 menit`<br>• AI mulai merespons `≤ 5 detik` | Uji beban **25 pengguna bersamaan** di lingkungan staging (`6.5`, `W27`). |
| **Kualitas AI (RAG)** | • **≥ 90%** jawaban sesuai sumber dengan sitasi halaman tepat<br>• **≥ 90%** kasus tanpa bukti dijawab dengan pernyataan informasi tidak cukup | Penilaian jawaban, sitasi, & relevansi retrieval pada dataset berlabel oleh QA & SA (`6.4`, `W26`). |
| **Keamanan** | • **0** akses silang akun atau dokumen PDF tanpa izin<br>• **0** kerentanan kritis/tinggi yang masih terbuka sebelum pilot | Uji otorisasi, pemindaian dependensi/berkas, uji prompt injection, & audit log (`6.3`, `W25`). |
| **Ketersediaan & Reliabilitas** | • Ketersediaan **≥ 99,9%** selama pilot 8 minggu (`W30–W37`)<br>• Backup & pemulihan database/dokumen berhasil diuji | Monitoring CloudWatch selama pilot & uji restore sebelum rilis (`5.4`, `5.5`). |
| **Subscription & Pembayaran** | • Seluruh skenario kuota Free (`2 PDF / 15 AI`) & Plus (`20 PDF / 200 AI`), pembayaran berhasil/gagal, & aktivasi lulus<br>• **0** transaksi tercatat ganda | Uji integrasi Midtrans di sandbox, verifikasi webhook idempoten, & rekonsiliasi (`6.6`, `W26–W27`). |
| **Kemudahan Penggunaan** | • Alur utama berjalan di desktop & perangkat mobile<br>• Fitur aksesibilitas (tema, ukuran teks, navigasi keyboard) berfungsi | Uji tampilan responsif, navigasi, aksesibilitas, & UAT (`6.7`, `W28`). |

---

## 3. Matriks Verifikasi Proses & Kriteria Penerimaan (Tabel 9 PMP)

| Kegiatan Verifikasi | Kriteria Penerimaan | Periode Penilaian |
|---|---|---|
| Persetujuan baseline | Charter dan baseline lingkup, jadwal, biaya, WBS/RACI disetujui sesuai kewenangan sponsor | `W01–W08`; saat perubahan |
| Verifikasi kebutuhan | Kebutuhan *Must* memiliki kriteria penerimaan dan test case | `W03–W12` |
| Verifikasi fitur & integrasi | Fitur sprint lulus QA; seluruh kebutuhan *Must* lulus pengujian akhir | `W13–W26` |
| Keamanan & data | Isolasi akun, otorisasi PDF, & keamanan lulus; uji restore selesai sebelum rilis | `W25`; sebelum `W29` |
| Verifikasi AI | Target kualitas jawaban dan sitasi pada Tabel 8 (`≥ 90%`) terpenuhi | `W26` |
| Verifikasi subscription | Kuota, status paket, dan transaksi pembayaran sesuai skenario uji | `W26–W27` |
| Verifikasi performa | Target waktu respons dan beban 25 user pada Tabel 8 terpenuhi | `W27` |
| UAT & rilis | UAT disetujui Department Sponsor; temuan kritis/tinggi ditutup & diuji ulang | `W28–W29` |
| Evaluasi pilot | Availability (`≥ 99,9%`), hasil uji, dan masukan pengguna dievaluasi bersama Dept. Sponsor | `W30–W38` |
| Penerimaan proyek | Serah terima dan dokumentasi selesai; Department Sponsor menyetujui hasil proyek | `W39–W40` |

---

## 4. Cost of Quality (CoQ) & 4 Jenis Pengujian Perangkat Lunak

Dalam materi *Week 10*, biaya kualitas terbagi dua: **Cost of Conformance** (biaya mencegah cacat) dan **Cost of Nonconformance** (kerugian bila cacat lolos):

| Kategori Cost of Quality | Penerapan pada Proyek PahaMIn |
|---|---|
| **Prevention Cost** *(Conformance)* | Penyusunan SKPL/DPPL sebelum coding (`W08–W12`), pelatihan wajib AI `W03` (Rp6 jt) agar prompt/kode tidak asal tempel, standar desain Figma, dan pembatasan aturan keamanan sejak awal. |
| **Appraisal Cost** *(Conformance)* | Test Plan (`6.1a`), pengujian otomatis CI GitHub Actions, pengujian QA 920 jam (`Rp69 jt`), alat pemindaian keamanan & uji (`Rp2 jt`), serta UAT (`W28`). |
| **Internal Failure Cost** *(Nonconformance)* | Perbaikan bug & *retest* pada `W29` (`R1`), serta pengulangan indeksasi/chunking saat uji RAG `W26` gagal mencapai `90%`. |
| **External Failure Cost** *(Nonconformance)* | Potensi keluhan peserta pilot (`W30–W37`), pembayaran Plus gagal tercatat (double charge), kebocoran akses dokumen, atau downtime di luar target `≥ 99,9%` yang merusak reputasi produk. |

**Empat Tingkat Pengujian (*4 Types of Testing*):**
1. **Unit Testing:** Pengujian fungsi terisolasi (mis. validasi Pydantic, Zod, logika parser PDF, fungsi hitung kuota).
2. **Integration Testing (`6.2`):** Pengujian jalur end-to-end Frontend Next.js ↔ FastAPI ↔ PostgreSQL `pgvector` ↔ Amazon Bedrock ↔ Webhook Midtrans.
3. **System Testing (`6.3–6.6`):** Uji keamanan, mutu RAG (`≥ 90%`), performa 25 user bersamaan, dan skenario bisnis pembayaran penuh.
4. **User Acceptance Testing (`6.7`, `W28`):** Pengujian validasi oleh perwakilan pengguna dan **Department Sponsor** sebelum deployment pilot `W29`.

---

## 5. Penerapan Quality Tools & Six Sigma / DMAIC pada Kasus RAG PahaMIn

Salah satu tantangan kualitas tersulit di PahaMIn adalah **akurasi sitasi jawaban AI Ruang Paham (`≥ 90%`)**. Berikut contoh penerapan alat mutu *Week 10*:

### A. Cause-and-Effect (Fishbone / Ishikawa) — Akar Masalah Sitasi RAG Melenceng
```mermaid
flowchart LR
    M1["<b>Dokumen Input</b><br/>PDF hasil scan / banyak tabel<br/>atau istilah teknis padat"] --> C["<b>Sitasi RAG Akurasi < 90%<br/>atau Jawaban Halusinasi</b>"]
    M2["<b>Metode Chunking & Retrieval</b><br/>Potongan ±500 token memutus kalimat;<br/>Top-K=5 kurang relevan"] --> C
    M3["<b>Model & Prompt</b><br/>Prompt tidak mewajibkan penolakan<br/>saat bukti tidak ada"] --> C
    M4["<b>Lingkungan Uji</b><br/>Dataset uji belum mencakup<br/>variasi dokumen akademik Indonesia"] --> C
```

### B. Siklus Perbaikan Terstruktur **DMAIC** (W26–W29)
1. **Define:** Tetapkan batas defect: jawaban tanpa sitasi halaman benar atau gagal menolak saat konteks tidak cukup adalah cacat (*defect*), dengan target keberhasilan `≥ 90%`.
2. **Measure:** QA dan SA menjalankan evaluasi pada dataset berlabel (`6.4`) dan mencatat jenis kegagalan memakai **Check Sheet** (salah nomor halaman, halusinasi di luar PDF, gagal ekstrak tabel).
3. **Analyze:** Gunakan **Pareto Chart (prinsip 80/20)** untuk mengidentifikasi `20%` penyebab utama (misalnya 80% error berasal dari pemotongan chunk dan prompt grounding) serta **5 Whys** hingga akar masalahnya ditemukan.
4. **Improve:** Perbaiki strategi chunking/metadata nomor halaman dan pertegas *system prompt* penolakan jujur pada layanan Amazon Bedrock.
5. **Control:** Tambahkan skenario regresi RAG pada pipeline QA sebelum rilis `R1` (`W29`) serta pantau *feedback* pengguna selama pilot (`W30–W37`) melalui **Control Chart / Check Sheet** mingguan.

---

## Navigasi Modul
- Sebelumnya: [06. Stakeholder & Communications Management](06-stakeholder-dan-komunikasi.md)
- Selanjutnya: [08. Human Resource Management & Team Bonding](08-human-resource-dan-team-bonding.md)
