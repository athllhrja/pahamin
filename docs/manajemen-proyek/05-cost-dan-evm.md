# 05. Project Cost Management & Earned Value Management (EVM)

> **Keterkaitan Materi Kuliah:** Pertemuan 7 (*Project Cost Management — Life Cycle Costing, Sunk Cost, Analogous/Parametric/Bottom-Up Estimating, Cost Baseline vs Reserves, dan Earned Value Management [PV, EV, AC, BAC, CV, SV, CPI, SPI, EAC, ETC]*).

---

## 1. Prinsip & Metode Estimasi Biaya Proyek PahaMIn

1. **Life Cycle Costing:** Proyek tidak hanya menghitung biaya pembuatan aplikasi selama konstruksi (`W13–W24`), tetapi mencakup biaya inisiasi, perancangan, lingkungan cloud 40 minggu (`Rp142.000.000`), pengujian, rekrutmen pilot (`Rp15.000.000`), legal/PSE (`Rp10.000.000`), hingga serah terima `W39`, serta memproyeksikan biaya operasional pascaserah terima sebesar `Rp35.000.000/bulan`.
2. **Metode Estimasi:** PahaMIn menggunakan **Bottom-Up Estimating** dengan tingkat akurasi **Definitive Estimate** — menghitung langsung dari kamus WBS (`1.0–7.0`), jam kerja mingguan 6 peran (`6.455` jam-orang), serta rincian layanan AWS Jakarta pada **10 periode anggaran** (masing-masing 4 minggu = `160 jam` kerja FTE).
3. **Efisiensi Tanpa Biaya Tambahan Proyek (`Rp0`):** Perangkat kerja menggunakan inventaris INTERCORP (`Rp0`) dan langganan **ChatGPT Pro** bagi 6 personel ditanggung perusahaan (`Rp0`), sehingga anggaran proyek terfokus pada tenaga kerja, infrastruktur AWS, pelatihan AI `W03`, dan pelaksanaan pilot.

---

## 2. Rincian Estimasi Cloud AWS Jakarta & Total Anggaran 40 Minggu

### A. Estimasi Biaya Layanan Cloud AWS per Bulan pada Tahap Pilot (Tabel 4 PMP)

*Asumsi kapasitas pilot:* `500` akun terdaftar, `250 MAU` (`225 Free` + `25 Plus`), puncak `25` pengguna bersamaan, maksimum `950` unggahan PDF & `8.375` pertanyaan AI/bulan.

| Komponen Layanan AWS (Region Jakarta) | Asumsi Kapasitas / Dasar Estimasi | Estimasi / Bulan |
|---|---|---|
| **Amazon EC2** | Dua instance `t3.medium` untuk aplikasi & worker | Rp5.000.000 |
| **Amazon RDS for PostgreSQL** | `db.t4g.medium`, SSD 50 GB, `pgvector`; Multi-AZ saat pilot | Rp5.500.000 |
| **AWS Networking** | VPC, Application Load Balancer, NAT Gateway, Route 53, transfer | Rp3.500.000 |
| **Amazon S3** | Penyimpanan PDF & artefak, kapasitas awal 100 GB | Rp750.000 |
| **AWS Backup** | Snapshot, retensi backup, & uji pemulihan | Rp1.000.000 |
| **Amazon CloudWatch** | Monitoring, log, dashboard, & alarm | Rp1.250.000 |
| **AWS Security Services** | WAF, KMS, Secrets Manager, Cognito, & keamanan pendukung | Rp1.500.000 |
| **Amazon Bedrock – AI Inference** | Pemrosesan ringkasan & tanya jawab sesuai kuota/token | Rp3.000.000 |
| **Embedding & Vector Retrieval** | Embedding & retrieval RAG melalui `pgvector` | Rp2.500.000 |
| **Buffer Cloud** | Antisipasi variasi pemakaian, log, & transfer | Rp1.000.000 |
| **TOTAL ESTIMASI BULANAN PILOT** | Validasi melalui *AWS Pricing Calculator* | **Rp25.000.000** |

