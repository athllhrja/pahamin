# 06. Project Stakeholder Management & Project Communications Management

> **Keterkaitan Materi Kuliah:** Pertemuan 9 (*Project Stakeholder Management — Stakeholder Register, Power/Interest Grid, Engagement Levels, Expectations Matrix, Issue Log, Sensitive Information*) dan Pertemuan 12 (*Project Communications Management — Communication Plan, Saluran Komunikasi $n(n-1)/2$, Reporting Performance, Manajemen Konflik, dan Eskalasi*).

---

## Bagian A — Project Stakeholder Management (Week 9)

Keempat proses Stakeholder Management pada PahaMIn meliputi: **Identify Stakeholders** (`W01–W02`), **Plan Stakeholder Management** (`W03–W08`), **Manage Stakeholder Engagement** (`W01–W40`), dan **Control Stakeholder Engagement** (`W01–W40`).

### 1. Stakeholder Register (Tabel 6 PMP)

Stakeholder eksternal/sponsor di luar tim pelaksana inti 6 peran (tim inti diatur pada [Modul 08](08-human-resource-dan-team-bonding.md)):

| Stakeholder | Peran / Kepentingan | Strategi Keterlibatan | Power (1–5) | Interest (1–5) |
|---|---|---|---|---|
| **Executive Sponsor** — Direktur Utama INTERCORP | Pendanaan proyek, arah strategis, & persetujuan perubahan besar | Laporan akhir sprint & bulanan; eskalasi melalui Department Sponsor | 5 | 4 |
| **Department Sponsor** — Kepala Divisi Produk & Operasional | Prioritas bisnis, akses peserta pilot, UAT, & penerimaan hasil | Laporan akhir sprint; dua mingguan di luar sprint; evaluasi milestone & pilot | 5 | 5 |
| **Fungsi Keuangan INTERCORP** | Validasi pengeluaran & pengendalian anggaran | Review realisasi & proyeksi biaya bulanan; konsultasi sebelum pengeluaran di luar baseline | 4 | 3 |
| **Komdigi** | Kepatuhan penyelenggaraan sistem elektronik (PSE) | Memeriksa ketentuan & kewajiban pendaftaran PSE sebelum pilot (`W29`) | 5 | 2 |
| **Amazon Web Services (AWS)** | Infrastruktur cloud Jakarta, RDS `pgvector`, S3, & Amazon Bedrock | Memantau SLA, kuota, keamanan, biaya, & dukungan teknis | 4 | 2 |
| **Midtrans** | Layanan payment gateway subscription Free/Plus | Koordinasi integrasi sandbox/produksi, verifikasi transaksi, & penanganan gangguan | 4 | 2 |
| **Peserta Pilot** (Mahasiswa/Pelajar) | Penggunaan aplikasi (`500 akun / 250 MAU`) & umpan balik produk | Panduan penggunaan, sesi uji, survei, & tindak lanjut masukan (`W30–W37`) | 2 | 5 |
| **Penyedia Pelatihan** | Penyelenggara pelatihan wajib penggunaan AI (`W03`, 10 jam) | Koordinasi materi, jadwal `W03`, biaya Rp6 juta, & hasil pelatihan | 2 | 2 |

### 2. Power & Interest Grid (Tabel 7 PMP)

*Skor 4–5 = Tinggi; Skor 1–3 = Rendah.*

| Power \ Interest | Minat Rendah (1–3) | Minat Tinggi (4–5) |
|---|---|---|
| **Pengaruh Tinggi (4–5)** | **Keep Satisfied** — Menjaga kepuasan:<br>• Komdigi (`5/2`)<br>• Fungsi Keuangan (`4/3`)<br>• AWS (`4/2`)<br>• Midtrans (`4/2`) | **Manage Closely** — Melibatkan secara aktif:<br>• Executive Sponsor (`5/4`)<br>• Department Sponsor (`5/5`) |
| **Pengaruh Rendah (1–3)** | **Monitor** — Memantau secara berkala:<br>• Penyedia Pelatihan (`2/2`) | **Keep Informed** — Memberi informasi berkala:<br>• Peserta Pilot (`2/5`) |

