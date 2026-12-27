# Laporan Audit Bahasa dan Kualitas Editorial Dokumentasi PahaMIn

**ID Dokumen:** `AUD-EDT-001`  
**Versi Dokumen:** `1.0.0`  
**Sumber:** `pahamin-main(1).zip`  
**Tanggal Pemeriksaan:** `2026-12-27`  
**Cakupan:** `90` berkas Markdown di bawah `docs/` *(pada snapshot pemeriksaan awal)*  
**Status:** `Approved` *(Laporan Audit Editorial Awal; acuan penetapan [Kebijakan Bahasa dan Standar Editorial (`GOV-EDT-001`)](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md))*

---

## 1. Ringkasan Eksekutif

Secara umum, bahasa dokumentasi PahaMIn sudah mengarah pada dokumentasi rekayasa perangkat lunak yang formal, teknis, dan cukup terstruktur. Dokumen kebutuhan, desain, keputusan arsitektur, pengujian, tata kelola, dan panduan telah memiliki pembagian fungsi yang jelas.

Namun, gaya editorial belum sepenuhnya seragam. Temuan utama bukan penggunaan bahasa percakapan yang dominan, melainkan:

1. Campuran bahasa Indonesia dan Inggris pada judul, label tabel, metadata, dan narasi.
2. Penggunaan ampersand (`&`) yang sangat sering, termasuk pada kalimat naratif.
3. Status dokumen dan status keputusan yang memakai istilah Inggris tanpa legenda atau kebijakan pemakaian yang seragam.
4. Istilah teknis yang kadang diterjemahkan, kadang dipertahankan, tanpa aturan kemunculan pertama.
5. Sejumlah judul dan label tabel yang dapat dibuat lebih alami dalam bahasa Indonesia formal.
6. Perlu pemisahan yang konsisten antara bahasa editorial dan identifier teknis yang memang tidak boleh diterjemahkan.

**Penilaian umum:** Baik sebagai fondasi dokumentasi teknis. Sebelum dinyatakan final, diperlukan standardisasi editorial lintas dokumen dan proofreading terarah pada bagian naratif. Audit ini tidak mengubah isi dokumen dan tidak menyatakan bahwa seluruh 90 berkas telah diperiksa kata demi kata.

## 2. Metode dan Batas Audit

Pemeriksaan dilakukan terhadap seluruh 90 berkas Markdown yang ditemukan di `docs/`, dengan total sekitar 919,642 karakter teks. Pemeriksaan mencakup:

- Inventarisasi seluruh file Markdown.
- Pemindaian pola campuran bahasa, label status, ampersand, dan istilah teknis.
- Penelaahan manual terhadap contoh dari dokumen kebutuhan, desain, pengujian, governance, panduan pengguna, ADR, dan laporan audit.
- Penyusunan rekomendasi editorial yang tidak mengubah kontrak teknis.

Batasan:
- Ini bukan pemeriksaan hukum, validasi kebenaran teknis, atau audit kesesuaian isi terhadap kode.
- Belum dilakukan proofreading baris demi baris terhadap seluruh teks 90 file.
- Dokumen arsip diperlakukan sebagai catatan historis; jangan menyuntingnya untuk menyamakan gaya dengan dokumen aktif kecuali ada kebutuhan koreksi arsip yang jelas.
- Identifier seperti `FR-TASK-01`, nama kolom, endpoint, enum, nama fungsi, konfigurasi, kode status HTTP, dan nama produk tidak boleh diterjemahkan atau diubah hanya demi konsistensi bahasa.

## 3. Temuan Editorial

### E-01 — Campuran Bahasa Indonesia dan Inggris pada judul serta label

**Prioritas:** Major  
**Lokasi contoh:**
- `docs/requirements/business-rules.md`
- `docs/testing/DUPL.md`
- `docs/design/deployment-design.md`
- `docs/panduan/USER_MANUAL.md`
- `docs/audit/repository-documentation-audit.md`

