# PahaMIn — Dokumentasi Lengkap Manajemen Proyek TIK (INTERCORP)

> **Catatan Repository:** Branch `manajemen-proyek-TIK` dikhususkan sebagai **dokumentasi lengkap proyek PahaMIn** yang disusun dan diselaraskan berdasarkan seluruh materi mata kuliah **Manajemen Proyek TIK** serta baseline **Project Management Plan (PMP) 40 Minggu INTERCORP**.  
> Source code aplikasi prototipe (`web/`, `api/`, `backend/`) telah dipisahkan agar branch ini bersih dan fokus pada dokumentasi; untuk melihat atau menjalankan kode aplikasi terbaru (`v0.3.0` / Sprint 3), kunjungi branch **[`main`](https://github.com/athllhrja/pahamin/tree/main)**.

---

## Tentang PahaMIn

**PahaMIn** (*Asisten Produktivitas dan Belajar Mahasiswa*) adalah platform web *Software as a Service* (**SaaS**) dengan model bisnis *freemium* yang dikembangkan oleh **INTERCORP** untuk membantu pelajar dan mahasiswa mengelola dua kebutuhan utama:

1. **Manajemen Prioritas Tugas (`Matriks Eisenhower`):** Mengelompokkan aktivitas akademik ke empat kuadran (`Do`, `Decide`, `Delegate`, `Delete`) agar mahasiswa tidak mengalami kelumpuhan analisis dalam menentukan prioritas.
2. **Pemahaman Materi Perkuliahan (`Ruang Paham`):** Mengunggah dokumen PDF, menghasilkan ringkasan otomatis, serta melayani tanya jawab kontekstual berbasis **Retrieval-Augmented Generation (RAG)** dengan sitasi nomor halaman tepat (`≥ 90%`) dan riwayat percakapan per dokumen.

---

## Ringkasan Baseline Proyek (40 Minggu INTERCORP)

| Aspek Baseline | Ketetapan Resmi Project Charter & PMP Revisi Final |
|---|---|
| **Durasi & Fase** | **40 minggu kerja (`W01–W40`)**, 10 periode anggaran (`P01–P10` @ 4 minggu), terdiri dari *Inception/Kickoff* (`W01–W02`), *Planning* (`W03–W08`), *System Design* (`W09–W12`), *Construction* (`W13–W24`, 6 Sprint × 2 minggu), *Testing & QA* (`W25–W29`), *Pilot* (`W30–W37`), dan *Closing* (`W38–W40`). |
| **Tim Pelaksana (6 Peran)** | **Calvin Immanuel Lado** (PM, 1.600 jam), **Nadia Putri Maheswari** (System Analyst, 785 jam), **Andi Athallah Radja** (Backend & AI/API, 1.085 jam), **Krisna Putra Wicaksana** (Frontend/UI, 1.005 jam), **Bagas Pratama** (QA Engineer, 920 jam), dan **Dimas Arya Prakoso** (DevOps Engineer, 1.060 jam). **Total: 6.455 jam-orang.** |
| **Total Anggaran** | **Rp1.064.043.750** (`Subtotal Rp967.312.500` + `Contingency Reserve 10% Rp96.731.250`), termasuk gaji tim `Rp739.312.500`, cloud AWS `Rp142.000.000`, pelatihan `Rp18.000.000`, serta `Rp0` beban proyek untuk inventaris perangkat dan **ChatGPT Pro gratis** dari INTERCORP. |
| **Pelatihan & AI Tim** | Hanya **1 pelatihan wajib**: *Pelatihan Penggunaan AI secara Efektif dan Aman* (`W03`, 10 jam, Rp6 jt) untuk membekali tim memanfaatkan fasilitas **ChatGPT Pro gratis** dengan verifikasi manual (*human-in-the-loop*) dan kerahasiaan data/secret, ditambah dana kompetensi individu `Rp12.000.000`. |
| **Keputusan Konsep AI** | Memakai arsitektur **RAG** (`Amazon Bedrock` + `Amazon RDS PostgreSQL pgvector`) dibanding *non-RAG long-context* untuk menjamin sitasi halaman `≥ 90%`, efisiensi biaya token dalam pagu pilot `Rp25 jt/bln`, latensi AI `≤ 5 dtk`, dan isolasi data per akun. |
| **Model Bisnis Freemium** | **Free:** 2 unggahan PDF & 15 pertanyaan AI/bulan · **Plus (Rp39.000/bulan):** 20 unggahan PDF & 200 pertanyaan AI/bulan melalui payment gateway **Midtrans**. BEP operasional tercapai pada **1.750 pelanggan Plus**. |
| **Target Pilot & Mutu** | Pilot 8 minggu (`W30–W37`) untuk **500 akun terdaftar**, **250 MAU** (`225 Free & 25 Plus`), puncak **25 pengguna bersamaan**, ketersediaan `≥ 99,9%`, `p95 ≤ 2,5 dtk`, dan kepatuhan **ISO/IEC 25010:2023**. |

---

## Peta Dokumentasi Manajemen Proyek TIK (10 Modul Lengkap)

Seluruh materi mata kuliah Manajemen Proyek TIK (Pertemuan 1–12 serta *Risk, Procurement & Closing*) disajikan langsung dalam format Markdown yang terstruktur dan dapat dibaca langsung di GitHub:

| Modul | Topik Materi Kuliah & Implementasi di PahaMIn | Dokumen |
|---|---|---|
| **01** | **Konteks Organisasi, Siklus Proyek & Pendekatan Hibrida** (*Week 1–2*): Proyek vs Operasional, Quadruple Constraint, *Three Sphere Model* (`Business–People–Technology`), Struktur *Projectized-Matrix*, dan 5 *Process Groups*. | [01-konteks-organisasi-dan-siklus-proyek.md](docs/manajemen-proyek/01-konteks-organisasi-dan-siklus-proyek.md) |
| **02** | **Integration Management & Kelayakan Finansial** (*Week 3*): Project Charter, PMP, *Integrated Change Control*, serta proyeksi 3 tahun **NPV** (`+Rp312,21 jt`), **ROI** (`7,08%`), dan **Payback Period** (`2,34 tahun`). | [02-integration-dan-kelayakan-finansial.md](docs/manajemen-proyek/02-integration-dan-kelayakan-finansial.md) |
| **03** | **Scope Management & Work Breakdown Structure** (*Manpro 5*): Scope Baseline (In/Out-of-Scope), Prinsip *100% Rule*, Kamus WBS `1.0–7.0`, serta perbandingan WBS Waterfall vs Agile Scrum (6 Sprint). | [03-scope-dan-wbs.md](docs/manajemen-proyek/03-scope-dan-wbs.md) |
| **04** | **Time Management, PDM, CPM, PERT & Gantt Chart** (*Week 5*): Relasi `FS`/`SS`, diagram jaringan PDM, tabel **CPM lengkap (`ES, EF, LS, LF, Total Slack, Free Slack`)**, estimasi **PERT**, *Resource Leveling*, dan *Fast Tracking*. | [04-time-cpm-pert-dan-gantt.md](docs/manajemen-proyek/04-time-cpm-pert-dan-gantt.md) |
| **05** | **Cost Management & Earned Value Management (EVM)** (*Week 7*): *Bottom-Up Estimating*, biaya AWS Jakarta (`Rp25 jt/bln`), *Cost Baseline* vs *Contingency Reserve*, BEP `1.750` Plus, baseline **PV P01–P10**, serta simulasi **CV, SV, CPI, SPI, EAC, ETC**. | [05-cost-dan-evm.md](docs/manajemen-proyek/05-cost-dan-evm.md) |
| **06** | **Stakeholder & Communications Management** (*Week 9 & 12*): Stakeholder Register, Power/Interest Grid, Engagement Levels, Matriks 11 Kanal Komunikasi, rumus $C = n(n-1)/2$, Eskalasi, dan Manajemen Konflik. | [06-stakeholder-dan-komunikasi.md](docs/manajemen-proyek/06-stakeholder-dan-komunikasi.md) |
| **07** | **Quality Management & Strategi Pengujian** (*Week 10*): ISO/IEC 25010:2023, Matriks Verifikasi `W01–W40`, *Cost of Quality*, 4 Tingkat Testing, serta *Fishbone / Pareto / DMAIC* pada akurasi sitasi RAG `≥ 90%`. | [07-quality-dan-pengujian.md](docs/manajemen-proyek/07-quality-dan-pengujian.md) |
| **08** | **Human Resource Management & Team Bonding** (*Week 11*): OBS 6 Peran, Matriks RACI, Staffing `6.455 jam`, Histogram Beban Kerja, Pelatihan AI `W03` + ChatGPT Pro gratis, Model **Tuckman**, & 6 Program *Team Bonding*. | [08-human-resource-dan-team-bonding.md](docs/manajemen-proyek/08-human-resource-dan-team-bonding.md) |
| **09** | **Risk & Procurement Management** (*Bab 9–10 PMP*): Risk Register (`R-01–R-07`), Matriks $5 \times 5$, studi kasus *trade-off* migrasi AI lokal ke Amazon Bedrock, serta kontrol pengadaan AWS & Midtrans. | [09-risk-dan-procurement.md](docs/manajemen-proyek/09-risk-dan-procurement.md) |
| **10** | **Closing, Serah Terima Operasional & Lessons Learned** (*W38–W40*): Evaluasi pilot, *Operational Handover* & *Knowledge Transfer* (`W39`), *Sponsor Acceptance* (`W40`), dan pembelajaran proyek. | [10-closing-dan-serah-terima.md](docs/manajemen-proyek/10-closing-dan-serah-terima.md) |

---

## Lampiran Dokumen Resmi, Spesifikasi Teknis & Desain UI/UX

### 1. Dokumen Resmi Manajemen Proyek (`docs/manajemen-proyek/`)
- [`Project_Charter_PahaMIn_Baru.docx`](docs/manajemen-proyek/PC/Project_Charter_PahaMIn_Baru.docx): Dokumen resmi Project Charter 40 minggu INTERCORP.
- [`PMP_PahaMIn_INTERCORP_v2.docx`](docs/manajemen-proyek/PMP/PMP_PahaMIn_INTERCORP_v2.docx): Dokumen lengkap Project Management Plan (11 bab, 23 tabel, 4 diagram).
- [`Project_Human_Resource_Management_PahaMIn.docx`](docs/manajemen-proyek/PMP/Project_Human_Resource_Management_PahaMIn.docx): Rencana SDM 6 peran, RACI, staffing 6.455 jam, dan program team bonding.
- [`PPT_PahaMIn_Final_Selaras_PMP.pptx`](docs/manajemen-proyek/PMP/PPT_PahaMIn_Final_Selaras_PMP.pptx): Slide presentasi PMP 30 halaman yang diselaraskan.
- **Diagram Resmi:** [WBS (`PMP_WBS_Baru.png`)](docs/manajemen-proyek/PMP/PMP_WBS_Baru.png) · [Gantt 40 Minggu (`PMP_Gantt_40_Minggu.png`)](docs/manajemen-proyek/PMP/PMP_Gantt_40_Minggu.png) · [OBS (`PMP_OBS_Dirapikan.png`)](docs/manajemen-proyek/PMP/PMP_OBS_Dirapikan.png) · [Histogram Beban Kerja (`histogram_beban_kerja_pmp.png`)](docs/manajemen-proyek/PMP/histogram_beban_kerja_pmp.png).

### 2. Spesifikasi Rekayasa Perangkat Lunak (`docs/spesifikasi/`)
- [`PahaMIn_Asisten_Produktivitas_dan_Belajar_Mahasiswa.md`](docs/spesifikasi/PahaMIn_Asisten_Produktivitas_dan_Belajar_Mahasiswa.md): Ringkasan produk, fitur, dan justifikasi RAG.
- [`project-requirements.md`](docs/spesifikasi/project-requirements.md): *Product Requirements Document* (PRD v2.1 selaras PMP 40 minggu).
- [`SKPL_PahaMIn_INTERCORP_v1.3.md`](docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.3.md): Spesifikasi Kebutuhan Perangkat Lunak (SRS v1.4).
- [`DPPL_PahaMIn_INTERCORP_v1.3.md`](docs/spesifikasi/DPPL_PahaMIn_INTERCORP_v1.3.md): Deskripsi Perancangan Perangkat Lunak (SDD v1.4 — arsitektur target AWS Jakarta vs prototipe lokal).
- [`Class_Diagram_PahaMIn.md`](docs/spesifikasi/Class_Diagram_PahaMIn.md): Perancangan model objek, domain/layanan, dan evaluasi normalisasi 1NF–3NF.
- [`Laporan_Responsi_Progress_PahaMIn.md`](docs/spesifikasi/Laporan_Responsi_Progress_PahaMIn.md): Pemetaan keselarasan progres prototipe pada branch `main` terhadap target PMP 40 minggu.

### 3. Panduan Tim & Referensi Desain UI/UX (`docs/panduan/` & `docs/design-reference/`)
- [`docs/panduan/README.md`](docs/panduan/README.md): Indeks panduan tim, [`Panduan_Persiapan_Tim_Proyek_PahaMIn.docx`](docs/panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.docx), [`Panduan_Prompt_AI.md`](docs/panduan/Panduan_Prompt_AI.md), dan [`UI_DESIGN_REFERENCE.md`](docs/panduan/UI_DESIGN_REFERENCE.md).
- [`docs/design-reference/design-brief.md`](docs/design-reference/design-brief.md): Design system, token warna, tipografi, aksesibilitas WCAG 2.2 AA, dan inventori layar.
- [`docs/design-reference/figma-exports/`](docs/design-reference/figma-exports/README.md): 31 ekspor layar desain Figma.
- [`docs/design-reference/prototype-screenshots/`](docs/design-reference/prototype-screenshots/README.md): 5 tangkapan layar bukti implementasi prototipe aplikasi dari branch `main`.

---

## Struktur Repository (Branch `manajemen-proyek-TIK`)

```text
pahamin/
├── docs/
│   ├── manajemen-proyek/        # 10 Modul Markdown Manpro TIK + PC/ + PMP/ (DOCX, PPTX, PNG)
│   ├── spesifikasi/             # PRD, SKPL, DPPL, Class Diagram, Laporan Progress, Ringkasan Produk
│   ├── panduan/                 # Panduan Persiapan Tim, Panduan Prompt AI, UI Design Reference
│   └── design-reference/        # Design Brief, 31 Ekspor Figma, & 5 Screenshot Bukti Prototipe
├── .gitignore
└── README.md
```

> **Tautan Implementasi Kode:** Seluruh source code aplikasi prototipe (`web/` Next.js, `api/` FastAPI RAG, `backend/` SQL migrations + RLS, serta laporan QA & CI) berada pada branch **[`main`](https://github.com/athllhrja/pahamin/tree/main)**.