### 3. Stakeholder Engagement Assessment Matrix & Expectations Matrix

Dalam perkuliahan *Week 9*, PM memantau posisi keterlibatan saat ini (**C** = *Current*) vs yang diinginkan (**D** = *Desired*) pada skala: *Unaware, Resistant, Neutral, Supportive, Leading*.

| Stakeholder | Unaware | Resistant | Neutral | Supportive | Leading | Tindakan Penutupan Kesenjangan |
|---|---|---|---|---|---|---|
| Executive Sponsor | | | | **C** | **D** | Laporan ringkas bernilai bisnis & ROI/milestone tiap akhir sprint/bulan |
| Department Sponsor | | | | | **C / D** | Dilibatkan aktif pada Sprint Review, UAT (`W28`), dan serah terima (`W39`) |
| Fungsi Keuangan | | | **C** | **D** | | Transparansi realisasi AWS & gaji bulanan, konsultasi sebelum memakai cadangan |
| Peserta Pilot | **C** *(pra-W30)* | | | **D** | | Rekrutmen bertahap (`Rp15 jt`), onboarding jelas, & respon cepat atas feedback |
| AWS / Midtrans / Komdigi | | | **C** | **D** | | Kepatuhan dokumen teknis, PSE pra-pilot, & uji sandbox terjadwal |

**Prioritas Ekspektasi (*Expectations Management Matrix*):**
1. **Keamanan & Kepatuhan (Prioritas 1):** `0` kebocoran antar-akun/PDF dan kepatuhan PSE sebelum pilot.
2. **Scope & Kualitas AI (Prioritas 2):** Fitur inti Matriks + RAG sitasi `≥ 90%` + Midtrans berjalan andal.
3. **Schedule & Cost (Prioritas 3):** Go-live pilot tepat `W30` dan total pengeluaran tidak melampaui `Rp1.064.043.750`.

### 4. Pengelolaan Issue Log & Sensitive Information
- **Issue Log vs Risk Register (PMP Bab 8.3):** Hambatan operasional harian dan insiden dicatat langsung di papan tugas **Jira** beserta PIC dan tenggat penyelesaiannya (tim tidak membuat dokumen *Issue Log* terpisah), sedangkan ketidakpastian masa depan tetap dicatat pada **Risk Register**.
- **Perlindungan Sensitive Information:** Kredensial AWS, kunci webhook Midtrans, isi `.env`, laporan keuangan internal, dan data pribadi (`PII`) peserta pilot diklasifikasikan **terbatas/rahasia**, diamankan lewat *AWS Secrets Manager / KMS / IAM*, dan **dilarang keras** diunggah ke layanan AI eksternal (termasuk akun ChatGPT Pro gratis perusahaan).

---

## Bagian B — Project Communications Management (Week 12)

Ketiga proses komunikasi di PahaMIn terdiri atas **Planning Communications**, **Managing Communications**, dan **Controlling Communications**.

### 1. Analisis Kompleksitas Saluran Komunikasi ($C = \frac{n(n-1)}{2}$)

Semakin banyak pihak terlibat, jalur komunikasi meningkat secara kuadratik:

$$C = \frac{n(n - 1)}{2}$$

| Lingkup Pihak Terlibat | Jumlah ($n$) | Jumlah Saluran ($C$) | Implikasi Tata Kelola di PahaMIn |
|---|---|---|---|
| **Tim Inti Pelaksana** (PM, SA, Backend/AI, Frontend/UI, QA, DevOps) | $6$ | $\frac{6 \times 5}{2} = \mathbf{15}$ jalur | Masih ideal (*sweet spot* tim agile 3–7 orang); dikoordinasikan melalui Daily Scrum 15 menit di Teams dan Jira. |
| **Tim Inti + Sponsor & Finance** (sesuai aktor pada Matriks RACI) | $9$ | $\frac{9 \times 8}{2} = \mathbf{36}$ jalur | Komunikasi resmi tidak boleh lewat chat acak; diringkas satu pintu melalui PM ke Outlook/Confluence. |
| **Seluruh Daftar Contact Person** (termasuk Komdigi, AWS, Midtrans, Pilot, Trainer) | $14$ | $\frac{14 \times 13}{2} = \mathbf{91}$ jalur | Wajib memakai **Matriks Saluran Komunikasi** yang jelas agar perubahan tidak tercecer. |