Beberapa judul atau label menggabungkan bahasa Indonesia dan Inggris dalam satu struktur, misalnya:
- `Rekayasa Aturan Bisnis PahaMIn (Business Rules)`
- `Perancangan Deployment & Operasi (Deployment Design)`
- `Functional Description of the Software`
- `Functional Requirements`
- `Introductory Manual`
- `Documentation Inventory`
- `Missing Documentation`

Penggunaan istilah Inggris tidak salah jika merupakan istilah standar atau nama artefak. Namun, struktur judul dan label sebaiknya konsisten.

**Rekomendasi:**
- Gunakan bahasa Indonesia sebagai judul utama.
- Cantumkan istilah Inggris dalam kurung saat pertama kali diperkenalkan atau jika diperlukan untuk pemetaan standar.
- Untuk label tabel dan heading berulang, gunakan satu padanan yang sama.

Contoh:
- `Functional Description of the Software` → `Deskripsi Fungsional Perangkat Lunak`.
- `Documentation Inventory` → `Inventaris Dokumentasi`.
- `Missing Documentation` → `Dokumentasi yang Belum Tersedia`.
- `Introductory Manual` → `Panduan Pengantar`.

### E-02 — Ampersand (`&`) terlalu dominan dalam narasi

**Prioritas:** Minor–Major, bergantung konteks  
**Lokasi contoh:**
- `docs/audit/repository-documentation-audit.md`
- `docs/panduan/USER_MANUAL.md`
- `docs/design/deployment-design.md`
- `docs/governance/DOCUMENTATION_VERSIONING_POLICY.md`
- Judul sejumlah ADR dan dokumen desain.

Pemindaian menemukan penggunaan pola ` & ` yang sangat sering. Banyak di antaranya berada pada judul, tabel, nama kategori, atau ringkasan teknis. Penggunaan pada tabel yang padat masih dapat diterima, tetapi dalam kalimat naratif sebaiknya diganti dengan kata `dan`.

Contoh:
- `ketergantungan & toleransi kegagalan` → `ketergantungan dan toleransi kegagalan`.
- `Backup, Rollback & Pemulihan Insiden` → `Pencadangan, Rollback, dan Pemulihan Insiden`.
- `Pengaturan, Notifikasi Aktif, & Bantuan` → `Pengaturan, Notifikasi Aktif, dan Bantuan`.

**Aturan:** Pertahankan `&` hanya pada nama resmi, identifier, atau label ringkas yang memang ditetapkan. Dalam paragraf, gunakan `dan`.

### E-03 — Status dan metadata berbahasa Inggris belum memiliki aturan editorial terpadu

**Prioritas:** Major  
**Lokasi contoh:**
- `docs/governance/DOCUMENTATION_VERSIONING_POLICY.md`
- `docs/decisions/architecture-decision-records/ADR-01-crud-and-ai-gateway.md` hingga ADR lainnya
- `docs/audit/repository-documentation-audit.md`
- `docs/testing/DUPL.md`
- `docs/testing/traceability-matrix.md`

Contoh label yang digunakan antara lain `Draft`, `Approved`, `Accepted`, `Proposed`, `Existing`, `Missing`, `Pending`, `Blocked`, `PASS`, `FAIL`, `PARTIAL`, dan `NOT VERIFIED`.

Sebagian label adalah status teknis atau status keputusan yang berguna untuk konsistensi lintas alat. Masalahnya bukan bahwa label tersebut berbahasa Inggris, tetapi belum tampak satu aturan yang membedakan label baku dari narasi biasa.

**Rekomendasi:**
- Tentukan satu bahasa untuk narasi status.
- Jika status harus tetap dalam bahasa Inggris karena menjadi nilai enum, tetapkan daftar status resmi dan legenda.
- Jangan mengganti nilai status yang dipakai oleh pipeline, skrip, atau proses rilis tanpa memeriksa dependensinya.

