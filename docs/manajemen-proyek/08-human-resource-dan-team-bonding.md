# 08. Project Human Resource Management & Strategi Team Bonding

> **Keterkaitan Materi Kuliah:** Pertemuan 11 (*Project Human Resource Management — 4 Proses HRM, OBS, RAM/RACI, Staffing Plan, Resource Histogram & Leveling, Motivasi & 9 Cara Memengaruhi Tim, Tuckman Model, Team Bonding, dan Mitigasi Risiko Personel*).
>
> **Dokumen Resmi Terkait:** [`PMP/Project_Human_Resource_Management_PahaMIn.docx`](PMP/Project_Human_Resource_Management_PahaMIn.docx) dan [`../panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.docx`](../panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.docx).

---

## 1. Kebutuhan SDM & Struktur Organisasi Proyek (OBS)

Keempat proses HRM (**Acquire Project Team, Organize Project Team, Develop Project Team, Manage Project Team**) diterapkan pada **6 personel inti** dengan total alokasi **6.455 jam-orang** selama 40 minggu (`Rp739.312.500`):

| Peran dalam OBS | Personel | Periode Aktif | Total Jam-Orang | Tarif FTE / Bulan | Estimasi Biaya Gaji (IDR) |
|---|---|---|---|---|---|
| **Project Manager** | Calvin Immanuel Lado | `W01–W40` (penuh waktu) | 1.600 | Rp25.000.000 | Rp250.000.000 |
| **System Analyst** | Nadia Putri Maheswari | `W02–W40` (sesuai fase) | 785 | Rp16.000.000 | Rp78.500.000 |
| **Backend & AI/API Engineer** | Andi Athallah Radja | `W02–W40` (sesuai fase) | 1.085 | Rp18.000.000 | Rp122.062.500 |
| **Frontend Engineer / UI Designer** | Krisna Putra Wicaksana | `W02–W40` (sesuai fase) | 1.005 | Rp16.000.000 | Rp100.500.000 |
| **QA Engineer** | Bagas Pratama | `W02–W40` (sesuai fase) | 920 | Rp12.000.000 | Rp69.000.000 |
| **DevOps Engineer** | Dimas Arya Prakoso | `W02–W40` (sesuai fase) | 1.060 | Rp18.000.000 | Rp119.250.000 |
| **TOTAL** | **6 Personel** | **40 Minggu (10 Periode)** | **6.455** | — | **Rp739.312.500** |

![Struktur Organisasi Proyek (OBS) PahaMIn](PMP/PMP_OBS_Dirapikan.png)

*(Sponsor tidak digambarkan di OBS pelaksana harian, namun memegang otoritas tata kelola pada Matriks RACI.)*

---

## 2. Responsibility Assignment Matrix — Matriks RACI (Tabel 11 PMP)

Keterangan: **R** = *Responsible* (pelaksana), **A** = *Accountable* (penanggung jawab akhir, tepat 1 per aktivitas), **C** = *Consulted* (dimintai masukan), **I** = *Informed* (diberi informasi).

| Aktivitas | PM | SA | Back/AI | Front/UI | QA | DevOps | Finance | Dept. Sponsor | Exec. Sponsor |
|---|---|---|---|---|---|---|---|---|---|
| Charter dan persetujuan baseline | **R** | C | C | I | I | C | C | C | **A** |
| Analisis kebutuhan dan SKPL | **A** | **R** | C | C | C | I | — | C | I |
| Penyusunan DPPL | **A** | **R** | **R** | C | C | C | — | C | I |
| Desain UI/UX dan frontend | **A** | C | C | **R** | C | I | — | C | I |
| Backend, database dan AI/RAG | **A** | C | **R** | C | C | C | — | I | I |
| Subscription dan pembayaran (Midtrans) | **A** | C | **R** | **R** | C | C | C | C | I |
| AWS, CI/CD dan deployment | **A** | I | C | C | C | **R** | — | I | I |
| Pengendalian jadwal, biaya dan risiko | **A/R** | C | C | C | C | C | C | I | I |
| Pelaksanaan pengujian QA | **A** | C | C | C | **R** | C | — | I | I |
| UAT dan persetujuan rilis | **R** | C | C | C | **R** | C | — | **A** | I |
| Pelaksanaan pilot | **A** | **R** | C | C | **R** | C | I | C | I |
| Evaluasi dan penerimaan hasil pilot | **R** | **R** | C | I | C | C | C | **A** | I |
| Dokumentasi dan serah terima | **R** | **R** | **R** | **R** | **R** | **R** | — | **A** | I |
| Persetujuan akhir dan penutupan proyek | **R** | C | I | I | C | I | C | C | **A** |