### 2. Matriks Saluran Komunikasi Proyek (Tabel 17 PMP)

| Jenis / Tujuan | Peserta | Kanal | Frekuensi / Waktu | PIC | Isi dan Keluaran |
|---|---|---|---|---|---|
| **Koordinasi harian / Daily Scrum** | PM & tim | Teams; Jira | Harian 15 mnt (saat sprint); tertulis di luar sprint | Tim; PM | Progres, rencana harian, & hambatan |
| **Rapat koordinasi mingguan** | PM & tim | Teams / tatap muka; Jira | Mingguan, 30–60 menit | PM | Evaluasi jadwal, kapasitas, risiko, dependensi; notulen di Confluence |
| **Sprint Planning, Review & Retro** | PM, tim; sponsor saat review | Teams; Jira; demo staging | Awal & akhir setiap sprint (`W13–W24`) | PM; tim | Target sprint, backlog, demo, masukan, apresiasi (bonding) |
| **Review teknis & desain** | Tim teknis & SA | Confluence; GitHub; Teams | Saat desain siap; sebelum integrasi | Pemilik tugas | Review SKPL (SA) & DPPL (SA + Backend/AI) |
| **Evaluasi QA & kesiapan rilis** | PM & tim | GitHub Actions; Jira; Teams | Per milestone; intensif `W25–W29` | QA; DevOps | Hasil uji, defect, keamanan, performa, backup, kesiapan rilis |
| **Pemantauan biaya cloud** | PM, DevOps, Finance | AWS Cost Explorer; Outlook | Cloud mingguan; Finance bulanan | PM; DevOps; Finance | Realisasi, proyeksi, deviasi, optimasi biaya |
| **Laporan pekerjaan anggota** | Anggota → PM | Jira; Confluence | Setiap akhir sprint | Anggota | Capaian, tugas tertunda, jam kerja aktual, bukti hasil |
| **Laporan Department Sponsor** | PM, Dept. Sponsor | Outlook; Confluence; Teams | Akhir sprint; dua mingguan di luar sprint | PM | Status milestone, risiko, hasil uji, keputusan, proyeksi jadwal/biaya |
| **Laporan Executive Sponsor** | PM, Exec. & Dept. Sponsor | Outlook; Teams (bila perlu) | Akhir sprint; bulanan; saat eskalasi | PM | Status, deviasi, risiko utama, & keputusan strategis |
| **Uji & umpan balik pilot** | SA, QA, peserta pilot; Dept. Sponsor | Formulir umpan balik; kanal dukungan | `W30–W37` (temuan kritis segera) | SA; QA | Hasil uji, keluhan, rekomendasi (pembatasan PII) |
| **Insiden kritis** | PM, pelapor, tim teknis; sponsor | Telepon; Teams; Outlook | Segera setelah diketahui | PM; pelapor | Dampak, pemulihan, eskalasi; dicatat di Jira hingga tuntas |

### 3. Tiga Jenis Pelaporan Kinerja & Prosedur Eskalasi
Sesuai *Week 12*, laporan proyek kepada sponsor merangkum tiga perspektif:
1. **Status Report** (*Di mana posisi sekarang?*): Persentase selesai, status milestone (`On Track / At Risk / Off Track`), dan posisi anggaran/EVM (`CPI`, `SPI`).
2. **Progress Report** (*Apa yang sudah dicapai?*): Fitur selesai pada sprint terakhir, modul lulus QA, dan jam kerja terpakai.
3. **Forecast** (*Apa yang akan terjadi ke depan?*): Prediksi kesiapan UAT/Pilot, potensi kendala jalur kritis, serta kebutuhan eskalasi biaya atau jadwal.