Padanan editorial yang dapat digunakan untuk narasi:
| Istilah | Padanan naratif |
|---|---|
| Draft | Draf |
| In Review | Dalam Peninjauan |
| Approved | Disetujui |
| Accepted | Diterima |
| Proposed | Diusulkan |
| Existing | Sudah Ada |
| Missing | Belum Tersedia |
| Pending Verification | Menunggu Verifikasi |
| Blocked | Terhambat |
| Not Verified | Belum Diverifikasi |
| Partial | Sebagian |
| Pass | Lulus |
| Fail | Gagal |

### E-04 — Istilah teknis perlu memiliki aturan kemunculan pertama

**Prioritas:** Major  
**Lokasi contoh:** seluruh dokumen aktif, terutama `docs/requirements/`, `docs/design/`, `docs/testing/`, dan `docs/panduan/`.

Dokumentasi menggunakan istilah seperti *deployment*, *rollback*, *polling*, *gateway*, *traceability*, *embedding*, *chunking*, *rate limiter*, *fallback*, *optimistic locking*, *Human-in-the-Loop*, dan *End-User Manual*.

Istilah tersebut lazim dalam rekayasa perangkat lunak. Tidak perlu diterjemahkan secara paksa jika terjemahan justru mengaburkan makna. Akan tetapi, pembaca nonspesialis perlu mendapat penjelasan singkat pada kemunculan pertama.

**Rekomendasi pola:**
- `keterlacakan kebutuhan (requirement traceability)`
- `penerapan sistem (deployment)`
- `pemulihan ke versi sebelumnya (rollback)`
- `pemrosesan asinkron (asynchronous processing)`
- `penguncian optimistis (optimistic locking)`
- `keterlibatan manusia dalam proses (Human-in-the-Loop)`

Setelah istilah diperkenalkan, gunakan satu bentuk yang sama di seluruh dokumen.

### E-05 — Beberapa heading dan label dapat dibuat lebih alami

**Prioritas:** Minor  
**Lokasi contoh:**
- `docs/requirements/business-rules.md`
- `docs/testing/DUPL.md`
- `docs/panduan/USER_MANUAL.md`
- `docs/audit/repository-documentation-audit.md`

Contoh penyuntingan editorial:
| Bentuk saat ini | Usulan |
|---|---|
| `Documentation Inventory` | `Inventaris Dokumentasi` |
| `Missing Documentation` | `Dokumentasi yang Belum Tersedia` |
| `Functional Description of the Software` | `Deskripsi Fungsional Perangkat Lunak` |
| `Introductory Manual` | `Panduan Pengantar` |
| `Deployment & Operasi` | `Penerapan Sistem dan Operasi` |
| `Backup, Rollback & Pemulihan Insiden` | `Pencadangan, Rollback, dan Pemulihan Insiden` |
| `Defect Log` | `Catatan Cacat` atau `Log Defect` (pilih satu dan tetapkan) |

Usulan ini merupakan perbaikan gaya, bukan koreksi terhadap makna teknis.

### E-06 — Perlu standardisasi istilah Indonesia teknis

**Prioritas:** Minor  
**Rekomendasi glosarium:**

| Gunakan secara konsisten | Hindari variasi tanpa alasan |
|---|---|
| basis data | database (dalam narasi Indonesia) |
| antarmuka pengguna | interface / user interface tanpa konteks |
| kebutuhan fungsional | functional requirement sebagai narasi |
| kebutuhan nonfungsional | non-functional requirement sebagai narasi |
| kasus penggunaan | use case sebagai narasi, kecuali istilah ID/judul baku |
| aturan bisnis | business rule sebagai narasi |
| kriteria penerimaan | acceptance criteria sebagai narasi |
| keterlacakan | traceability sebagai narasi |
| pengujian | testing sebagai narasi |
| pencadangan | backup sebagai narasi |
| penerapan sistem | deployment sebagai narasi |

Istilah teknis Inggris tetap boleh dicantumkan pada kemunculan pertama atau ketika merujuk langsung pada nama fitur, library, standar, protokol, atau artefak.