*Alokasi cloud per fase (40 minggu):* `W01–W08` Rp3 juta/4m (`Rp6 jt`); `W09–W12` Rp7 juta/4m (`Rp7 jt`); `W13–W24` Rp12 juta/4m (`Rp36 jt`); `W25–W28` Rp18 juta/4m (`Rp18 jt`); `W29–W40` Rp25 juta/4m (`Rp75 jt`) → **Total = Rp142.000.000**.

### B. Rincian Total Anggaran Proyek 40 Minggu (Tabel 5 PMP)

| Komponen Anggaran | Dasar Perhitungan | Jumlah (IDR) |
|---|---|---|
| Gaji Project Manager | `Rp25 jt × 1.600 / 160 jam` | Rp250.000.000 |
| Gaji System Analyst | `Rp16 jt × 785 / 160 jam` | Rp78.500.000 |
| Gaji Backend & AI/API Engineer | `Rp18 jt × 1.085 / 160 jam` | Rp122.062.500 |
| Gaji Frontend Engineer / UI Designer | `Rp16 jt × 1.005 / 160 jam` | Rp100.500.000 |
| Gaji Quality Assurance Engineer | `Rp12 jt × 920 / 160 jam` | Rp69.000.000 |
| Gaji DevOps Engineer | `Rp18 jt × 1.060 / 160 jam` | Rp119.250.000 |
| **Subtotal Tenaga Kerja** | **6.455 jam-orang terencana** | **Rp739.312.500** |
| Pelatihan penggunaan AI (`W03`) | `6 peserta × Rp1 jt` (satu-satunya pelatihan wajib tim) | Rp6.000.000 |
| Dana pengembangan kompetensi individu | `6 orang × maks. Rp2 jt` (dengan persetujuan & bukti) | Rp12.000.000 |
| AWS & layanan cloud (`40 minggu`) | `W01–08 (6jt) + W09–12 (7jt) + W13–24 (36jt) + W25–28 (18jt) + W29–40 (75jt)` | Rp142.000.000 |
| Software & lisensi | Figma `2jt`, Repo/CI `2jt`, Security/Testing tools `2jt`, Domain/SSL `1jt` | Rp7.000.000 |
| Langganan ChatGPT Pro (6 akun) | Fasilitas gratis INTERCORP untuk 6 anggota tim | **Rp0** |
| Perangkat kerja tim | Menggunakan inventaris INTERCORP | **Rp0** |
| Internet & konektivitas | `6 personel × Rp250 rb × 10 periode` | Rp15.000.000 |
| Transportasi proyek | `10 kegiatan × Rp500 rb` | Rp5.000.000 |
| Konsumsi tatap muka | `20 kegiatan × Rp350 rb` (termasuk sesi team bonding) | Rp7.000.000 |
| Administrasi & dokumentasi | `Rp300 rb × 10 periode` | Rp3.000.000 |
| Rekrutmen peserta pilot | Sosialisasi terbatas, survei, rekrutmen | Rp15.000.000 |
| Legal & Compliance | Review privasi, kontrak, & ketentuan layanan | Rp10.000.000 |
| Payment gateway (Midtrans) | Pagu biaya transaksi & rekonsiliasi pilot | Rp1.000.000 |
| Apresiasi bulanan tim | `Rp500 rb/tim × 10 periode` (program team bonding) | Rp5.000.000 |
| **SUBTOTAL (Biaya Kerja Langsung)** | **Performance Measurement Baseline (PMB)** | **Rp967.312.500** |
| **Contingency Reserve (10%)** | Cadangan risiko teridentifikasi (persetujuan sponsor) | **Rp96.731.250** |
| **TOTAL ANGGARAN PROYEK** | **Cost Baseline (Subtotal + Contingency Reserve)** | **Rp1.064.043.750** |

