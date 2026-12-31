# Inventaris dan Pemetaan Dokumentasi PahaMIn

Tanggal audit terkini: 2026-12-31\
Baseline terkini: branch `main`, HEAD `6699c04de942fadf8a75d17b2964f71eac03c0ed`. Tag aplikasi `v2.0.0` menunjuk commit `c8a3011e3b527819b2b79b4af002d799e31db103` (10 commit di belakang HEAD pada pemeriksaan ini). Tag adalah baseline rilis, bukan HEAD terkini.\
Dokumen sumber tidak dihapus atau dipindahkan dalam audit ini.

## Pembaruan inventaris 2026-12-31

Snapshot pembaruan inventaris ini memakai baseline terkini `main` / HEAD `6699c04de942fadf8a75d17b2964f71eac03c0ed` dengan perubahan lokal. Bagian 2 secara eksplisit merupakan snapshot historis 2026-12-29 dan bukan baseline terkini. [Register](audit/DOCUMENTATION-AUDIT-REGISTER.md) mencatat DOC-R05 `RESOLVED — DOCUMENTATION SCOPE ONLY` berdasarkan verifikasi final; [laporan remediasi](audit/DOC-R05-REMEDIATION-2026-12-31.md) dan laporan penutupan administratif memuat cakupan serta batas bukti.

| Artefak | Peran dan status |
|---|---|
| [Language Audit](audit/LANGUAGE-AUDIT-2026-12-31.md) | Audit bahasa 2026-12-31 |
| [Targeted Language Review](audit/TARGETED-LANGUAGE-REVIEW-2026-12-31.md) | Tinjauan bahasa terarah |
| [Cross-document audit](audit/CROSS-DOCUMENT-CONSISTENCY-AUDIT-2026-12-31.md) | Audit konsistensi, XDOC-DOC-01 FIXED pada snapshot 141/141 |
| [DOC-R05 follow-up](audit/DOC-R05-FOLLOW-UP-2026-12-31.md) | Inventaris temuan sebelum remediasi |
| [Owner decisions](audit/OWNER-DECISIONS-2026-12-31.md) | Keputusan sementara pemilik proyek |
| [DOC-R05 remediation](audit/DOC-R05-REMEDIATION-2026-12-31.md) | Koreksi terarah, menunggu peninjauan ulang |
| [DOC-R05 final independent verification](audit/DOC-R05-FINAL-INDEPENDENT-VERIFICATION-2026-12-31.md) | IR-01..IR-04 terverifikasi pada cakupan dokumentasi; `PASS WITH FINDINGS` |
| [DOC-R05 administrative closure](audit/DOC-R05-ADMINISTRATIVE-CLOSURE-2026-12-31.md) | `RESOLVED — DOCUMENTATION SCOPE ONLY`; runtime dan F01 tetap belum diuji |
| [Cleanup folder dokumentasi (Fase 1 & 2)](audit/DOCUMENTATION-FOLDER-CLEANUP-REPORT-2026-12-31.md) | Indeks `docs/README.md`, audit isi & duplikasi aset, keputusan pemilik 2026-12-31 |
| [F01 index](testing/F01-LIVE-TEST-PACK.md) | Panduan eksekusi, F01 OPEN / NOT RUN |
| [Pack A](testing/F01-PACK-A-TASK-RLS.md), [B](testing/F01-PACK-B-RAG-DOCUMENT.md), [C](testing/F01-PACK-C-PERFORMANCE-RELIABILITY.md), [D](testing/F01-PACK-D-UX-ADMIN-OAUTH.md), [E](testing/F01-PACK-E-SECURITY.md) | Paket uji live modular |
| [DUPL](testing/DUPL.md) | Snapshot F05 (2026-12-30): inventaris statis 224 definisi pada 45 berkas; eksekusi otomatis unit/mock tercatat 224/224 PASS. Bukan hasil live Supabase/UAT. |
| [AUD-03 follow-up](audit/AUD-03-follow-up.md) | AUD-03 OPEN / HIGH — Deferred to Next Development Phase; DES-01..DES-12 dipertahankan |

AUD-01, AUD-02, dan AUD-03 tetap OPEN / HIGH — Deferred to Next Development Phase (`2026-12-31`; AUD-01 belum menyetujui migrasi BFF/HttpOnly maupun penerimaan risiko formal, AUD-02 menunda implementasi dan verifikasi teknis, serta AUD-03 mempertahankan DES-01..DES-12). AUD-04 selesai pada cakupan terverifikasi. ADR-14 dan ADR-15 tetap Proposed. DOCX tetap terlindungi.

