# 04. Project Time Management: Network Diagram, CPM, PERT & Gantt 40 Minggu

> **Keterkaitan Materi Kuliah:** Pertemuan 5 (*Project Time Management — Activity Sequencing, Dependency Types, FS/SS/FF/SF, PDM Network Diagram, Critical Path Method [ES/EF/LS/LF, Total Slack, Free Slack], PERT, Crashing & Fast Tracking*).

---

## 1. Proses & Konsep Penjadwalan Proyek PahaMIn

Proyek PahaMIn berdurasi **40 minggu kerja (`W01–W40`)**, dibagi menjadi 7 fase dan 10 periode anggaran (masing-masing 4 minggu).

### Jenis Ketergantungan & Relasi Aktivitas dalam PMP PahaMIn
- **Ketergantungan Wajib (*Mandatory*):** Contoh: `4.2` (Autentikasi) wajib menunggu `4.1` (Database & API), `4.5` (RAG) menunggu `4.4` (Ekstraksi PDF), `7.1` (Pilot) menunggu `5.6` (Deployment Pilot).
- **Ketergantungan Pilihan (*Discretionary*):** Contoh: pada W24–W27, `5.5` (Backup & Recovery) dan `6.4` (Uji Mutu AI) digeser ke akhir fase Construction/Testing meski pendahulu teknisnya sudah selesai lebih awal, demi menjaga beban kerja QA & DevOps tetap `≤ 40 jam/minggu` (*Resource Leveling*).
- **Ketergantungan Eksternal:** Ketersediaan layanan AWS Jakarta, Midtrans Sandbox/Production, kepatuhan PSE Komdigi, dan rekrutmen peserta pilot bersama Department Sponsor.
- **Relasi Aktivitas pada Tabel 3 PMP:** Menggunakan kombinasi **Finish-to-Start (`FS`)** (paling umum) dan **Start-to-Start dengan Lag (`SS + lag`)** (teknik *Fast Tracking*, misalnya `2.6` mulai `SS+2` setelah `2.1`, `3.2` mulai `SS+2` setelah `3.1`, `4.6` mulai `SS+2` setelah `4.5`, `4.7` mulai `SS+1` setelah `4.6`, serta `6.2` mulai `SS+2` setelah `6.1b`).

---

## 2. Rencana Milestone & Gantt Chart 40 Minggu

| Fase | Periode | Fokus Utama | Milestone |
|---|---|---|---|
| **Inception / Kickoff** | `W01–W02` | Inisiasi oleh PM, Project Charter, onboarding tim di W02, kickoff | `Project Charter Approved` |
| **Planning** | `W03–W08` | Pelatihan AI wajib (`W03`), wawancara kebutuhan, subscription, SKPL, PMP baseline | `Planning Completed` |
| **System Design** | `W09–W12` | Arsitektur sistem, UI/UX Figma, DPPL, setup awal AWS, Test Plan | `System Design Completed` |
| **Construction** | `W13–W24` | 6 Sprint × 2 minggu: Frontend, Backend/AI RAG, Subscription, Midtrans, AWS CI/CD | `Development Completed` |
| **Testing & QA** | `W25–W29` | Security (`W25`), AI Quality (`W26`), Payment & Performance (`W26–W27`), UAT (`W28`), Deploy (`W29`) | `UAT Approved` |
| **Pilot** | `W30–W37` | Pilot komersial 8 minggu (500 akun, 250 MAU), feedback, dokumentasi akhir | `Pilot Completed` |
| **Closing** | `W38–W40` | Evaluasi produk/bisnis (`W38`), serah terima (`W39`), Sponsor Acceptance & Closure (`W40`) | `Project Closed` |

![Gantt Chart 40 Minggu PahaMIn](PMP/PMP_Gantt_40_Minggu.png)

---

## 3. Precedence Diagramming Method (PDM) — Alur Kritis & Paralel

Diagram jaringan (*Activity-on-Node / PDM*) di bawah meringkas ketergantungan utama aktivitas deliverable dari `W01` hingga `W40` (aktivitas *level-of-effort* kontinu `1.3–1.5` dan payung sprint `S1` berjalan paralel sebagai kendali manajemen):