## 4. Pedoman Bahasa yang Disarankan

### 4.1 Bahasa utama
Gunakan bahasa Indonesia formal sesuai kaidah Ejaan Bahasa Indonesia yang Disempurnakan (EYD). Hindari bahasa percakapan, ungkapan promosi, dan kalimat yang terlalu retoris.

### 4.2 Istilah teknis
Pertahankan istilah Inggris yang merupakan nama resmi teknologi, protokol, library, framework, API, pola arsitektur, atau istilah yang tidak memiliki padanan Indonesia yang setara. Jelaskan istilah yang berpotensi tidak dipahami pembaca pada kemunculan pertama.

### 4.3 Kalimat persyaratan
Persyaratan harus:
- memiliki satu makna utama;
- menyebut aktor atau komponen yang bertanggung jawab;
- menyebut kondisi pemicu jika relevan;
- menyebut perilaku atau hasil yang diharapkan;
- dapat diverifikasi atau diuji;
- menghindari kata subjektif seperti `cepat`, `mudah`, `optimal`, dan `aman` tanpa ukuran atau kriteria.

### 4.4 Kalimat desain
Dokumen desain boleh lebih teknis dan deskriptif, tetapi harus membedakan keputusan yang sudah diterima, keputusan yang diusulkan, dan kondisi implementasi aktual.

### 4.5 Dokumen pengujian
Gunakan kalimat faktual. Bedakan secara tegas antara:
- direncanakan untuk diuji;
- sudah diuji;
- lulus;
- gagal;
- belum diverifikasi;
- terhambat;
- hanya diuji dengan mock atau simulasi.

Jangan mengubah status pengujian demi memperindah bahasa.

### 4.6 Dokumen panduan pengguna
Gunakan bahasa yang lebih sederhana daripada SKPL/DPPL. Pertahankan nama tombol, menu, halaman, dan label UI sesuai teks aktual pada aplikasi.

## 5. Rekomendasi Berdasarkan Jenis Dokumen

| Jenis dokumen | Gaya bahasa yang disarankan |
|---|---|
| SKPL dan requirements | Normatif, spesifik, tidak ambigu, dapat diuji |
| Business rules | Kondisi dan konsekuensi dinyatakan eksplisit |
| Use case | Prosedural, berurutan, konsisten antara aktor dan sistem |
| DPPL dan design | Teknis, deskriptif, konsisten dengan arsitektur |
| ADR | Analitis; pisahkan konteks, opsi, keputusan, konsekuensi |
| API contract | Presisi; jangan menerjemahkan identifier dan nama field |
| RTM | Ringkas, faktual, dapat ditelusuri |
| DUPL/test plan/test case | Objektif, terukur, berbasis bukti |
| Governance | Normatif, konsisten, tidak membuka interpretasi ganda |
| User manual | Sederhana, instruksional, sesuai UI aktual |
| Prompt AI | Instruksi tegas, tidak saling bertentangan, prioritas aturan jelas |
| Arsip | Pertahankan konteks historis; jangan diseragamkan secara retroaktif |

## 6. Inventaris File yang Masuk Cakupan

Ditemukan **87 file nonarsip** dan **3 file arsip**.