## Keputusan lokasi dan status canonical — 2026-12-31

Keputusan pemilik: `docs/design-reference/`, `docs/diagrams/`, `docs/qa/`, `docs/spesifikasi/`, `docs/perancangan/`, dan `docs/arsip/` tetap pada lokasi sekarang. `docs/panduan/.cursorrules` tetap di lokasi sekarang karena dirujuk oleh `AGENTS.md`. `docs/panduan/USER_MANUAL.md` adalah satu-satunya User Manual canonical; `docs/user-manual/MANUAL-PENGGUNA.md` adalah pointer superseded untuk kompatibilitas. Folder QA, spesifikasi/perancangan baseline lama, dan arsip diberi status historis; tidak menjadi acuan aktif bila ada dokumen canonical yang lebih baru.

## 1. Inventaris sumber dan tindakan

Arti tindakan pada tabel ini: `CANONICAL` menunjuk dokumen aktif utama; `KEEP — SUPPORTING` mempertahankan dokumen pendukung di lokasinya tanpa mengklaim isi telah digabung; `KEEP — HISTORICAL` mempertahankan sumber historis; `KEEP — SUPERSEDED/REDIRECT` menunjuk dokumen yang tidak lagi menjadi acuan aktif. Label `CONSOLIDATED` hanya boleh dipakai jika bukti konsolidasi tersedia. Tidak ada tindakan merge atau perpindahan file yang dilakukan oleh inventaris ini.

