# 02. Project Integration Management & Analisis Kelayakan Finansial

> **Keterkaitan Materi Kuliah:** Pertemuan 3 (*Project Integration Management — Project Charter, Project Selection [NPV, ROI, Payback Period], Project Management Plan, Executing, Monitoring & Controlling, Integrated Change Control, dan Closing*).

---

## 1. Hakikat Project Integration Management

**Project Integration Management $\neq$ Software Integration.**
- *Software Integration* menghubungkan komponen teknis (Next.js ↔ FastAPI ↔ PostgreSQL `pgvector` ↔ Amazon Bedrock ↔ Midtrans).
- *Project Integration Management* adalah peran pemersatu (*"lem"*) yang menyelaraskan **semua area pengetahuan** (Scope, Time, Cost, Quality, HR, Communication, Stakeholder, Risk, Procurement) sepanjang seluruh fase `W01–W40` agar perubahan di satu area tidak merusak keseimbangan proyek.

Keenam proses Integration Management pada proyek PahaMIn:
1. **Develop Project Charter** (`W01–W02`, ID `1.1`)
2. **Develop Project Management Plan** (`W03–W08`, ID `1.2`)
3. **Direct & Manage Project Work** (`W13–W37`, fase Construction, QA, dan Pilot)
4. **Monitor & Control Project Work** (`W01–W40`, ID `1.3–1.5`)
5. **Perform Integrated Change Control** (sepanjang proyek setiap ada usulan perubahan baseline)
6. **Close Project or Phase** (`W38–W40`, ID `7.3–7.7`)

---

## 2. Project Charter (`1.1`)

**Project Charter** adalah dokumen resmi yang mengesahkan dimulainya proyek dan memberikan otorisasi kepada Project Manager (*Calvin Immanuel Lado*) untuk menggunakan sumber daya organisasi INTERCORP.

> Dokumen resmi dapat diunduh pada [`PC/Project_Charter_PahaMIn_Baru.docx`](PC/Project_Charter_PahaMIn_Baru.docx).

| Elemen Project Charter | Ringkasan Ketetapan PahaMIn |
|---|---|
| **Nama Proyek** | PahaMIn Web App (INTERCORP) |
| **Sponsor** | **Executive Sponsor:** Direktur Utama INTERCORP · **Department Sponsor:** Kepala Divisi Produk & Operasional INTERCORP |
| **Tujuan Bisnis** | Menghadirkan SaaS freemium (*Free* & *Plus* Rp39.000/bulan via Midtrans) dengan Matriks Eisenhower dan Ruang Paham berbasis RAG + sitasi halaman; menargetkan pilot 500 akun terdaftar, 250 MAU (225 Free & 25 Plus), dan hingga 25 pengguna bersamaan. |
| **Anggaran & Sumber Daya** | **Rp1.064.043.750** untuk **40 minggu** (10 periode anggaran); tim **6 peran** (`6.455` jam-orang); perangkat kerja dari inventaris INTERCORP (`Rp0`); langganan **ChatGPT Pro gratis** untuk seluruh tim (`Rp0`). |
| **Keterbatasan (*Constraints*)** | Maksimal 40 jam/minggu per personel; perubahan pagu biaya, jadwal, atau scope utama wajib persetujuan Executive Sponsor. |
| **Ketergantungan Eksternal** | Ketersediaan AWS region Jakarta (EC2, RDS `pgvector`, S3, Bedrock), payment gateway Midtrans, kepatuhan PSE Komdigi, dan akses peserta pilot melalui Department Sponsor. |

---

## 3. Project Selection & Simulasi Kelayakan Finansial (NPV, ROI, Payback Period)

Dalam perkuliahan *Integration Management*, sebelum proyek disetujui penuh, organisasi menilai kelayakan investasinya menggunakan tiga metrik finansial utama: **NPV**, **ROI**, dan **Payback Period (PBP)**.

### Parameter Dasar dari PMP 40 Minggu
Berdasarkan Bab 4 dokumen [`PMP_PahaMIn_INTERCORP_v2.docx`](PMP/PMP_PahaMIn_INTERCORP_v2.docx):
- **Investasi Awal Proyek ($C_0$):** `Rp1.064.043.750` (Total anggaran 40 minggu hingga pilot & serah terima).
- **Harga Paket Plus:** `Rp39.000 / bulan` (`Rp468.000 / tahun` per pelanggan Plus).
- **Biaya Operasional Tetap Pascapiot:** `Rp35.000.000 / bulan` (`Rp420.000.000 / tahun`).
- **Titik Impas Operasional (Break-Even Point):** `1.750 pelanggan Plus` dengan asumsi konversi `10%` (berarti margin kontribusi bersih per pelanggan Plus setelah menanggung biaya variabel cloud/Bedrock/Midtrans serta kuota penyangga 9 pengguna Free adalah `Rp35.000.000 / 1.750 = Rp20.000 / bulan`, atau biaya variabel setara `Rp19.000 / bulan` per pelanggan Plus).

