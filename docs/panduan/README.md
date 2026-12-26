# Indeks Panduan PahaMIn

Folder ini mengumpulkan panduan kerja tim, acuan desain, dan aturan coding PahaMIn. Gunakan daftar berikut untuk menemukan dokumen yang sesuai.

## Isi Folder

- [Panduan Persiapan Tim](Panduan_Persiapan_Tim_Proyek_PahaMIn.md): pembagian tanggung jawab, tools, dan persiapan kerja anggota tim.
- [Konstruksi, SCM, Pemrograman Defensif & Standar Kode](KONSTRUKSI_SCM_DAN_CODE_STANDARD.md): rangkuman terbuka **Week #1–#2 & #9–#10** (pemilihan tools, *Controlling Works*, manajemen konfigurasi/Git, checklist defensif, & standar penulisan kode).
- [Panduan Pengguna Akhir (End-User Manual)](USER_MANUAL.md): panduan lengkap fitur aplikasi PahaMIn untuk mahasiswa (*Functional Description*, *Quick Start*, *Reference Manual*, kode error PDF, & ringkasan admin).
- [Runbook Instalasi & Administrasi Lokal](RUNBOOK_LOKAL.md): panduan setup Supabase, SQL migrations, `.env`, Ollama, dan menjalankan layanan lokal (`v0.3.0`).
- [Panduan Prompt AI](Panduan_Prompt_AI.md): cara memilih prompt peran, menyusun brief, dan memeriksa hasil AI.
- [Acuan UI/UX Figma](UI_DESIGN_REFERENCE.md): aturan implementasi berdasarkan desain yang sudah dibuat.
- [Aturan Coding dan Arsitektur](.cursorrules): sumber lengkap aturan yang wajib diikuti saat mengubah kode.

## Referensi Proyek

- [SKPL / SRS v2.0](../spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md) ([Arsip v1.4](../spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md)): spesifikasi kebutuhan perangkat lunak (`5 BG`, `21 BR`, `87 FR`, `54 NFR`, `22 UC`), decision table `DT-01..06`, state transition `STT-01..04`, & keputusan `KD-01..18`.
- [DPPL / SDD v2.0](../perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md) ([Arsip v1.4](../perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md)): perancangan arsitektur, Profil Lokal vs Cloud (`NFR-PRV-06`), ERD 13 tabel & RLS, Optimistic Locking, API & Edge Function, serta ADR `DD-01..12`.
- [Class Diagram](../perancangan/Class_Diagram_PahaMIn.md): model kelas domain (13 entitas tabel) & layanan `v2.0`, evaluasi normalisasi 1NF–3NF, kerangka deklarasi, serta pemetaan integrasi `v1.2.0`.
- [Pemodelan Prosedural & Navigasi Web](../perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md): DFD Level 0/1 (`1.0–8.0`), kamus data, PSPEC, Decision Table `DT-01..06`, dan peta navigasi rute aktual `v1.2.0` + `Planned v2.0`.
- [Skrip Verifikasi SQL CRUD & RLS](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql): kueri transaksi `INSERT`, `UPDATE`, `SELECT`, RPC, dan isolasi RLS untuk baseline `v1.2.0`.
- [Requirements Traceability Matrix (`RTM_PahaMIn.md`)](../qa/RTM_PahaMIn.md): keterlacakan `87 FR` & `54 NFR` terhadap `BG-*`, `BR-*`, `DPPL v2.0`, status terverifikasi `v1.2.0`, dan item `Planned v2.0`.
- [Dokumentasi QA, Perubahan Matrix, Code Review, OO Metric & DUPL](../qa/README.md): laporan pengujian per sprint, log perubahan Tasks/Matrix, catatan Code Review & Refactoring, laporan OO Metric Week 14, `RTM`, dan Dokumen Uji Perangkat Lunak (`DUPL`).
- [Product Requirements Document](../spesifikasi/project-requirements.md): kebutuhan produk, scope, alur, dan keputusan terbuka *(artefak Project Charter/PMP tersimpan terpisah pada cabang `manajemen-proyek-TIK`)*.
- [Design brief](../design-reference/design-brief.md): prinsip, token visual, layar, komponen, state, responsive behaviour, dan aksesibilitas.
- [Ekspor layar Figma](../design-reference/figma-exports/README.md): indeks referensi visual yang digunakan saat membangun UI.
- [Arsip Historis (`docs/arsip/`)](../arsip/Laporan_Responsi_Progress_PahaMIn.md): snapshot laporan responsi 4 Des 2026, ringkasan produk awal, & arsip spesifikasi auth paralel ([BACKEND_REQUIREMENTS.md](../arsip/BACKEND_REQUIREMENTS.md)).
- [Prompt peran AI](../prompts/): prompt untuk perencanaan, desain API, QA, review, perbaikan, dan dokumentasi.

## Urutan Membaca

1. Baca panduan persiapan tim untuk memahami PIC dan tools.
2. Baca PRD, SKPL, DPPL, dan dokumentasi panduan proyek untuk memahami scope serta status kerja.
3. Sebelum mengubah kode, baca aturan coding dan arsitektur.
4. Untuk pekerjaan UI, baca acuan UI/UX dan design brief, lalu buka ekspor layar yang relevan.
5. Untuk menggunakan AI, baca panduan prompt dan prompt peran yang sesuai.

`AGENTS.md` dan `.cursorrules` di root repository menunjuk ke aturan coding lengkap di folder ini.