### 6.1 Dokumen nonarsip
- `docs/audit/repository-documentation-audit.md`
- `docs/decisions/architecture-decision-records/ADR-01-crud-and-ai-gateway.md`
- `docs/decisions/architecture-decision-records/ADR-02-rls-user-jwt-and-no-service-key.md`
- `docs/decisions/architecture-decision-records/ADR-03-upload-receipt-and-binary-validation.md`
- `docs/decisions/architecture-decision-records/ADR-04-404-anti-enumeration.md`
- `docs/decisions/architecture-decision-records/ADR-05-async-pdf-processing-and-polling.md`
- `docs/decisions/architecture-decision-records/ADR-06-zustand-stores-and-ssr-session.md`
- `docs/decisions/architecture-decision-records/ADR-07-ai-provider-abstraction-and-deployment.md`
- `docs/decisions/architecture-decision-records/ADR-08-admin-panel-isolation.md`
- `docs/decisions/architecture-decision-records/ADR-09-optimistic-locking-and-dag-guard.md`
- `docs/decisions/architecture-decision-records/ADR-10-pdf-state-guard-and-vector-identity.md`
- `docs/decisions/architecture-decision-records/ADR-11-rag-pipeline-and-hitl-ai-tasks.md`
- `docs/decisions/architecture-decision-records/ADR-12-self-delete-and-idempotent-notifications.md`
- `docs/decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md`
- `docs/decisions/architecture-decision-records/ADR-14-proposed-security-gateway-and-rate-limit-hardening.md`
- `docs/decisions/architecture-decision-records/ADR-15-proposed-accountability-audit-trails.md`
- `docs/decisions/architecture-decision-records/README.md`
- `docs/design-reference/design-brief.md`
- `docs/design-reference/figma-exports/README.md`
- `docs/design/DPPL.md`
- `docs/design/api-contract.md`
- `docs/design/architecture.md`
- `docs/design/component-design.md`
- `docs/design/database-design.md`
- `docs/design/deployment-design.md`
- `docs/design/error-handling.md`
- `docs/design/process-design.md`
- `docs/design/security-design.md`
- `docs/design/ui-design.md`
- `docs/diagrams/activity/document-and-task-lifecycles.md`
- `docs/diagrams/architecture/system-architecture.md`
- `docs/diagrams/database/erd-logical.md`
- `docs/diagrams/database/erd-physical.md`
- `docs/diagrams/deployment/deployment-diagram.md`
- `docs/diagrams/sequence/core-flows.md`
- `docs/diagrams/use-case/use-case-diagram.md`
- `docs/governance/CHANGE_MANAGEMENT_PROCEDURE.md`
- `docs/governance/DOCUMENTATION_REVIEW_CHECKLIST.md`
- `docs/governance/DOCUMENTATION_VERSIONING_POLICY.md`
- `docs/governance/RELEASE_BASELINE.md`
- `docs/governance/RELEASE_DOCUMENTATION_CHECKLIST.md`
- `docs/governance/TRACEABILITY_MAINTENANCE_GUIDELINES.md`
- `docs/panduan/KONSTRUKSI_SCM_DAN_CODE_STANDARD.md`
- `docs/panduan/Panduan_Persiapan_Tim_Proyek_PahaMIn.md`
- `docs/panduan/Panduan_Prompt_AI.md`
- `docs/panduan/README.md`
- `docs/panduan/RUNBOOK_LOKAL.md`
- `docs/panduan/UI_DESIGN_REFERENCE.md`
- `docs/panduan/USER_MANUAL.md`
- `docs/perancangan/Class_Diagram_PahaMIn.md`
- `docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md`
- `docs/perancangan/DPPL_PahaMIn_INTERCORP_v2.0.md`
- `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`
- `docs/prompts/ai-optimizer.md`
- `docs/prompts/api-designer.md`
- `docs/prompts/handoff-scaffolding.md`
- `docs/prompts/qa-tester.md`
- `docs/prompts/quality-checker.md`
- `docs/prompts/task-breakdown.md`
- `docs/prompts/the-documenter.md`
- `docs/prompts/the-fixer.md`
- `docs/qa/AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md`
- `docs/qa/AUTH_BACKEND_STATUS.md`
- `docs/qa/CODE_REVIEW_DAN_REFACTORING.md`
- `docs/qa/DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md`
- `docs/qa/DUPL_PahaMIn_INTERCORP.md`
- `docs/qa/LAPORAN_OO_METRIC.md`
- `docs/qa/README.md`
- `docs/qa/RTM_PahaMIn.md`
- `docs/qa/sprint-0-spesifikasi-dan-audit.md`
- `docs/qa/sprint-1-auth-db-matriks-backend.md`
- `docs/qa/sprint-2-integrasi-rag-e2e.md`
- `docs/qa/sprint-3-rencana-uat-keamanan.md`
- `docs/requirements/SKPL.md`
- `docs/requirements/acceptance-criteria.md`
- `docs/requirements/business-rules.md`
- `docs/requirements/functional-requirements.md`
- `docs/requirements/non-functional-requirements.md`
- `docs/requirements/system-scope.md`
- `docs/requirements/use-case-specification.md`
- `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md`
- `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v2.0.md`
- `docs/spesifikasi/project-requirements.md`
- `docs/testing/DUPL.md`
- `docs/testing/test-case.md`
- `docs/testing/test-plan.md`
- `docs/testing/traceability-matrix.md`