```mermaid
flowchart LR
    A11["1.1 Charter & Kickoff<br/>(2m | W01-W02)"] --> T1["T1 Pelatihan AI<br/>(1m | W03)"]
    A11 --> A12["1.2 PMP Baseline<br/>(6m | W03-W08)"]
    T1 --> A21["2.1 Analisis Kebutuhan<br/>(3m | W04-W06)"]
    A21 -->|SS+2m| A26["2.6 Desain Subscription<br/>(2m | W06-W07)"]
    A21 --> A25["2.5 UI/UX Figma<br/>(6m | W07-W12)"]
    A21 --> A22["2.2 SKPL<br/>(1m | W08)"]
    A26 --> A22
    A22 --> A24["2.4 Arsitektur<br/>(2m | W09-W10)"]
    A22 --> A61a["6.1a Test Plan<br/>(4m | W09-W12)"]
    A24 -->|SS+0| A51["5.1 Setup AWS<br/>(4m | W09-W12)"]
    A24 --> A23["2.3 DPPL<br/>(2m | W11-W12)"]
    A23 --> A31["3.1-3.7 Frontend<br/>(W13-W24)"]
    A25 --> A31
    A23 --> A41["4.1 DB & API<br/>(2m | W13-W14)"]
    A51 --> A41
    A41 --> A42["4.2-4.7 Backend/RAG/Midtrans<br/>(W15-W24)"]
    A61a --> A61b["6.1b Functional QA<br/>(14m | W13-W26)"]
    A41 --> A62["6.2 Integration QA<br/>(12m | W15-W26)"]
    A61b -->|SS+2m| A62
    A42 --> A63["6.3 Security & 6.6 Payment<br/>(W25-W27)"]
    A31 --> A63
    A62 --> A65["6.5 Perf. 25 User<br/>(1m | W27)"]
    A61b --> A67["6.7 UAT<br/>(1m | W28)"]
    A63 --> A67
    A65 --> A67
    A67 --> R1["R1 Fix & Release + 5.6 Deploy<br/>(1m | W29)"]
    R1 --> A71["7.1 Pilot & 7.2 Feedback<br/>(8m | W30-W37)"]
    R1 --> A74["7.4 Dok. Akhir<br/>(9m | W30-W38)"]
    A71 --> A73["7.3 Evaluasi<br/>(1m | W38)"]
    A73 --> A75["7.5 Handover<br/>(1m | W39)"]
    A74 --> A75
    A75 --> A76["7.6-7.7 Acceptance & Closure<br/>(1m | W40)"]
```

---

## 4. Analisis Critical Path Method (CPM): ES, EF, LS, LF, Total Slack & Free Slack

Perhitungan dilakukan dalam satuan **minggu kumulatif** (awal proyek = `0`, akhir proyek = `40`; sehingga `W01–W02` bernilai `ES = 0`, `EF = 2`, durasi `2 minggu`). Rumus standar kuliah:
- **Total Slack (`TS`)** = $LS - ES$ (atau $LF - EF$): kelonggaran maksimum aktivitas boleh tertunda tanpa memundurkan akhir proyek (`W40`).
- **Free Slack (`FS`)** = $\min(ES_{\text{penerus}} - \text{lag} - EF)$ (untuk relasi `FS`) atau $\min(ES_{\text{penerus}} - \text{lag} - ES)$ (untuk relasi `SS`): kelonggaran aktivitas tanpa menunda *Early Start* aktivitas berikutnya.

