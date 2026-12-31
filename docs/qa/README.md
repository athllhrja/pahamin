# Indeks Quality Assurance (QA) — PahaMIn

Folder ini menyimpan artefak catatan pengujian historis Sprint 0–Sprint 3, audit merge, tinjauan (*review*) kode, dan metrik kompleksitas, sedangkan **dokumen pengujian dan keterlacakan (*traceability*) terstandar mutakhir** berada pada [`docs/testing/`](../testing/test-plan.md).

## 1. Dokumen Uji Terstandar (Aktif — Target `v2.0.0`)

| Dokumen | Lokasi Standar | Cakupan |
|---|---|---|
| **Rencana Pengujian (*Test Plan*)** | [`docs/testing/test-plan.md`](../testing/test-plan.md) | Rencana, lingkungan (`ENV-01..03`), `8` jenis pengujian, dan kriteria masuk/keluar |
| **Kasus Uji (*Test Cases*)** | [`docs/testing/test-case.md`](../testing/test-case.md) | Pemetaan historis `45` berkas uji (`209` kasus uji baseline `v2.0.0`, `DOC-R05`; baseline terbaru `224/224` dan `TC-LIVE-01..10` berada di `DUPL.md`) |
| **RTM (Matriks Keterlacakan)** | [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) | Keterlacakan penuh **`87 FR` + `54 NFR`** ke kode dan berkas uji riil |
| **DUPL (GL03)** | [`docs/testing/DUPL.md`](../testing/DUPL.md) | Eksekusi otomatis **`224/224` PASS** pada checkpoint `F05` (`46` Python + `14` Node + `164` Vitest; hasil historis `209/209` `2026-12-27`), tolok ukur Sprint 3, `DEF-01..15`, dan `F01` (`TC-LIVE-01..10`, `OPEN / NOT RUN`) |
| **Audit Repositori** | [`docs/audit/repository-documentation-audit.md`](../audit/repository-documentation-audit.md) | Audit konsistensi implementasi vs dokumentasi, metrik `Radon`/`Lizard`, dan daftar remediasi |
| **Laporan OO Metric Terkini** | [`docs/qa/LAPORAN_OO_METRIC_TERKINI.md`](LAPORAN_OO_METRIC_TERKINI.md) | Laporan pengukuran OO Metric terbaru (`Radon 6.0.1`, `Lizard 1.26.2`, `ESLint 9.39.5`, dan CK per kelas) pada `main` commit `4f21d95` (`2026-12-31`), terpisah dari arsip baseline historis |
| **Verifikasi Terbatas OO Metric** | [`docs/qa/OO-METRIC-VERIFICATION-2026-12-31.md`](OO-METRIC-VERIFICATION-2026-12-31.md) | Bukti verifikasi terbatas (`QA-OOM-VER-20261231`) terhadap pengukuran baseline `1176b18` beserta status tindak lanjut temuan `VER-01` s.d. `VER-04` (bukan pengukuran ulang `4f21d95`) |

## 2. Catatan Kompatibilitas dan Arsip QA Historis (`docs/qa/`)

> **Status Arsip dan Rekaman Historis:** Dokumen bertanda arsip sprint atau *snapshot* historis pada bagian ini dipertahankan sebagai bukti kronologis (`Historical Baseline / Archived`) dan tidak disunting ulang secara retroaktif sesuai [`EDITORIAL_AND_LANGUAGE_POLICY.md`](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md).