**Alur Eskalasi:** Hambatan harian dilaporkan di Teams pada hari yang sama dan dicatat di Jira → PM menetapkan PIC & tenggat → jika melampaui kewenangan PM, dieskalasikan ke **Department Sponsor** → perubahan besar scope/jadwal/anggaran atau pencairan cadangan risiko diteruskan ke **Executive Sponsor** dengan validasi **Finance**.

### 4. Lima Cara Mengelola Konflik (Week 12)
Dalam praktik manajemen tim PahaMIn (`W01–W40`), apabila muncul perbedaan pendapat teknis (misalnya antara Backend/AI mengenai kompleksitas prompt RAG vs Frontend mengenai tenggat UI, atau konflik prioritas selama fase *Storming*):
1. **Confrontation / Problem-Solving** *(utama di PahaMIn)*: PM memfasilitasi diskusi berbasis data (SKPL/DPPL, dampak ke jalur kritis, dan standar mutu ISO 25010) untuk mencari akar solusi terbaik bagi produk.
2. **Compromise:** Menyeimbangkan *scope* UI tambahan yang belum *Must* agar fitur inti tetap lulus tepat waktu.
3. **Smoothing:** Menjaga hubungan kerja dan saling mengapresiasi di sesi *Blameless Retrospective* sambil menunda perdebatan gaya kode personal di luar standar proyek.
4. **Forcing** *(hanya dalam kondisi darurat/kritis)*: PM mengambil keputusan tegas ketika tenggat `UAT W28` atau insiden keamanan pilot membutuhkan tindakan cepat.
5. **Withdrawal** *(dihindari untuk isu kritis)*: Hanya dipakai sementara untuk meredam emosi sebelum dibahas kembali secara objektif.

### 5. Daftar Contact Person (Tabel 18 PMP)

| Peran / Stakeholder | Contact Person | Telepon / Surel (Contoh Dokumen PMP) |
|---|---|---|
| Executive Sponsor | Direktur Utama INTERCORP | `+62 812-0000-0101` / `exec.sponsor@intercorp.example` |
| Department Sponsor | Kepala Divisi Produk & Operasional | `+62 812-0000-0102` / `dept.sponsor@intercorp.example` |
| Project Manager | Calvin Immanuel Lado | `+62 812-0000-0103` / `calvin.lado@intercorp.example` |
| System Analyst | Nadia Putri Maheswari | `+62 812-0000-0104` / `nadia.putri@intercorp.example` |
| Backend & AI/API Engineer | Andi Athallah Radja | `+62 812-0000-0105` / `andi.radja@intercorp.example` |
| Frontend Engineer / UI Designer | Krisna Putra Wicaksana | `+62 812-0000-0106` / `krisna.putra@intercorp.example` |
| QA Engineer | Bagas Pratama | `+62 812-0000-0107` / `bagas.pratama@intercorp.example` |
| DevOps Engineer | Dimas Arya Prakoso | `+62 812-0000-0108` / `dimas.prakoso@intercorp.example` |
| Divisi Keuangan | Perwakilan Finance | `+62 812-0000-0109` / `finance@intercorp.example` |
| Komdigi | Perwakilan Layanan PSE | `+62 812-0000-0110` / `layanan.pse@komdigi.example` |
| AWS | Perwakilan Dukungan AWS | `+62 812-0000-0111` / `support@aws.example` |
| Midtrans | Perwakilan Dukungan Midtrans | `+62 812-0000-0112` / `support@midtrans.example` |
| Peserta Pilot | Perwakilan Peserta Pilot | `+62 812-0000-0113` / `pilot@pahamin.example` |
| Penyedia Pelatihan | Koordinator Pelatihan AI | `+62 812-0000-0114` / `koordinator@training.example` |

---

## Navigasi Modul
- Sebelumnya: [05. Cost Management & Earned Value Management](05-cost-dan-evm.md)
- Selanjutnya: [07. Quality Management & Strategi Pengujian](07-quality-dan-pengujian.md)