| ID | Aktivitas | Dur (m) | Jadwal PMP | ES | EF | LS | LF | TS | FS | Status Jalur |
|---|---|---|---|---|---|---|---|---|---|---|
| `1.1` | Project Charter & kickoff | 2 | `W01–W02` | 0 | 2 | 0 | 2 | **0** | 0 | **Kritis** |
| `T1` | Pelatihan AI wajib (ChatGPT Pro) | 1 | `W03` | 2 | 3 | 2 | 3 | **0** | 0 | **Kritis** |
| `1.2` | Penyusunan PMP & baseline | 6 | `W03–W08` | 2 | 8 | 34 | 40 | 32* | 32* | *Gate W08* |
| `2.1` | Wawancara & analisis kebutuhan | 3 | `W04–W06` | 3 | 6 | 3 | 6 | **0** | 0 | **Kritis** |
| `2.6` | Perancangan subscription & payment | 2 | `W06–W07` | 5 | 7 | 5 | 7 | **0** | 0 | **Kritis** |
| `2.2` | Penyusunan & validasi SKPL | 1 | `W08` | 7 | 8 | 7 | 8 | **0** | 0 | **Kritis** |
| `2.4` | Perancangan arsitektur sistem | 2 | `W09–W10` | 8 | 10 | 8 | 10 | **0** | 0 | **Kritis** |
| `5.1` | Penyiapan & konfigurasi AWS | 4 | `W09–W12` | 8 | 12 | 8 | 12 | **0** | 0 | **Kritis** |
| `2.3` | Penyusunan DPPL | 2 | `W11–W12` | 10 | 12 | 10 | 12 | **0** | 0 | **Kritis** |
| `2.5` | Perancangan UI/UX & prototipe Figma | 6 | `W07–W12` | 6 | 12 | 7 | 13 | **1** | 0 | *Near-Critical* |
| `6.1a` | Penyusunan Test Plan & Test Case | 4 | `W09–W12` | 8 | 12 | 8 | 12 | **0** | 0 | **Kritis** |
| `3.1` | UI Auth & manajemen akun | 4 | `W13–W16` | 12 | 16 | 13 | 17 | **1** | 0 | *Near-Critical* |
| `3.2` | UI Matriks Eisenhower | 3 | `W15–W17` | 14 | 17 | 15 | 18 | **1** | 0 | *Near-Critical* |
| `3.3` | UI Ruang Paham | 4 | `W18–W21` | 17 | 21 | 18 | 22 | **1** | 0 | *Near-Critical* |
| `3.4` | UI Profil & statistik | 3 | `W20–W22` | 19 | 22 | 36 | 39 | 17 | 0 | Non-Kritis |
| `3.5` | UI Preferensi aksesibilitas | 2 | `W22–W23` | 21 | 23 | 38 | 40 | 17 | 17 | Non-Kritis |
| `3.6` | UI Umpan balik pengguna | 1 | `W23` | 22 | 23 | 39 | 40 | 17 | 17 | Non-Kritis |
| `3.7` | UI Subscription & pembayaran | 4 | `W21–W24` | 20 | 24 | 21 | 25 | **1** | 0 | *Near-Critical* |
| `4.1` | Implementasi database & REST API | 2 | `W13–W14` | 12 | 14 | 12 | 14 | **0** | 0 | **Kritis** |
| `4.2` | Implementasi auth & otorisasi | 2 | `W15–W16` | 14 | 16 | 15 | 17 | **1** | 0 | *Near-Critical* |
| `4.3` | Logika bisnis, tugas, profil, feedback | 3 | `W16–W18` | 15 | 18 | 37 | 40 | 22 | 22 | Non-Kritis |
| `4.4` | Pemrosesan & penyimpanan PDF | 3 | `W17–W19` | 16 | 19 | 17 | 20 | **1** | 0 | *Near-Critical* |
| `4.5` | Implementasi RAG, Bedrock & sitasi | 3 | `W20–W22` | 19 | 22 | 20 | 23 | **1** | 0 | *Near-Critical* |
| `4.6` | Implementasi subscription & kuota | 2 | `W22–W23` | 21 | 23 | 22 | 24 | **1** | 0 | *Near-Critical* |
| `4.7` | Integrasi Midtrans & verifikasi transaksi | 2 | `W23–W24` | 22 | 24 | 23 | 25 | **1** | 0 | *Near-Critical* |
| `5.2` | Konfigurasi CI/CD GitHub Actions | 2 | `W13–W14` | 12 | 14 | 17 | 19 | 5 | 0 | Non-Kritis |
| `5.3` | Keamanan infrastruktur AWS | 4 | `W13–W16` | 12 | 16 | 19 | 23 | 7 | 2 | Non-Kritis |
| `5.4` | Monitoring & logging CloudWatch | 4 | `W15–W18` | 14 | 18 | 19 | 23 | 5 | 0 | Non-Kritis |
| `5.5` | Backup & recovery *(resource-leveled)* | 4 | `W24–W27`** | 18 | 22 | 23 | 27 | 5** | 5** | *Leveled ke W24–W27* |
| `6.1b` | Functional testing & regresi | 14 | `W13–W26` | 12 | 26 | 12 | 26 | **0** | 0 | **Kritis** |
| `6.2` | Integration testing | 12 | `W15–W26` | 14 | 26 | 14 | 26 | **0** | 0 | **Kritis** |
| `6.3` | Security testing | 1 | `W25` | 24 | 25 | 26 | 27 | 2 | 2 | Non-Kritis |
| `6.4` | Pengujian mutu AI & sitasi *(leveled)* | 1 | `W26`** | 22 | 23 | 26 | 27 | 4** | 4** | *Leveled ke W26* |
| `6.5` | Performance testing (25 user) | 1 | `W27` | 26 | 27 | 26 | 27 | **0** | 0 | **Kritis** |
| `6.6` | Pengujian subscription & Midtrans *(leveled)* | 2 | `W26–W27`** | 24 | 26 | 25 | 27 | 1** | 1** | *Leveled ke W26–W27* |
| `6.7` | User Acceptance Testing (UAT) | 1 | `W28` | 27 | 28 | 27 | 28 | **0** | 0 | **Kritis** |
| `R1` | Perbaikan akhir, retest, rilis | 1 | `W29` | 28 | 29 | 28 | 29 | **0** | 0 | **Kritis** |
| `5.6` | Deployment aplikasi ke pilot AWS | 1 | `W29` | 28 | 29 | 28 | 29 | **0** | 0 | **Kritis** |
| `7.1` | Pelaksanaan pilot komersial terbatas | 8 | `W30–W37` | 29 | 37 | 29 | 37 | **0** | 0 | **Kritis** |
| `7.2` | Pengumpulan & analisis feedback | 8 | `W30–W37` | 29 | 37 | 29 | 37 | **0** | 0 | **Kritis** |
| `7.4` | Penyusunan dokumentasi akhir | 9 | `W30–W38` | 29 | 38 | 29 | 38 | **0** | 0 | **Kritis** |
| `7.3` | Evaluasi produk & model bisnis | 1 | `W38` | 37 | 38 | 37 | 38 | **0** | 0 | **Kritis** |
| `7.5` | Serah terima operasional & KT | 1 | `W39` | 38 | 39 | 38 | 39 | **0** | 0 | **Kritis** |
| `7.6` | Sponsor Acceptance | 1 | `W40` | 39 | 40 | 39 | 40 | **0** | 0 | **Kritis** |
| `7.7` | Evaluasi akhir & penutupan proyek | 1 | `W40` | 39 | 40 | 39 | 40 | **0** | 0 | **Kritis** |

