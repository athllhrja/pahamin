# Inventaris dan Pemetaan Dokumentasi PahaMIn

Tanggal audit: 2026-12-28  
Baseline: branch main, HEAD f164186; tag v2.0.0 pada c8a3011  
Dokumen sumber tidak dihapus atau dipindahkan dalam audit ini.

## 1. Inventaris sumber dan tindakan

| Existing File | Document Type | Content | Target Document | Action |
|---|---|---|---|---|
| docs/requirements/SKPL.md | Dokumen induk kebutuhan | metadata, konteks, ruang lingkup, konsolidasi | docs/requirements/SKPL.md | MERGE |
| docs/requirements/system-scope.md | Ruang lingkup | tujuan, asumsi, batasan dan aktor | docs/requirements/SKPL.md | MERGE |
| docs/requirements/functional-requirements.md | Requirement fungsional | 87 FR dan status realisasi | docs/requirements/SKPL.md | MERGE |
| docs/requirements/non-functional-requirements.md | Requirement nonfungsional | 54 NFR dan target ukur | docs/requirements/SKPL.md | MERGE |
| docs/requirements/use-case-specification.md | Use case | UC-01..UC-22 | docs/requirements/SKPL.md | MERGE |
| docs/requirements/business-rules.md | Aturan bisnis | BR, decision table, state transition | docs/requirements/SKPL.md | MERGE |
| docs/requirements/acceptance-criteria.md | Kriteria penerimaan | kriteria dan metode verifikasi | docs/requirements/SKPL.md | MERGE |
| docs/design/DPPL.md | Dokumen induk desain | arsitektur dan rancangan terkonsolidasi | docs/design/DPPL.md | MERGE |
| docs/design/architecture.md | Arsitektur | komponen, batas kepercayaan, dependensi | docs/design/DPPL.md | MERGE |
| docs/design/component-design.md | Komponen | modul web, API, gateway, Edge Functions | docs/design/DPPL.md | MERGE |
| docs/design/database-design.md | Basis data | tabel, constraint, migrasi, RLS, trigger, RPC | docs/design/DPPL.md | MERGE |
| docs/design/api-contract.md | API | endpoint, skema, error, RPC, Edge Functions | docs/design/DPPL.md | MERGE |
| docs/design/process-design.md | Proses | tugas, PDF, RAG, rekomendasi, state | docs/design/DPPL.md | MERGE |
| docs/design/security-design.md | Keamanan | auth, RLS, CSRF, secret dan rate limit | docs/design/DPPL.md | MERGE |
| docs/design/ui-design.md | UI | komponen, responsif, aksesibilitas, i18n | docs/design/DPPL.md | MERGE |
| docs/design/error-handling.md | Error handling | kode galat, pemulihan, log dan retry | docs/design/DPPL.md | MERGE |
| docs/design/deployment-design.md | Deployment | profil lokal/cloud, env, migrasi, rollback | docs/design/DPPL.md | MERGE |
| docs/diagrams/database/erd-logical.md | ERD logis | model data konseptual | docs/design/DPPL.md | MERGE |
| docs/diagrams/database/erd-physical.md | ERD fisik | tabel dan relasi fisik | docs/design/DPPL.md | MERGE |
| docs/diagrams/architecture/system-architecture.md | Diagram arsitektur | konteks komponen | docs/design/DPPL.md | MERGE |
| docs/diagrams/activity/document-and-task-lifecycles.md | Diagram aktivitas | siklus dokumen dan tugas | docs/design/DPPL.md | MERGE |
| docs/diagrams/sequence/core-flows.md | Diagram sequence | alur inti | docs/design/DPPL.md | MERGE |
| docs/diagrams/deployment/deployment-diagram.md | Diagram deployment | topologi penerapan | docs/design/DPPL.md | MERGE |
| docs/diagrams/use-case/use-case-diagram.md | Diagram use case | aktor dan use case | docs/design/DPPL.md | MERGE |
| docs/testing/DUPL.md | DUPL induk | strategi, kasus, hasil, traceability | docs/testing/DUPL.md | MERGE |
| docs/testing/test-plan.md | Rencana uji | lingkungan, kategori, entry/exit | docs/testing/DUPL.md | MERGE |
| docs/testing/test-case.md | Katalog kasus | ID suite, langkah dan hasil historis | docs/testing/DUPL.md | MERGE |
| docs/testing/traceability-matrix.md | RTM | kebutuhan ke desain, implementasi, test | docs/testing/DUPL.md | MERGE |
| docs/qa/DUPL_PahaMIn_INTERCORP.md | DUPL historis GL03 | format dan hasil v1.2/v1.3 | docs/testing/DUPL.md; sumber dipertahankan | PRESERVE |
| docs/qa/RTM_PahaMIn.md | RTM lama | pemetaan sebelum konsolidasi | docs/testing/DUPL.md; sumber dipertahankan | PRESERVE |
| docs/qa/README.md | Indeks QA | daftar dan navigasi artefak QA | docs/testing/DUPL.md; indeks sumber tetap | PRESERVE |
| docs/qa/sprint-0-spesifikasi-dan-audit.md | Laporan QA sprint | audit spesifikasi | arsip QA / DUPL bila bukti uji | REVIEW |
| docs/qa/sprint-1-auth-db-matriks-backend.md | Laporan QA sprint | auth, DB dan matriks | DUPL bila bukti uji | REVIEW |
| docs/qa/sprint-2-integrasi-rag-e2e.md | Laporan QA sprint | integrasi RAG dan E2E | docs/testing/DUPL.md | MERGE |
| docs/qa/sprint-3-rencana-uat-keamanan.md | Rencana UAT | UAT dan keamanan | docs/testing/DUPL.md | MERGE |
| docs/qa/AUTH_BACKEND_STATUS.md | Status modul | auth dan backend | DUPL untuk bukti; DPPL untuk desain | REVIEW |
| docs/qa/DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md | Catatan perubahan | tugas dan matriks | SKPL/DPPL; sumber dipertahankan | PRESERVE |
| docs/qa/AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md | Audit integrasi | keputusan dan integrasi lama | docs/arsip/; sumber dipertahankan | PRESERVE |
| docs/qa/CODE_REVIEW_DAN_REFACTORING.md | Code review | temuan refactor | docs/arsip/; sumber dipertahankan | PRESERVE |
| docs/qa/LAPORAN_OO_METRIC.md | Metrik kualitas | kompleksitas dan metrik OO | DUPL sebagai ringkasan; sumber dipertahankan | PRESERVE |
| docs/audit/repository-documentation-audit.md | Audit dokumentasi | struktur dan konsistensi dokumen | inventaris ini | PRESERVE |
| docs/audit/repository-structure-audit.md | Audit struktur repo | laporan struktur | inventaris ini | PRESERVE |
| docs/audit/editorial-language-audit.md | Audit editorial | temuan bahasa dan editorial | inventaris ini | PRESERVE |
| docs/audit/post-editorial-integrity-audit.md | Audit integritas | validasi pasca-editorial | inventaris ini | PRESERVE |
| docs/audit/comprehensive-project-audit.md | Audit proyek | pemeriksaan proyek | inventaris ini | PRESERVE |
| docs/audit/audit-findings-review.md | Review audit | review temuan | inventaris ini | PRESERVE |
| docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md | SKPL historis | baseline requirement v2.0 | docs/spesifikasi/; sumber lama tetap terlindungi | PRESERVE |
| docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md | SKPL historis | baseline requirement v1.4 | docs/spesifikasi/; sumber lama tetap terlindungi | PRESERVE |
| docs/spesifikasi/project-requirements.md | Kebutuhan awal | requirement proyek | docs/requirements/SKPL.md | PRESERVE |
| docs/perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md | DPPL historis | desain baseline v2.0 | docs/perancangan/; sumber lama tetap terlindungi | PRESERVE |
| docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md | DPPL historis | desain baseline v1.4 | docs/perancangan/; sumber lama tetap terlindungi | PRESERVE |
| docs/perancangan/Class_Diagram_PahaMIn.md | Diagram kelas | model kelas | docs/design/DPPL.md | MERGE |
| docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md | Model proses/navigasi | DFD, PSPEC dan navigasi | docs/design/DPPL.md dan SKPL | MERGE |
| docs/panduan/USER_MANUAL.md | Manual pengguna | penggunaan fitur | docs/user-manual/MANUAL-PENGGUNA.md | MERGE |
| docs/user-manual/MANUAL-PENGGUNA.md | Manual pengguna | salinan untuk lokasi target | docs/user-manual/MANUAL-PENGGUNA.md | PRESERVE |
| docs/arsip/* | Arsip | baseline dan bahan historis | docs/arsip/ | PRESERVE |
| docs/governance/* | Governance | editorial, versioning, release, change management | tetap sebagai kebijakan pengatur | PRESERVE |
| docs/decisions/architecture-decision-records/* | ADR | keputusan aktual atau proposed | DPPL; ADR sumber tetap | PRESERVE |
| docs/panduan/* | Panduan | runbook, acuan desain, prompt, standar | lokasi saat ini | PRESERVE |
| docs/design-reference/* | Acuan UI | brief dan ekspor desain | DPPL untuk relasi; aset tetap | PRESERVE |

Folder root spesifikasi/ dan perancangan/ tidak ditemukan. Sumber terkait berada di docs/spesifikasi/ dan docs/perancangan/.

## 2. Baseline perubahan

Branch main berada di f164186 dan tag v2.0.0 berada di c8a3011. Tiga commit setelah tag:

Catatan rekonsiliasi: tag lokal aktual yang diperiksa dengan Git menunjuk c8a3011. Commit rilis 37d39cf adalah leluhur tag; beberapa catatan CHANGELOG lama menyebut tag origin pada 37d39cf. Inventaris ini memakai target tag aktual dalam repository lokal sebagai baseline yang diminta.

| Commit | Dampak |
|---|---|
| 7c08c88 | Memindahkan classify-task dan komponen settings; path internal berubah tanpa perubahan perilaku yang dinyatakan |
| 36f7198 | Standardisasi editorial, audit integritas dan laporan struktur dokumentasi |
| f164186 | Sinkronisasi release baseline, requirements dan QA docs |

Tiga commit pasca-tag tidak mengubah API atau database. Refactor frontend memindahkan path internal; perubahan editorial dan release menata dokumentasi tanpa menambah kebutuhan produk. Perubahan API/database/security pada baseline v2.0.0 dijelaskan di dokumen induk SKPL, DPPL dan DUPL.

### Pemetaan domain perubahan setelah tag

| Domain | Perubahan yang ditemukan di v2.0.0..main | Dampak dokumentasi |
|---|---|---|
| Requirements | Tidak ada perubahan kebutuhan produk dalam tiga commit pasca-tag | ID requirement dipertahankan; tidak ada requirement baru |
| Arsitektur | classify-task dipindah ke tasks; komponen settings dikonsolidasikan | DPPL mencatat path implementasi sekarang dan batas frontend/backend yang sama |
| Database | Tidak ada perubahan migration atau skema pasca-tag | Desain database tetap merujuk skema baseline v2.0.0 |
| API contracts | Tidak ada perubahan endpoint/response pasca-tag | Kontrak tetap sesuai implementasi yang didokumentasikan; /tasks/confirm tetap Planned |
| Security | Tidak ada perubahan kontrol keamanan pasca-tag | Status kontrol dan gap tetap sesuai bukti terdokumentasi |
| User-facing functionality | Tidak ada fitur baru pada tiga commit; path internal dirapikan | Tidak mengubah cakupan fitur user-facing |
| Test cases | Test classify-task ikut dipindah; f164186 menyelaraskan referensi QA | DUPL memetakan suite dan menjaga hasil sebagai laporan historis |

## 3. Status perlindungan

Dua dokumen audit yang untracked sebelum pekerjaan tetap tidak disentuh: docs/audit/audit-findings-review.md dan docs/audit/comprehensive-project-audit.md. Dokumen historis tetap disimpan untuk jejak audit. Tidak ada file lama yang dipindahkan atau dihapus; pemindahan fisik akan memutus sejumlah tautan historis dan tidak diperlukan untuk validasi konsolidasi.