> **Catatan Metodologi:** Tabel berikut merupakan **simulasi proyeksi kelayakan finansial 3 tahun pascapiot** dengan asumsi *discount rate* korporat $r = 10\%$ per tahun dan skenario pertumbuhan basis pelanggan Plus nasional (Tahun 1 rata-rata `2.500` Plus, Tahun 2 `4.000` Plus, Tahun 3 `6.000` Plus) untuk mengilustrasikan metode evaluasi investasi mata kuliah Manajemen Proyek TIK.

### Tabel Arus Kas & Diskonto (Proyeksi 3 Tahun Pascapiot, $r = 10\%$)

| Tahun ($t$) | Rata-Rata Pelanggan Plus | Pendapatan Tahunan / Benefit ($B_t$) | Biaya Operasional Tahunan ($C_t$) | Net Cash Flow ($CF_t = B_t - C_t$) | Discounted Benefit $\frac{B_t}{(1+0{,}10)^t}$ | Discounted Cost $\frac{C_t}{(1+0{,}10)^t}$ | Net Cash Flow Kumulatif (Undiscounted) |
|---|---|---|---|---|---|---|---|
| **0 (Proyek)** | — | Rp0 | Rp1.064.043.750 | `-Rp1.064.043.750` | Rp0 | Rp1.064.043.750 | `-Rp1.064.043.750` |
| **1** | 2.500 | Rp1.170.000.000 | Rp990.000.000 | `+Rp180.000.000` | Rp1.063.636.364 | Rp900.000.000 | `-Rp884.043.750` |
| **2** | 4.000 | Rp1.872.000.000 | Rp1.332.000.000 | `+Rp540.000.000` | Rp1.547.107.438 | Rp1.100.826.446 | `-Rp344.043.750` |
| **3** | 6.000 | Rp2.808.000.000 | Rp1.788.000.000 | `+Rp1.020.000.000` | Rp2.109.691.961 | Rp1.343.350.864 | `+Rp675.956.250` |
| **TOTAL** | — | **Rp5.850.000.000** | **Rp5.174.043.750** | **+Rp675.956.250** | **Rp4.720.435.763** | **Rp4.408.221.060** | — |

### Perhitungan Metrik Kelayakan

1. **Net Present Value (NPV):**
   $$\text{NPV} = \sum_{t=1}^{3} \frac{B_t}{(1+r)^t} - \left(C_0 + \sum_{t=1}^{3} \frac{C_t}{(1+r)^t}\right)$$
   $$\text{NPV} = \text{Rp4.720.435.763} - \text{Rp4.408.221.060} = \mathbf{+\text{Rp312.214.703}}$$
   *Interpretasi:* Karena **NPV > 0**, proyek PahaMIn **layak secara finansial** dan memberikan nilai tambah bersih sebesar ~Rp312,21 juta pada nilai uang saat ini.

2. **Return on Investment (ROI):**
   $$\text{ROI} = \frac{\text{Total Benefit}_{\text{disc}} - \text{Total Cost}_{\text{disc}}}{\text{Total Cost}_{\text{disc}}} \times 100\%$$
   $$\text{ROI} = \frac{\text{Rp4.720.435.763} - \text{Rp4.408.221.060}}{\text{Rp4.408.221.060}} \times 100\% = \mathbf{7{,}08\%}$$
   *Interpretasi:* Proyek menghasilkan imbal hasil bersih terdiskonto positif sebesar **7,08%** melampaui batas biaya modal (*hurdle rate*) 10%.

3. **Payback Period (PBP — tanpa diskonto):**
   Hingga akhir Tahun ke-2 ($n = 2$), arus kas bersih kumulatif yang masuk sebesar $b = \text{Rp180.000.000} + \text{Rp540.000.000} = \text{Rp720.000.000}$, sedangkan hingga akhir Tahun ke-3 sebesar $c = \text{Rp720.000.000} + \text{Rp1.020.000.000} = \text{Rp1.740.000.000}$ (dengan $a = C_0 = \text{Rp1.064.043.750}$):
   $$\text{PBP} = n + \frac{a - b}{c - b} \times 1\text{ tahun} = 2 + \frac{1.064.043.750 - 720.000.000}{1.740.000.000 - 720.000.000} = 2 + \frac{344.043.750}{1.020.000.000} = \mathbf{2{,}34\text{ tahun}}$$
   *Interpretasi:* Investasi proyek balik modal setelah produk beroperasi secara komersial selama **~2 tahun 4 bulan** (setelah masa pilot).

