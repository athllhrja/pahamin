# DOC-R05 Targeted Remediation

**ID Dokumen:** `AUD-DOC-R05-REMEDIATION-2026-12-31`
**Tanggal:** `2026-12-31`
**Versi Dokumen:** `1.0.0`
**Status:** `Draft`
**Baseline:** `main` @ `6699c04de942fadf8a75d17b2964f71eac03c0ed`, dengan perubahan lokal pra-audit.

## 1. Executive Summary

Koreksi terarah mencakup alur konfirmasi F05, klasifikasi P4-04, batas bukti DDL, katalog uji, serta register dan inventaris. F05 tetap 224/224 PASS pada eksekusi unit/mock 2026-12-30. F01 tetap OPEN / NOT RUN. Persetujuan ulang rencana uji dan verifikasi independen masih diperlukan. DOC-R05 dicatat RESOLVED-UNVERIFIED untuk koreksi dokumentasi yang telah diperiksa secara lokal.

## 2. Findings Reviewed

| Temuan | Hasil pemeriksaan |
|---|---|
| Alur F05 | Referensi proxy konfirmasi aktif pada dua dokumen desain dan backlog P4-04 dikoreksi. |
| P4-04 | ADR-13 Accepted Opsi A dan implementasi store mendukung reklasifikasi sebagai telah diimplementasikan, dengan batas unit test. |
| DDL | Sebelas migrasi lokal memuat 14 tabel public, 13 trigger setelah memperhitungkan penggantian, dan 21 nama fungsi unik dari 22 deklarasi. |
| Pengujian | DUPL `2–3` menjadi acuan katalog. F05 224/224 PASS pada 45 berkas, F01 OPEN / NOT RUN. |
| Tata kelola | XDOC-DOC-01 FIXED terbatas pada snapshot RTM. Keputusan keamanan yang ditunda tetap terbuka. |

## 3. Component and Error Handling Remediation

[ADR-13](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md) menetapkan Opsi A. [Rute tugas](../../web/app/api/tasks/) hanya menyediakan parse dan recommend. [task-draft-store.ts](../../web/lib/stores/task-draft-store.ts) memvalidasi draf dengan Zod dan memanggil addTask secara sekuensial. [matrix-store.ts](../../web/lib/stores/matrix-store.ts) memverifikasi konflik 23505 melalui pembacaan milik pengguna dan pencocokan atribut. Kegagalan parsial, pembatalan dan sinkronisasi tautan ditangani di store. Jalur konfirmasi tidak memanggil endpoint FastAPI. Persistensi Supabase live belum diuji dalam F01.

CMP-WEB-02 dan kondisi galat 4 diselaraskan. Rute lama disebut hanya sebagai riwayat keputusan. Gerbang tugas tetap memiliki batas waktu parse 20s dan recommend 45s serta perbedaan header terhadap gerbang AI yang sudah dicatat.

## 4. Business Rules and Database Consistency

P4-04 dipindahkan ke kelompok implementasi sesuai [SKPL](../requirements/SKPL.md) dan ADR-13. P4-01..03 tetap proposal. [Migrasi SQL](../../backend/supabase/migrations/) diperiksa secara statis terhadap [DPPL `3.3`](../design/DPPL.md) dan [database-design](../design/database-design.md).

- Struktur aktual dalam konteks ini berarti definisi hasil urutan migrasi lokal. RLS, policy dan grant harus dibaca menurut tabel dan relasinya. Klasifikasi fungsi mencakup 9 fungsi trigger, 3 helper dan 9 RPC.
- Tabel audit_admin dan trigger audit riwayat_aktivitas masih proposal ADR-15. Penegakan consent server AUD-03 juga belum diterapkan.
- Catatan katalog 2026-12-27 merupakan bukti historis terbatas. Hak efektif, eksposur RPC, dan katalog lingkungan target tetap NEEDS TECHNICAL CONFIRMATION. Uji transaksi dua akun seluruh 14 tabel tetap NOT RUN.
- [Skrip kueri](../../backend/supabase/queries/verifikasi_crud_dan_rls.sql) merujuk enam tabel awal serta fungsi terkait. Cakupan penuh belum terbukti. SQL tidak diubah.

## 5. Test Plan and Test Case Review

[test-plan.md](../testing/test-plan.md) berstatus Draft untuk peninjauan ulang. Persetujuan historis rilis v2.0.0 pada 2026-12-27 tetap dicatat. [test-case.md](../testing/test-case.md) diselaraskan dengan [DUPL](../testing/DUPL.md) dan batas bukti [F01](../testing/F01-LIVE-TEST-PACK.md).

Checkpoint F05 mencakup 46 Python, 14 Node, dan 164 Vitest. Hasil 209/209 adalah historis, 214/214 dari DOCX tetap UNVERIFIED. Tidak ada suite aplikasi atau uji live yang dijalankan dalam remediasi ini. Bukti historis live berlaku hanya untuk lingkungan dan cakupan yang dilaporkan. Paket A–E tetap rencana eksekusi.

## 6. Governance Updates

[Register](DOCUMENTATION-AUDIT-REGISTER.md) dan [inventaris](../INVENTARIS-DOKUMENTASI.md) memuat baseline terkini, audit bahasa, targeted language review, audit lintas dokumen, follow-up, F01 dan keputusan sementara pemilik. Riwayat sebelumnya dipertahankan. [Audit lintas dokumen](CROSS-DOCUMENT-CONSISTENCY-AUDIT-2026-12-31.md) mencatat XDOC-DOC-01 FIXED untuk paritas 141/141 snapshot. [Follow-up](DOC-R05-FOLLOW-UP-2026-12-31.md) dipertahankan sebagai rekaman kondisi sebelum koreksi.