> **Catatan Analisis CPM:**
> 1. `*` Pada `1.2` (PMP baseline), secara teknis tabel pendahulu PMP tidak menuliskan `1.2` sebagai pendahulu `W09`, tetapi secara tata kelola `1.2` adalah gerbang milestone `Planning Completed` pada akhir `W08`.
> 2. `**` Aktivitas `5.5` (`ES=18`), `6.4` (`ES=22`), dan `6.6` (`ES=24`) secara teknis bisa dimulai lebih awal, tetapi **sengaja digeser (*Resource Leveling*)** dalam Gantt PMP menjadi `W24–W27`, `W26`, dan `W26–W27` agar QA Engineer & DevOps tidak mengalami *overallocation* di atas 40 jam/minggu. Setelah di-level, `5.5` dan `6.6` berakhir di `W27` tepat sebelum `6.7` (UAT `W28`) sehingga slack efektifnya menjadi **0 minggu**.
> 3. **Temuan Penting untuk PM:** Rantai jalur pengembangan Backend/RAG/Midtrans (`4.2 → 4.4 → 4.5 → 4.6 → 4.7`) dan Frontend (`2.5 → 3.1 → 3.2 → 3.3 → 3.7`) masing-masing hanya memiliki **Total Slack = 1 minggu** (*Near-Critical*). Artinya keterlambatan > 1 minggu pada modul RAG atau Midtrans akan langsung menggeser UAT (`W28`) dan Go-Live Pilot (`W30`).