---

## 4. Project Management Plan (PMP) sebagai Dokumen Pemersatu (`1.2`)

Seluruh rencana area pengetahuan disatukan dalam [`PMP/PMP_PahaMIn_INTERCORP_v2.docx`](PMP/PMP_PahaMIn_INTERCORP_v2.docx) (11 bab, 4 gambar, 23 tabel) yang diselaraskan dengan Project Charter serta seluruh dokumen spesifikasi (`PRD`, `SKPL`, `DPPL`, `Class Diagram`, `Design Brief`).

---

## 5. Monitoring & Control + Integrated Change Control

Dalam *Monitor & Control Project Work* (`1.3–1.5`), PM mengevaluasi status proyek mingguan menggunakan indikator **On Track** (sesuai baseline), **At Risk** (deviasi ringan yang masih bisa ditangani dalam cadangan/leveling), dan **Off Track** (mengancam milestone atau pagu biaya).

### Prosedur Integrated Change Control (5 Langkah)
Karena satu perubahan kecil berdampak pada banyak aspek (*Ripple Effect*), setiap permintaan perubahan terhadap *Scope*, *Schedule*, *Cost*, atau *Arsitektur* mengikuti alur berikut:

```mermaid
flowchart LR
    A["1. Submit Change Request<br/>(Dicatat di Jira & Confluence<br/>Change Request Log)"] --> B["2. Analysis & Impact Assessment<br/>(Dampak ke Scope, CPM/Jadwal,<br/>Biaya/Bedrock, Risiko, Kualitas)"]
    B --> C{"3. Evaluate & Decide<br/>(PM / Dept. Sponsor /<br/>Executive Sponsor + Finance)"}
    C -->|Approve| D["4. Implement Change<br/>(Update PMP, SKPL/DPPL,<br/>Backlog Sprint)"]
    C -->|Ask for Revision / Need More Analysis| B
    C -->|Reject| E["Arsip Keputusan<br/>(Jaga Scope Baseline)"]
    D --> F["5. Monitor & Communicate<br/>(Teams, Jira, Outlook,<br/>Status Report)"]
```

**Kewenangan Keputusan Perubahan (Sesuai PMP Bab 5, 7, 8):**
- **Penyesuaian Teknis/Jadwal Internal tanpa mengubah baseline:** Diputuskan oleh **Project Manager** bersama pemilik pekerjaan.
- **Perubahan Prioritas Bisnis / Scope Minor & Uji Pilot:** Diteruskan ke **Department Sponsor**.
- **Perubahan Besar Baseline (Scope, Jadwal Milestone, Anggaran / Penggunaan Cadangan Risiko):** Wajib persetujuan **Executive Sponsor** dengan validasi dampak biaya oleh **Fungsi Keuangan (Finance)**.

**Contoh Nyata Change Request pada PahaMIn:**
Pergeseran strategi AI dari prototipe lokal (*Ollama + model kecil di CPU*) ke arsitektur **Amazon Bedrock + PostgreSQL `pgvector` (RAG)** serta penambahan modul *freemium* **Free/Plus + Midtrans** memperpanjang horison proyek hingga **40 minggu** (`Rp1.064.043.750`), yang seluruhnya diselaraskan dalam revisi Project Charter dan PMP v2 agar tidak terjadi *unmanaged change*.

---

## 6. Penutupan Proyek (`7.3–7.7`)

**Finishing the Work $\neq$ Closing the Project.** Selesainya coding pada `W24` dan selesainya pilot pada `W37` belum menutup proyek. Penutupan resmi (`W38–W40`) mencakup evaluasi produk & bisnis, kelengkapan dokumentasi akhir, serah terima operasional (`W39`), persetujuan formal *Sponsor Acceptance* (`W40`), dokumentasi *Lessons Learned*, dan pembubaran tim proyek.

---

## Navigasi Modul
- Sebelumnya: [01. Konteks Organisasi & Siklus Proyek](01-konteks-organisasi-dan-siklus-proyek.md)
- Selanjutnya: [03. Project Scope Management & WBS](03-scope-dan-wbs.md)