*Catatan Struktur Anggaran (Week 7):* Dalam terminologi *PMBOK®*, **Cost Baseline = Estimasi Biaya Aktivitas + Contingency Reserve** (`Rp1.064.043.750`), sedangkan **Management Reserve** (untuk risiko tidak terduga di luar register) dikelola di luar proyek melalui Executive Sponsor apabila terjadi perubahan besar.

### Pendapatan Pilot vs Titik Impas Operasional (Break-Even Point)
- Pendapatan pilot selama `W30–W37` (`25 pelanggan Plus × Rp39.000/bln`) diperkirakan **Rp975.000/bulan**, sehingga belum menutup biaya operasional dasar `Rp35.000.000/bulan` (dan tidak memotong anggaran proyek).
- Dengan asumsi konversi **10%** (1 pelanggan Plus menopang 9 pengguna Free) dan struktur biaya variabel cloud/AI yang ditetapkan, titik impas operasional tercapai pada **1.750 pelanggan Plus** (≈ 17.500 MAU total).

---

## 3. Earned Value Management (EVM) Baseline (10 Periode Anggaran)

Untuk memantau kinerja biaya dan jadwal secara terintegrasi, Subtotal Biaya Kerja Langsung (**BAC operasional / PMB = `Rp967.312.500`**) didistribusikan ke 10 periode anggaran (`P01–P10`, masing-masing 4 minggu) menjadi **Planned Value (`PV`)** berikut:

| Periode | Minggu | Jam Tim | Gaji Tim (IDR) | Cloud AWS (IDR) | Non-Gaji & Operasional Fase* (IDR) | PV Periode (IDR) | PV Kumulatif (IDR) | % BAC |
|---|---|---|---|---|---|---|---|---|
| **P01** | `W01–W04` | 365 | 45.750.000 | 3.000.000 | 9.500.000 | **58.250.000** | 58.250.000 | 6,0% |
| **P02** | `W05–W08` | 545 | 64.125.000 | 3.000.000 | 12.500.000 | **79.625.000** | 137.875.000 | 14,3% |
| **P03** | `W09–W12` | 690 | 79.062.500 | 7.000.000 | 7.500.000 | **93.562.500** | 231.437.500 | 23,9% |
| **P04** | `W13–W16` | 820 | 91.750.000 | 12.000.000 | 5.500.000 | **109.250.000** | 340.687.500 | 35,2% |
| **P05** | `W17–W20` | 820 | 91.750.000 | 12.000.000 | 5.500.000 | **109.250.000** | 449.937.500 | 46,5% |
| **P06** | `W21–W24` | 780 | 87.500.000 | 12.000.000 | 7.500.000 | **107.000.000** | 556.937.500 | 57,6% |
| **P07** | `W25–W28` | 730 | 81.000.000 | 18.000.000 | 19.000.000 | **118.000.000** | 674.937.500 | 69,8% |
| **P08** | `W29–W32` | 630 | 72.250.000 | 25.000.000 | 11.500.000 | **108.750.000** | 783.687.500 | 81,0% |
| **P09** | `W33–W36` | 580 | 67.500.000 | 25.000.000 | 4.000.000 | **96.500.000** | 880.187.500 | 91,0% |
| **P10** | `W37–W40` | 495 | 58.625.000 | 25.000.000 | 3.500.000 | **87.125.000** | **967.312.500** | **100,0%** |

> `*` *Pos berulang (Internet Rp1,5 jt, Transport Rp500 rb, Konsumsi Rp700 rb, Admin Rp300 rb, Apresiasi Rp500 rb = Rp3,5 jt/periode) ditambah pos fase: Pelatihan AI `P01` (Rp6 jt), Dana Kompetensi `P02–P07` (@Rp2 jt), Lisensi Software (`P02` 2jt, `P03` 2jt, `P06` 2jt, `P07` 1jt), Legal (`P02` 5jt, `P07` 5jt), Rekrutmen (`P07` 7,5jt, `P08` 7,5jt), & Midtrans (`P08` 500rb, `P09` 500rb).*

---

