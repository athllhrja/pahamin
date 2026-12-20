# 10. Project Closing, Serah Terima Operasional & Lessons Learned (`W38–W40`)

> **Keterkaitan Materi Kuliah:** Pertemuan 3 (*Finishing the Work $\neq$ Closing the Project*), Pertemuan 12 (*Dokumentasi Akhir Proyek*), dan Bab 11 PMP (*Sponsor Acceptance & Operational Handover*).

---

## 1. Mengapa *Finishing the Work $\neq$ Closing the Project*?

Dalam Manajemen Proyek TIK, selesainya pembangunan kode pada `W24` atau selesainya uji coba pilot pada `W37` **bukan** akhir proyek. Proyek baru resmi ditutup pada `W40` setelah seluruh aset, hasil evaluasi bisnis, dokumentasi akhir, dan tanggung jawab operasional diserahkan secara sah kepada pihak penerima (**Divisi Produk dan Operasional INTERCORP**) serta disetujui oleh Sponsor.

---

## 2. Rangkaian Aktivitas Fase Closing (`W38–W40`)

| Minggu | ID WBS | Aktivitas Penutupan | PIC & Pihak Terlibat | Keluaran / Deliverable Resmi |
|---|---|---|---|---|
| **`W30–W38`** | `7.4` | Penyusunan dokumentasi akhir | Seluruh 6 peran tim | *Technical Documentation*, *User Manual*, & *Operation Manual* lengkap |
| **`W38`** | `7.3` | Evaluasi produk dan model bisnis pascapilot (`W30–W37`) | PM, SA, Finance, Department Sponsor | *Product & Business Evaluation Report* (evaluasi capaian 500 akun / 250 MAU, rasio konversi 25 Plus, retensi, akurasi feedback, & realisasi biaya AWS vs pagu Rp25 jt/bln) |
| **`W39`** | `7.5` | Serah terima operasional & *Knowledge Transfer* | PM, seluruh tim, & Tim Operasional / IT Operations INTERCORP | Berita Acara Serah Terima (source code, akses AWS & Midtrans, database, arsitektur, dokumentasi) & sesi *Knowledge Transfer*; **pemeliharaan rutin selanjutnya keluar dari lingkup proyek** |
| **`W40`** | `7.6` | **Sponsor Acceptance** (Persetujuan Penerimaan Hasil) | Department Sponsor & PM | *Project Acceptance Document* ditandatangani oleh Executive Sponsor, Department Sponsor, dan PM (Bab 11 PMP) |
| **`W40`** | `7.7` | Evaluasi akhir, *Lessons Learned*, & Penutupan Proyek | PM, Executive Sponsor, & seluruh tim | *Project Closure Report*, *Lessons Learned Document*, arsip administrasi & keuangan, serta program bonding penutup (*Showcase & Farewell Reflection*) |

---

## 3. Daftar Periksa (*Checklist*) Dokumen Akhir Proyek (Sesuai Week 12 & WBS 7.4–7.7)

- [x] **Project Description & Charter:** `Project_Charter_PahaMIn_Baru.docx`
- [x] **Project Plan, WBS & Schedule:** `PMP_PahaMIn_INTERCORP_v2.docx`, `PMP_WBS_Baru.png`, `PMP_Gantt_40_Minggu.png`
- [x] **Rekayasa Sistem & Desain:** PRD (`project-requirements.md`), SKPL v1.4 (`SKPL_PahaMIn_INTERCORP_v1.3.md`), DPPL v1.4 (`DPPL_PahaMIn_INTERCORP_v1.3.md`), Class Diagram (`Class_Diagram_PahaMIn.md`), Design Brief & 31 Ekspor Figma
- [x] **Laporan Uji & Penerimaan:** Laporan QA/Security/RAG/Performance/Payment, UAT Sign-off (`W28`), dan Laporan Evaluasi Pilot (`W38`)
- [x] **Status Reports, Meeting Minutes & Change Requests:** Arsip Confluence, Jira, dan laporan akhir sprint/bulanan ke Sponsor
- [x] **Berita Acara Serah Terima & Sponsor Acceptance (`W39–W40`):** Serah terima ke Divisi Produk dan Operasional + pengesahan formal Bab 11 PMP

---

## 4. Lessons Learned Utama Proyek PahaMIn

1. **Integrasi Manajemen Bisnis & Teknologi (*Three Sphere*):** Memilih arsitektur **RAG (`Amazon Bedrock + pgvector`)** dibanding *non-RAG long-context* bukan sekadar keputusan teknis untuk sitasi halaman `≥ 90%`, melainkan keputusan finansial agar biaya token cloud tetap masuk dalam pagu `Rp25 juta/bulan` saat pilot.
2. **Pentingnya Analisis Jalur Kritis & *Resource Leveling*:** Jalur pengembangan Backend/RAG/Midtrans (`4.2 → 4.5 → 4.7`) dan Frontend (`3.1 → 3.3 → 3.7`) hanya memiliki **Total Slack = 1 minggu**; tanpa pemantauan mingguan dan pergeseran tugas `5.5/6.4/6.6` (*resource leveling*), QA & DevOps berisiko mengalami kelebihan beban di akhir konstruksi.
3. **Tata Kelola AI Tim (`ChatGPT Pro Gratis` + Pelatihan `W03`):** Penyediaan alat AI gratis untuk tim baru aman dan produktif apabila didahului pelatihan formal tata kelola *prompt*, verifikasi manual, dan larangan memasukkan kredensial/PII ke layanan AI publik.
4. **Pendekatan Hibrida untuk Proyek TI Terstruktur:** Menggabungkan *Stage-Gate* Waterfall (Charter, SKPL, DPPL, UAT, Handover) dengan **6 Sprint Agile Scrum** (`W13–W24`) menjaga kepastian anggaran/scope di mata sponsor sekaligus memberi fleksibilitas iterasi teknis setiap 2 minggu.
5. **Pengelolaan Tim Kecil Berbasis *Single-Role*:** Dengan 6 orang untuk 6 peran berbeda, kombinasi dokumentasi teknis terpusat, *Cross-Role Pairing*, dan 6 aktivitas *Team Bonding* sepanjang siklus Tuckman menjadi kunci mencegah kemacetan proyek (*bottleneck*) bila ada anggota berhalangan.

---

## Navigasi Modul
- Sebelumnya: [09. Risk Management & Procurement Management](09-risk-dan-procurement.md)
- Kembali ke [Indeks Utama Repository](../../README.md)