### 6.2 Dokumen arsip
- `docs/arsip/BACKEND_REQUIREMENTS.md`
- `docs/arsip/Laporan_Responsi_Progress_PahaMIn.md`
- `docs/arsip/PahaMIn_Asisten_Produktivitas_dan_Belajar_Mahasiswa.md`

## 7. Prioritas Tindak Lanjut

| Prioritas | Tindakan | Hasil yang diharapkan |
|---|---|---|
| P1 | Tetapkan kebijakan bahasa dan glosarium resmi | Satu acuan editorial untuk seluruh agent dan kontributor |
| P1 | Standarkan status dokumen dan status pengujian | Tidak ada ambiguitas antara status naratif dan enum |
| P2 | Sunting heading, label tabel, dan narasi yang menggunakan campuran bahasa | Bahasa lebih konsisten dan alami |
| P2 | Proofreading per file pada seluruh dokumen aktif | Ejaan, tanda baca, struktur kalimat, dan konsistensi istilah terverifikasi |
| P3 | Tandai dokumen historis dan dokumen yang dipindahkan | Tidak terjadi penyuntingan arsip yang tidak diperlukan |
| P3 | Tambahkan pemeriksaan editorial pada review PR | Ketidakkonsistenan tidak muncul kembali |

## 8. Aturan Perlindungan Konten Teknis

Penyunting atau AI agent tidak boleh mengubah hal-hal berikut hanya demi memperbaiki bahasa:

1. ID kebutuhan, aturan bisnis, use case, test case, ADR, dan keputusan desain.
2. Nama endpoint, HTTP method, parameter, payload, response, dan kode status.
3. Nama tabel, kolom, constraint, enum, RPC, trigger, fungsi, dan migration.
4. Nama environment variable, file, direktori, package, framework, dan library.
5. Angka batas, threshold, timeout, ukuran file, jumlah halaman, dan target performa.
6. Status implementasi, hasil pengujian, bukti, tanggal, versi, dan baseline rilis.
7. Makna normatif `MUST`, `SHOULD`, `MAY`, atau padanannya dalam kontrak.

Jika suatu kalimat tidak jelas secara teknis, buat temuan klarifikasi terpisah. Jangan menebak maksud penulis dan jangan mengubah spesifikasi tanpa persetujuan pemilik dokumen.

## 9. Kesimpulan

Bahasa dokumentasi PahaMIn telah memiliki fondasi formal dan teknis yang baik. Pekerjaan utama yang tersisa adalah menyatukan gaya editorial, bukan mengganti seluruh istilah Inggris atau menulis ulang semua dokumen.

Standar akhir yang direkomendasikan:

> Bahasa Indonesia formal menjadi bahasa utama. Istilah teknis Inggris dipertahankan bila merupakan istilah baku atau nama resmi, dijelaskan pada kemunculan pertama bila diperlukan, lalu digunakan secara konsisten. Seluruh persyaratan, keputusan, kontrak, dan hasil pengujian harus tetap akurat serta dapat ditelusuri.

Laporan ini merupakan hasil audit editorial awal berdasarkan arsip yang diunggah. Laporan ini tidak menyatakan seluruh 90 dokumen telah menjalani proofreading baris demi baris dan tidak mengesahkan kebenaran teknis isi dokumen.