## 7. Metadata Review

Sembilan dokumen yang ditandai dalam follow-up ditinjau menurut acuan induk. KEEP mempertahankan versi lama apabila tidak ada perubahan isi yang diperlukan. Versi induk yang lebih baru sendiri tidak memerlukan kenaikan versi modular.

| Dokumen | Induk | Pemeriksaan dan rekomendasi |
|---|---|---|
| system-scope.md | SKPL | UPDATE. BAT-05 memerlukan tautan batas penegakan consent AUD-03. |
| acceptance-criteria.md | SKPL | UPDATE. Kriteria panel masih merujuk 209/209 tanpa batas historis. |
| functional-requirements.md | SKPL | KEEP. FR-TASK-13 dan batas live sesuai ADR-13, FR-AUTH-02 mencatat batas AUD-01. Selisih versi modular berupa metadata. |
| non-functional-requirements.md | SKPL | KEEP. NFR-SEC-05 tetap Partial / Needs Alignment sesuai AUD-01. |
| use-case-specification.md | SKPL | KEEP. Pemetaan UC-01..22 mengikuti SKPL, tanpa perubahan keputusan dalam lingkup ini. |
| api-contract.md | DPPL | KEEP. Kontrak ADR-13 mencatat penghapusan proxy. |
| process-design.md | DPPL | KEEP. Alur konfirmasi merujuk store dan consent membedakan dialog dari penegakan server. |
| deployment-design.md | DPPL | UPDATE diperlukan untuk membatasi klaim Live Verified sesuai temuan IR-01. |
| ui-design.md | DPPL | KEEP. Tidak ditemukan perubahan perilaku dalam lingkup F05 dan AUD-03 yang memerlukan revisi isi. |

## 8. Changes Applied

- Desain komponen, penanganan galat, aturan bisnis, dan desain basis data diperjelas berdasarkan ADR dan migrasi.
- Katalog kasus dan rencana uji diperbarui dengan batas bukti F05/F01. Rujukan versi DUPL pada indeks F01 diselaraskan.
- System scope dan acceptance criteria menerima koreksi faktual terbatas.
- Register, inventaris, serta catatan tindak lanjut pada dua laporan audit diperbarui. Dokumen lain tetap dipertahankan sesuai tinjauan metadata.
- Tidak ada perubahan source code, SQL, konfigurasi, database, DOCX, atau keputusan ADR.

## 9. Unresolved Findings

- F01 / DOC-R09 tetap OPEN / NOT RUN. Bukti live, termasuk persistensi FR-TASK-13, RLS dua akun, hosting, dan OAuth, masih diperlukan.
- AUD-01 dan AUD-02 tetap OPEN / HIGH. AUD-03 tetap OPEN / HIGH, ditunda dengan DES-01..DES-12. AUD-04 selesai pada cakupan terverifikasi.
- NEEDS TECHNICAL CONFIRMATION berlaku untuk hak efektif dan eksposur RPC di lingkungan target.
- Re-approval test-plan dan verifikasi independen koreksi dokumentasi masih terbuka. DOCX tetap terlindungi.

## 10. Owner Decisions Required

Keputusan sementara pada [OWNER-DECISIONS](OWNER-DECISIONS-2026-12-31.md) tetap berlaku. Pemilik perlu meninjau ulang test-plan sebelum Approved. Keputusan BFF/HttpOnly atau penerimaan risiko AUD-01 belum disetujui. Kebijakan retensi, versi kebijakan, dan penghapusan akun AUD-03 belum disahkan. ADR-14 dan ADR-15 tetap Proposed. Tidak ada keputusan teknis baru pada tahap ini.

## 11. Git Validation

Branch dan HEAD tetap pada baseline di atas. Sebelum audit terdapat 48 tracked modified, 0 staged, 0 deleted, dan 36 untracked. Perubahan lokal tersebut dipertahankan. Setelah remediasi terdapat 51 tracked modified, 0 staged, 0 deleted, dan 37 untracked termasuk laporan ini. Tidak ada commit atau push. Pemeriksaan akhir menunjukkan `git diff --check` exit 0. Hash SHA-256 snapshot yang tersedia dibandingkan; snapshot itu menunjukkan 12 berkas lama berubah dan satu laporan Markdown baru ditambahkan. Angka ini berasal dari perbandingan snapshot yang tersedia, tidak mencakup berkas ignored, dan tidak merekayasa riwayat Git. Tidak ada berkas awal hilang, perubahan non-Markdown, atau perubahan DOCX. Pemeriksaan jalur relatif pada 14 dokumen yang disentuh menghasilkan 0 jalur hilang. Paritas RTM dan DUPL terukur 141/141 baris identik. ID katalog TC-API, TC-WEB dan TC-LIVE cocok dengan DUPL. Pemeriksaan ini bersifat statis dan tidak mencakup verifikasi anchor Markdown atau eksekusi aplikasi.

## 12. Final Verdict

**PASS WITH FINDINGS** untuk koreksi dokumentasi terarah. DOC-R05 tetap RESOLVED-UNVERIFIED sampai peninjauan ulang dan keputusan yang diperlukan tersedia. Kesiapan rilis dan kelulusan F01 belum dinyatakan.