| Dokumen | Versi / Sprint | Fokus dan Status |
|---|---|---|
| [RTM_PahaMIn.md](RTM_PahaMIn.md) | Pengalihan Kompatibilitas | `Superseded` — Dialihkan ke [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) |
| [DUPL_PahaMIn_INTERCORP.md](DUPL_PahaMIn_INTERCORP.md) | Pengalihan Kompatibilitas | `Superseded` — Dialihkan ke [`docs/testing/DUPL.md`](../testing/DUPL.md) |
| [DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md](DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md) | Sprint 3 (`Opsi B`) | `Historical Baseline / Archived` — Log historis perubahan Task Parser, Matrix Scroll, dan `/pengaturan/chat` |
| [AUTH_BACKEND_STATUS.md](AUTH_BACKEND_STATUS.md) | Sprint 3 (`v1.0.0`) | `Historical Baseline / Archived` — *Snapshot* audit Supabase Auth PKCE *(daftar endpoint terbaru ada di [`api-contract.md`](../design/api-contract.md))* |
| [AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md](AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md) | Sprint 3 (`v1.0.0`) | `Historical Baseline / Archived` — Arsip rekonsiliasi *merge* `6c71463`/`5c5ae4a` dan pembersihan modul duplikat |
| [sprint-0-spesifikasi-dan-audit.md](sprint-0-spesifikasi-dan-audit.md) | `v0.1.0` | `Historical Baseline / Archived` — Arsip audit awal Sprint 0 (`3abcee7`) |
| [sprint-1-auth-db-matriks-backend.md](sprint-1-auth-db-matriks-backend.md) | `v0.2.0` | `Historical Baseline / Archived` — Arsip QA Sprint 1 |
| [sprint-2-integrasi-rag-e2e.md](sprint-2-integrasi-rag-e2e.md) | `v0.3.0` | `Historical Baseline / Archived` — Arsip QA Sprint 2 |
| [sprint-3-rencana-uat-keamanan.md](sprint-3-rencana-uat-keamanan.md) | `v1.0.0` | `Historical Baseline / Archived` — Arsip laporan UAT dan keamanan Sprint 3 (`QA-S3-01..07`) |
| [CODE_REVIEW_DAN_REFACTORING.md](CODE_REVIEW_DAN_REFACTORING.md) | `v1.0.0` | `Historical Baseline / Archived` — Arsip Peninjauan Kode dan Refactoring Sprint 0–3 |
| [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md) | `v1.0.0` | `Historical Baseline / Archived` — Baseline OO Metric Sprint 3 (`Radon`/`Lizard`/`ESLint` + tangkapan layar di `assets/oo-metric/`) |

## 3. Bukti Tangkapan Layar Live (`docs/qa/assets/`)

- [screenshot_1_rag_chat_sitasi-aman.png](assets/screenshot_1_rag_chat_sitasi-aman.png): Unggah `READY`, Ringkasan, dan Sitasi `Halaman 1, 2, 3` (`Sprint 3`).
- [screenshot_2_insufficient_context-aman.png](assets/screenshot_2_insufficient_context-aman.png): Penolakan `insufficient_context` (`Sprint 3`).
- [screenshot_3_pesan_chat_reloaded-aman.png](assets/screenshot_3_pesan_chat_reloaded-aman.png): Persistensi `pesan_chat` setelah muat ulang (`Sprint 3`).
- [screenshot_4_profil_streak-aman.png](assets/screenshot_4_profil_streak-aman.png): Halaman `/profile` dengan `1` dokumen dan `1 streak belajar!` (`Sprint 3`).
- [screenshot_5_sprint3_360px_dark_ui-aman.png](assets/screenshot_5_sprint3_360px_dark_ui-aman.png): Tampilan `360x780` dan Mode Gelap (`Sprint 3`).
- [v2_admin_ringkasan.png](assets/v2_admin_ringkasan.png): Panel `/admin` live — metrik agregat Supabase dan batas LLM FastAPI (`2026-12-27`).
- [v2_admin_umpan_balik-aman.png](assets/v2_admin_umpan_balik-aman.png): Panel `/admin` live — ubah status laporan umpan balik (`2026-12-27`).
- [v2_admin_pengguna-aman.png](assets/v2_admin_pengguna-aman.png): Panel `/admin` live — kelola pengguna via `admin-pengguna` *(email telah disamarkan)* (`2026-12-27`).

## 4. Perintah Uji Otomatis Lokal (`224/224` PASS pada Checkpoint `F05` per `2026-12-30`; Historis `209/209` per `2026-12-27`)

```powershell
api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v
node --test web\tests\ruang-paham.test.mjs
npm --prefix web test
./web/node_modules/.bin/next typegen web; ./web/node_modules/.bin/tsc --noEmit -p web/tsconfig.json; npm --prefix web run lint
```