---

## 3. Staffing Management Plan & Resource Leveling (Histogram Beban Kerja)

Sesuai standar kuliah *Week 11*, beban kerja tiap anggota dipantau setiap minggu agar tidak terjadi **Overallocation** (batas maksimum **8 jam/hari** atau **40 jam/minggu** per personel):

![Histogram Beban Kerja Mingguan per Peran](PMP/histogram_beban_kerja_pmp.png)

### Penerapan Nyata *Resource Leveling* di PahaMIn
- **PM (`8 jam/hari` penuh `W01–W40`):** Mengisi peran penuh waktu sejak inisiasi.
- **Konstruksi Sprint (`W13–W24`):** Backend/AI & Frontend/UI bekerja penuh `8 jam/hari`, sedangkan SA hanya `3–4 jam/hari` untuk validasi backlog, QA `6 jam/hari` untuk uji sprint, dan DevOps `6–7 jam/hari`.
- **Pergeseran Jadwal Demi Menghindari Beban Berlebih:** Aktivitas `5.5` (Backup & Recovery) digeser ke `W24–W27`, `6.4` (Evaluasi Mutu AI) ke `W26`, dan `6.6` (Uji Subscription & Midtrans) ke `W26–W27`, sehingga **puncak kerja QA (`8 jam/hari`) jatuh di `W25–W29`** setelah beban sprint konstruksi menurun, bukan bertumpuk di tengah Construction.

---

## 4. Team Development: Pelatihan Wajib AI (`W03`) & Fasilitas ChatGPT Pro Gratis

### Mengapa Hanya Ada Satu Pelatihan Wajib Tim?
INTERCORP memberikan **langganan ChatGPT Pro gratis bagi seluruh 6 anggota tim (`Rp0` pada anggaran proyek)** untuk mempercepat penyusunan analisis kebutuhan, SKPL/DPPL, implementasi kode, skenario uji, dan konfigurasi AWS. Namun, pemberian lisensi AI tanpa aturan justru memicu inkonsistensi format, ketergantungan pada output halusinasi, dan kebocoran rahasia proyek.

Oleh karena itu, diadakan **satu pelatihan wajib** di awal *Planning* (**`W03`, 10 jam kerja, anggaran Rp6.000.000**): **"Pelatihan Penggunaan AI secara Efektif dan Aman (ChatGPT Pro)"**, dilengkapi **dana pengembangan kompetensi individu** sebesar `Rp12.000.000` (`maks. Rp2.000.000/orang` untuk kursus/sertifikasi sesuai kebutuhan peran atas persetujuan PM).

**Tiga Prinsip Wajib Pascapelatihan `W03`:**
1. *Prompting Terstruktur per Peran* (mengacu [`../panduan/Panduan_Prompt_AI.md`](../panduan/Panduan_Prompt_AI.md)).
2. *Human-in-the-Loop & Peer Review* — dilarang menerima mentah hasil AI tanpa verifikasi logika/kode/referensi.
3. *Keamanan Data* — **dilarang keras** mengunggah kredensial, isi `.env`, kunci AWS/Midtrans, dokumen keuangan internal, atau PII peserta pilot ke layanan AI eksternal.