## 4. Simulasi Pengendalian Biaya dengan EVM (Evaluasi Akhir Fase Construction — `W24` / `P06`)

> **Catatan:** Angka aktual di bawah merupakan **simulasi kasus pengendalian proyek** sesuai metode perkuliahan *Week 7* untuk menunjukkan cara PM mendiagnosis deviasi sebelum fase Testing (`W25–W29`).

Misalkan pada penutupan Sprint 6 (`W24`, akhir Periode `P06`):
- **Budget at Completion ($BAC$):** `Rp967.312.500` (baseline kerja langsung; tersedia cadangan risiko `Rp96.731.250` di luar PMB).
- **Planned Value ($PV$):** `Rp556.937.500` (akumulasi rencana `P01–P06`).
- **Earned Value ($EV$):** Progres pekerjaan terverifikasi mencapai `94%` dari target `W24` (sebagian penyesuaian akhir integrasi webhook Midtrans & UI aksesibilitas masih terbawa ke minggu ke-25) → $EV = 0{,}94 \times 556.937.500 = \mathbf{\text{Rp523.521.250}}$.
- **Actual Cost ($AC$):** Biaya aktual tercatat lebih tinggi `Rp15.000.000` dari rencana akibat iterasi ekstra uji token Amazon Bedrock dan lembur penyelarasan API → $AC = 556.937.500 + 15.000.000 = \mathbf{\text{Rp571.937.500}}$.

### Hasil Perhitungan Indikator EVM

| Metrik | Rumus | Hasil Perhitungan | Interpretasi |
|---|---|---|---|
| **Cost Variance (`CV`)** | $EV - AC$ | `-Rp48.416.250` | **Over Budget** (`CV < 0`) sebesar Rp48,42 juta |
| **Schedule Variance (`SV`)** | $EV - PV$ | `-Rp33.416.250` | **Behind Schedule** (`SV < 0`) sebesar ~6% dari rencana `P06` |
| **Cost Performance Index (`CPI`)** | $EV / AC$ | **`0,915`** | Efisiensi biaya 91,5% (setiap Rp1 keluar baru menghasilkan nilai kerja Rp0,915) |
| **Schedule Performance Index (`SPI`)** | $EV / PV$ | **`0,940`** | Kecepatan penyelesaian 94,0% dari jadwal rencana |
| **Estimate at Completion (`EAC`)** | $BAC / CPI$ | **`Rp1.056.771.417`** | Jika tren berlanjut, biaya kerja langsung diproyeksikan membengkak ~Rp89,46 juta di atas `BAC` (masih sedikit di bawah total anggaran + cadangan `Rp1.064.043.750`) |
| **Estimate to Complete (`ETC`)** | $EAC - AC$ | **`Rp484.833.917`** | Dana yang diperkirakan masih dibutuhkan dari `W25` hingga `W40` |

### Tindakan Pengendalian PM (`1.3` & `1.5`)
1. **Optimalisasi Biaya Token Cloud:** DevOps & Backend memperketat batas konteks chunk pada staging dan mengaktifkan *budget alert* CloudWatch mingguan agar biaya token tidak membengkak di fase `W25–W29`.
2. **Lindungi Jalur Kritis UAT (`W28`):** Memanfaatkan alokasi QA/Backend pada `W25–W27` untuk menutup sisa fitur Midtrans sebelum UAT (`W28`) tanpa menambah jam kerja melampaui 40 jam/minggu.
3. **Kontrol Cadangan Risiko:** Melaporkan kondisi `CPI = 0,915` ke Department Sponsor & Finance dalam laporan akhir sprint; **Contingency Reserve** (`Rp96.731.250`) hanya boleh dicairkan dengan persetujuan sponsor sesuai prosedur pengendalian biaya PMP.

---

## Navigasi Modul
- Sebelumnya: [04. Time Management, CPM, PERT & Gantt](04-time-cpm-pert-dan-gantt.md)
- Selanjutnya: [06. Stakeholder & Communications Management](06-stakeholder-dan-komunikasi.md)