| Existing File | Document Type | Content | Target Document | Action |
|---|---|---|---|---|
| docs/requirements/SKPL.md | Dokumen induk kebutuhan aktif | metadata, konteks, ruang lingkup | docs/requirements/SKPL.md | CANONICAL |
| docs/requirements/system-scope.md | Ruang lingkup | tujuan, asumsi, batasan dan aktor | docs/requirements/SKPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/requirements/functional-requirements.md | Requirement fungsional | 87 FR dan status realisasi | docs/requirements/SKPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/requirements/non-functional-requirements.md | Requirement nonfungsional | 54 NFR dan target ukur | docs/requirements/SKPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/requirements/use-case-specification.md | Use case | UC-01..UC-22 | docs/requirements/SKPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/requirements/business-rules.md | Aturan bisnis | BR, decision table, state transition | docs/requirements/SKPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/requirements/acceptance-criteria.md | Kriteria penerimaan | kriteria dan metode verifikasi | docs/requirements/SKPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/design/DPPL.md | Dokumen induk desain aktif | arsitektur dan rancangan | docs/design/DPPL.md | CANONICAL |
| docs/design/architecture.md | Arsitektur | komponen, batas kepercayaan, dependensi | docs/design/DPPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/design/component-design.md | Komponen | modul web, API, gateway, Edge Functions | docs/design/DPPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/design/database-design.md | Basis data | tabel, constraint, migrasi, RLS, trigger, RPC | docs/design/DPPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/design/api-contract.md | API | endpoint, skema, error, RPC, Edge Functions | docs/design/DPPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/design/process-design.md | Proses | tugas, PDF, RAG, rekomendasi, state | docs/design/DPPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/design/security-design.md | Keamanan | auth, RLS, CSRF, secret dan rate limit | docs/design/DPPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/design/ui-design.md | UI | komponen, responsif, aksesibilitas, i18n | docs/design/DPPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/design/error-handling.md | Error handling | kode galat, pemulihan, log dan retry | docs/design/DPPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/design/deployment-design.md | Deployment | profil lokal/cloud, env, migrasi, rollback | docs/design/DPPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/diagrams/database/erd-logical.md | ERD logis aktif sebagai rujukan | model data konseptual | docs/diagrams/database/erd-logical.md | KEEP — LOKASI DIPERTAHANKAN |
| docs/diagrams/database/erd-physical.md | ERD fisik aktif sebagai rujukan | tabel dan relasi fisik | docs/diagrams/database/erd-physical.md | KEEP — LOKASI DIPERTAHANKAN |
| docs/diagrams/architecture/system-architecture.md | Diagram arsitektur aktif sebagai rujukan | konteks komponen | docs/diagrams/architecture/system-architecture.md | KEEP — LOKASI DIPERTAHANKAN |
| docs/diagrams/activity/document-and-task-lifecycles.md | Diagram aktivitas aktif sebagai rujukan | siklus dokumen dan tugas | docs/diagrams/activity/document-and-task-lifecycles.md | KEEP — LOKASI DIPERTAHANKAN |
| docs/diagrams/sequence/core-flows.md | Diagram sequence aktif sebagai rujukan | alur inti | docs/diagrams/sequence/core-flows.md | KEEP — LOKASI DIPERTAHANKAN |
| docs/diagrams/deployment/deployment-diagram.md | Diagram deployment aktif sebagai rujukan | topologi penerapan | docs/diagrams/deployment/deployment-diagram.md | KEEP — LOKASI DIPERTAHANKAN |
| docs/diagrams/use-case/use-case-diagram.md | Diagram use case aktif sebagai rujukan | aktor dan use case | docs/diagrams/use-case/use-case-diagram.md | KEEP — LOKASI DIPERTAHANKAN |
| docs/testing/DUPL.md | DUPL induk | strategi, kasus, hasil, traceability | docs/testing/DUPL.md | CANONICAL |
| docs/testing/test-plan.md | Rencana uji | lingkungan, kategori, entry/exit | docs/testing/DUPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/testing/test-case.md | Katalog kasus | ID suite, langkah dan hasil historis | docs/testing/DUPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/testing/traceability-matrix.md | RTM | kebutuhan ke desain, implementasi, test | docs/testing/DUPL.md | KEEP — SUPPORTING (konsolidasi tidak diklaim) |
| docs/qa/DUPL_PahaMIn_INTERCORP.md | DUPL historis GL03 | format dan hasil v1.2/v1.3 | docs/qa/ (DUPL aktif: docs/testing/DUPL.md) | KEEP — HISTORICAL |
| docs/qa/RTM_PahaMIn.md | RTM historis | pemetaan sebelum konsolidasi | docs/qa/ (RTM aktif: docs/testing/traceability-matrix.md) | KEEP — HISTORICAL |
| docs/qa/README.md | Indeks QA historis | daftar dan navigasi artefak QA | docs/qa/ (lokasi historis dipertahankan) | KEEP — HISTORICAL |
| docs/qa/sprint-0-spesifikasi-dan-audit.md | Laporan QA sprint historis | audit spesifikasi | docs/qa/ (lokasi historis dipertahankan) | KEEP — HISTORICAL |
| docs/qa/sprint-1-auth-db-matriks-backend.md | Laporan QA sprint historis | auth, DB dan matriks | docs/qa/ (lokasi historis dipertahankan) | KEEP — HISTORICAL |
| docs/qa/sprint-2-integrasi-rag-e2e.md | Laporan QA sprint historis | integrasi RAG dan E2E | docs/qa/ (lokasi historis dipertahankan; DUPL aktif terpisah) | KEEP — HISTORICAL |
| docs/qa/sprint-3-rencana-uat-keamanan.md | Rencana UAT historis | UAT dan keamanan | docs/qa/ (lokasi historis dipertahankan; F01 aktif terpisah) | KEEP — HISTORICAL |
| docs/qa/AUTH_BACKEND_STATUS.md | Status modul historis | auth dan backend | docs/qa/ (lokasi historis dipertahankan) | KEEP — HISTORICAL |
| docs/qa/DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md | Catatan perubahan | tugas dan matriks | SKPL/DPPL; sumber dipertahankan | PRESERVE |
| docs/qa/AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md | Audit integrasi historis | keputusan dan integrasi lama | docs/qa/ (lokasi historis dipertahankan) | KEEP — HISTORICAL |
| docs/qa/CODE_REVIEW_DAN_REFACTORING.md | Code review historis | temuan refactor | docs/qa/ (lokasi historis dipertahankan) | KEEP — HISTORICAL |
| docs/qa/LAPORAN_OO_METRIC.md | Metrik kualitas historis | kompleksitas dan metrik OO | docs/qa/ (lokasi historis dipertahankan; DUPL tidak mengganti bukti sumber) | KEEP — HISTORICAL |
| docs/audit/repository-documentation-audit.md | Audit dokumentasi | struktur dan konsistensi dokumen | inventaris ini | PRESERVE |
| docs/audit/repository-structure-audit.md | Audit struktur repo | laporan struktur | inventaris ini | PRESERVE |
| docs/audit/editorial-language-audit.md | Audit editorial | temuan bahasa dan editorial | inventaris ini | PRESERVE |
| docs/audit/post-editorial-integrity-audit.md | Audit integritas | validasi pasca-editorial | inventaris ini | PRESERVE |
| docs/audit/comprehensive-project-audit.md | Audit proyek | pemeriksaan proyek | inventaris ini | PRESERVE |
| docs/audit/audit-findings-review.md | Review audit | review temuan | inventaris ini | PRESERVE |
| docs/audit/DOC-STAGE5-MODULAR-AND-MANUAL-001.md | Laporan audit Stage 5 | konsolidasi modular dan cakupan manual | inventaris ini | PRESERVE |
| docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md | SKPL historis/superseded | baseline requirement v2.0 | docs/spesifikasi/; sumber dipertahankan | KEEP — HISTORICAL |
| docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md | SKPL historis/superseded | baseline requirement v1.4 | docs/spesifikasi/; sumber dipertahankan | KEEP — HISTORICAL |
| docs/spesifikasi/project-requirements.md | Kebutuhan awal historis/superseded | requirement proyek | docs/requirements/SKPL.md | KEEP — HISTORICAL |
| docs/perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md | DPPL historis/superseded | desain baseline v2.0 | docs/perancangan/; sumber dipertahankan | KEEP — HISTORICAL |
| docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md | DPPL historis/superseded | desain baseline v1.4 | docs/perancangan/; sumber dipertahankan | KEEP — HISTORICAL |
| docs/perancangan/Class_Diagram_PahaMIn.md | Diagram kelas | model kelas | docs/design/DPPL.md | KEEP — HISTORICAL (sumber dipertahankan) |
| docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md | Model proses/navigasi | DFD, PSPEC dan navigasi | docs/design/DPPL.md dan SKPL | KEEP — HISTORICAL (sumber dipertahankan) |
| docs/panduan/USER_MANUAL.md | Satu-satunya User Manual canonical aktif | prosedur pengguna dan administrator | docs/panduan/USER_MANUAL.md | KEEP — CANONICAL |
| docs/README.md | Indeks navigasi utama `docs/` | peta dokumen canonical, supporting, historis, dan superseded | docs/README.md | KEEP — CANONICAL |
| docs/prompts/* | Prompt peran agen AI (`8` berkas) | instruksi peran pengembangan & dokumentasi | docs/prompts/ | KEEP — SUPPORTING |
| docs/user-manual/MANUAL-PENGGUNA.md | Pointer manual superseded | tautan kompatibilitas ke satu-satunya manual canonical | docs/panduan/USER_MANUAL.md | KEEP — REDIRECT / SUPERSEDED |
| docs/user-manual/assets/* | Salinan aset PNG manual lama (`8` berkas) | klon persis `HEAD:docs/panduan/assets/*`; `0` referensi aktif | docs/panduan/assets/ | DELETED — DISETUJUI PEMILIK (2026-12-31; pointer `MANUAL-PENGGUNA.md` dipertahankan) |
| docs/arsip/* | Dokumen arsip historis | baseline dan bahan historis | docs/arsip/ | KEEP — HISTORICAL |
| docs/governance/* | Governance | editorial, versioning, release, change management | tetap sebagai kebijakan pengatur | PRESERVE |
| docs/decisions/architecture-decision-records/* | ADR | keputusan aktual atau proposed | DPPL; ADR sumber tetap | PRESERVE |
| docs/panduan/* | Panduan | runbook, acuan desain, prompt, standar | lokasi saat ini | PRESERVE |
| docs/design-reference/* | Acuan UI aktif dan aset rujukan | brief dan ekspor desain | docs/design-reference/ (lokasi dipertahankan sesuai keputusan pemilik) | KEEP — CANONICAL REFERENCE |

Keputusan pemilik menegaskan bahwa `docs/spesifikasi/` dan `docs/perancangan/` adalah lokasi historis yang dipertahankan; sumber terkait canonical berada di `docs/requirements/` dan `docs/design/`. `docs/arsip/` tetap menjadi lokasi arsip historis. `docs/qa/` tetap menjadi lokasi bukti QA historis.

## 2. Snapshot baseline historis — 2026-12-29

Bagian ini merekam kondisi pada snapshot inspeksi 2026-12-29 dan bukan baseline terkini. Saat snapshot tersebut, branch `main` berada di `10e7d5d8a2fd1972d435f212adecf8160949afe6`. Tag aplikasi `v2.0.0` menunjuk commit `c8a3011e3b527819b2b79b4af002d799e31db103`. Catatan di bawah merekam perbandingan pada snapshot itu; jangan dibaca sebagai jumlah commit atau keadaan branch saat ini.

| Commit | Dampak |
|---|---|
| 7c08c88 | Memindahkan classify-task dan komponen settings; path internal berubah tanpa perubahan perilaku yang dinyatakan |
| 36f7198 | Standardisasi editorial, audit integritas dan laporan struktur dokumentasi |
| f164186 | Sinkronisasi release baseline, requirements dan QA docs |
| dbecbdb | Pembaruan UI Ruang Paham: composer mobile bergaya Gemini dan kartu dokumen yang dapat diciutkan; menambah definisi test statis |
| 10e7d5d | Koreksi DUPL Stage 4A.1 dan pembaruan dokumen modular/manual Stage 5 |

Pada snapshot historis ini, rangkaian commit setelah tag tidak mengubah API atau database. Selain refactor frontend dan perubahan dokumentasi, `dbecbdb` memperbarui interaksi UI Ruang Paham pada perangkat mobile dan perilaku kartu dokumen. Baseline inspeksi historis adalah `10e7d5d8...`; ini bukan HEAD terkini.

### Pemetaan domain perubahan setelah tag

| Domain | Perubahan yang ditemukan di v2.0.0..main | Dampak dokumentasi |
|---|---|---|
| Requirements | Tidak ada ID requirement baru pada lima commit pasca-tag | ID requirement dipertahankan; tidak ada requirement baru yang dikarang |
| Arsitektur | `classify-task` dipindah ke `tasks`; komponen settings dikonsolidasikan | DPPL mencatat path implementasi aktual; perubahan UI tetap pada batas frontend |
| Database | Tidak ada migration atau perubahan skema pasca-tag | Desain database tetap merujuk skema terdokumentasi; tidak ada klaim verifikasi live baru |
| API contracts | Tidak ada endpoint/response baru pasca-tag | `POST /tasks/confirm` tetap tidak didefinisikan di FastAPI; perilaku live tetap belum diverifikasi |
| Security | Tidak ada perubahan kontrol keamanan pasca-tag | Status kontrol dan gap tetap sesuai bukti terdokumentasi |
| User-facing functionality | `dbecbdb` memperbarui composer mobile dan kartu dokumen pada Ruang Paham | Manual kanonis mencakup rute dan prosedur terkait; tidak menyatakan seluruh prosedur telah diuji live |
| Test cases | Pada snapshot `a5fa008` setelah F05, sumber DUPL/test-case mencatat 224 definisi statis pada 45 berkas dan eksekusi otomatis unit/mock 224/224 PASS (2026-12-30). Snapshot F02 sebelumnya mencatat 212 definisi statis dan eksekusi 212/212 PASS (`01720eb`); hasil 209/209 adalah hasil historis 2026-12-27 (`f1641865...`). Angka-angka ini berasal dari snapshot berbeda. | Bukti terdokumentasi di `docs/testing/test-case.md` dan `docs/testing/DUPL.md`; bukan uji baru pada inventaris ini dan bukan hasil live Supabase/UAT. |

### Rekonsiliasi angka pengujian terdokumentasi

- **224 definisi statis:** inventaris definisi pada 45 berkas di snapshot F05, sebagaimana dijelaskan pada `docs/testing/test-case.md` dan `docs/testing/DUPL.md`.
- **224/224 PASS:** jumlah eksekusi otomatis unit/mock yang dilaporkan untuk snapshot F05 pada 2026-12-30. Tidak membuktikan integrasi live Supabase atau UAT; F01 tetap OPEN / NOT RUN.
- **212 definisi statis dan 212/212 PASS:** snapshot F02 terdahulu di `01720eb`, bukan hitungan aktif setelah F05.
- **209/209 PASS:** hasil historis 2026-12-27 pada `f1641865...`, bukan hasil F05 terkini.

Angka-angka di atas dipertahankan sesuai sumber dokumentasi; inventaris ini tidak menjalankan ulang test. Klaim `214/214` dari DOCX tetap UNVERIFIED sebagaimana dicatat sumber DUPL dan tidak dipakai sebagai hasil.

## 3. Status perlindungan

Dua dokumen audit yang untracked sebelum pekerjaan tetap tidak disentuh: docs/audit/audit-findings-review.md dan docs/audit/comprehensive-project-audit.md. Dokumen historis tetap disimpan untuk jejak audit. Tidak ada file lama yang dipindahkan atau dihapus; pemindahan fisik akan memutus sejumlah tautan historis dan tidak diperlukan untuk validasi konsolidasi.