---

## 5. Estimasi Durasi Berbasis Ketidakpastian (PERT)

Untuk aktivitas dengan ketidakpastian tinggi (analisis pengguna, arsitektur AI RAG, gateway pembayaran, dan UAT), teknik **PERT (Program Evaluation and Review Technique)** memodelkan tiga skenario: Optimis ($O$), Paling Mungkin ($M$), dan Pesimis ($P$):

$$T_E = \frac{O + 4M + P}{6}, \qquad \sigma = \frac{P - O}{6}, \qquad \sigma^2 = \left(\frac{P - O}{6}\right)^2$$

| ID | Aktivitas Berisiko Tinggi | $O$ (m) | $M$ (m) | $P$ (m) | $T_E$ (minggu) | $\sigma$ (minggu) | Varians ($\sigma^2$) | Durasi di PMP |
|---|---|---|---|---|---|---|---|---|
| `2.1` | Wawancara pengguna & analisis kebutuhan | 2 | 3 | 5 | **3,17** | 0,50 | 0,250 | 3 minggu |
| `2.3` | Penyusunan DPPL | 1 | 2 | 3 | **2,00** | 0,33 | 0,111 | 2 minggu |
| `3.3` | Pembuatan UI Ruang Paham | 3 | 4 | 6 | **4,17** | 0,50 | 0,250 | 4 minggu |
| `4.5` | Implementasi RAG, Amazon Bedrock & sitasi | 2 | 3 | 5 | **3,17** | 0,50 | 0,250 | 3 minggu |
| `4.7` | Integrasi Midtrans & verifikasi transaksi | 1 | 2 | 4 | **2,17** | 0,50 | 0,250 | 2 minggu |
| `6.4` | Pengujian kualitas jawaban AI & sitasi | 1 | 1 | 2 | **1,17** | 0,17 | 0,028 | 1 minggu |
| `6.7` | User Acceptance Testing (UAT) | 1 | 1 | 2 | **1,17** | 0,17 | 0,028 | 1 minggu |

*Insight:* Nilai $T_E$ pada `4.5` (`3,17` m) dan `4.7` (`2,17` m) menunjukkan kecenderungan distribusi menceng ke kanan (*right-skewed*), sehingga **1 minggu slack (`TS = 1`)** pada jalur Backend/RAG/Midtrans sangat rawan terpakai dan menjadi dasar dimasukkannya jadwal perbaikan khusus `R1` di `W29` sebelum pilot `W30`.

---

## 6. Teknik Percepatan Jadwal (Schedule Compression)

1. **Fast Tracking (Aktivitas Tumpang Tindih — diterapkan di PMP):**
   - `2.6` (Desain Subscription) mulai di `W06` (`SS+2` saat `2.1` belum selesai).
   - `5.1` (Setup AWS) berjalan paralel bersama `2.4` (Arsitektur) dan `2.3` (DPPL) di `W09–W12`.
   - `3.1–3.7` (Frontend) berjalan paralel dengan `4.1–4.7` (Backend/RAG/Midtrans) di `W13–W24`, dengan `SS+lag` antar-fitur (`3.2` setelah 2m `3.1`; `4.6` setelah 2m `4.5`; `4.7` setelah 1m `4.6`).
   - `6.1b` & `6.2` (Functional & Integration QA) dijalankan inkremental sepanjang sprint `W13–W26`, bukan menunggu seluruh coding selesai di `W24`.
2. **Crashing (Menambah Sumber Daya / Biaya):**
   - Tidak menambah personel eksternal di baseline awal demi menjaga pagu gaji `Rp739.312.500`, tetapi diakselerasi secara produktivitas melalui fasilitas **ChatGPT Pro gratis** (`W01–W40`) dan penggunaan **Cadangan Risiko 10%** (`Rp96.731.250`) apabila terjadi keterlambatan kritis atas persetujuan sponsor.

---

## Navigasi Modul
- Sebelumnya: [03. Scope Management & WBS](03-scope-dan-wbs.md)
- Selanjutnya: [05. Cost Management & Earned Value Management (EVM)](05-cost-dan-evm.md)