---

## 5. Model Tuckman & 6 Program Konkret Team Bonding

Karena setiap peran dipegang oleh satu orang tanpa cadangan langsung (*single-role ownership*), kekompakan tim dibangun secara terencana melalui **Model Perkembangan Tim Tuckman** dan dukungan dana proyek (**Konsumsi Tatap Muka Rp7.000.000** [20 kegiatan] & **Apresiasi Bulanan Rp5.000.000** [10 periode]):

| Tahap Tuckman & Periode | Program Team Bonding Konkret | PIC & Mekanisme |
|---|---|---|
| **1. Forming** (`W01–W02`) | **Kickoff Ice-Breaking & Working Agreement** | PM & tim: sesi perkenalan gaya kerja, SLA komunikasi di Teams, & norma review di Confluence untuk membentuk *psychological safety*. |
| **2. Storming** (`W03–W08`) | **Pertemuan Tatap Muka / Casual Catch-Up & Sprint Lunch** | PM: 20 kegiatan makan/ngopi santai & *co-working* luring (~2 mingguan, total Rp7 jt) guna meredam friksi lintas peran di luar rapat formal. |
| **3. Norming** (`W09–W12`) | **Cross-Role Pairing & ChatGPT Pro Sharing** | Tim teknis & SA: *pairing* bergilir (`SA–UI`, `Backend–QA`, `DevOps–Backend`) dan berbagi trik *prompt* tiap akhir sprint untuk menghapus silo pengetahuan. |
| **4. Performing** (`W13–W37`) | **Blameless Sprint Retrospective & Kudos Round** | PM: di setiap akhir 6 sprint, sesi dibuka dengan apresiasi (*kudos*) sebelum membahas hambatan berbasis proses tanpa menyalahkan individu. |
| **Sepanjang Proyek** (`P01–P10`) | **Peer Recognition / Employee of the Month** | PM & tim: pemilihan apresiasi bulanan berbasis kontribusi & kesediaan membantu rekan (Rp500 rb/bulan) + perayaan milestone kunci (`W08`, `W28`, `W30`). |
| **5. Adjourning** (`W38–W40`) | **Project Showcase & Farewell Reflection** | PM & seluruh tim: dokumentasi *lessons learned* bersama dan jamuan penutup setelah serah terima operasional (`W39`) & *Sponsor Acceptance* (`W40`). |

---

## 6. Motivasi, Pengaruh PM & Mitigasi Ketergantungan Personel

- **Motivasi & Pengaruh (*Week 11* — Thamhain & Wilemon):** PM mengandalkan *Expertise* dan *Work Challenge* (tantangan teknis membangun AI RAG & AWS) serta pengakuan (*Reward & Recognition*), bukan sekadar *Authority* atau *Penalty*.
- **Evaluasi Kinerja Tim (Tabel 16 PMP):** Komitmen sprint `≥ 90%`, kelulusan kebutuhan *Must* `100%`, mutu peer review/CI, keseimbangan beban `≤ 40 jam/minggu`, ketelusuran bukti QA, penyelesaian pelatihan AI `W03`, dan partisipasi team bonding.
- **Mitigasi *What If Key Engineer Berhalangan*:** Karena tiap peran hanya 1 orang, proyek wajib mendokumentasikan arsitektur, ERD, kontrak API, dan konfigurasi di Confluence & `docs/spesifikasi/` (SKPL, DPPL, Class Diagram) sehingga anggota teknis lain (mis. Backend ↔ DevOps atau SA ↔ Frontend) dapat melakukan *backup* sementara bila ada personel berhalangan.

---

## Navigasi Modul
- Sebelumnya: [07. Quality Management & Strategi Pengujian](07-quality-dan-pengujian.md)
- Selanjutnya: [09. Risk Management & Procurement Management](09-risk-dan-procurement.md)
