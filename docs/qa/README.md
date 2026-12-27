# Indeks Quality Assurance (QA) — PahaMIn

Folder ini menyimpan artefak catatan pengujian historis Sprint 0–Sprint 3, audit merge, review kode, & metrik kompleksitas, sedangkan **dokumen pengujian & traceability terstandar mutakhir** berada pada [`docs/testing/`](../testing/test-plan.md).

## 1. Dokumen Uji Terstandar (Aktif — Target `v2.0.0`)

| Dokumen | Lokasi Standar | Cakupan |
|---|---|---|
| **Test Plan** | [`docs/testing/test-plan.md`](../testing/test-plan.md) | Rencana, lingkungan (`ENV-01..03`), `8` jenis pengujian, & kriteria masuk/keluar |
| **Test Cases** | [`docs/testing/test-case.md`](../testing/test-case.md) | Pemetaan seluruh `45` berkas test (`209` kasus uji unit/lokal) + `TC-LIVE-01..09` |
| **RTM (Traceability Matrix)** | [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) | Traceability penuh **`87 FR` + `54 NFR`** ke kode & berkas uji riil |
| **DUPL (GL03)** | [`docs/testing/DUPL.md`](../testing/DUPL.md) | Eksekusi **`209/209`** unit test lokal (`46` Py + `14` Node + `149` Vitest), Sprint 3 benchmark, `DEF-01..15`, & register pending live |
| **Audit Repository** | [`docs/audit/repository-documentation-audit.md`](../audit/repository-documentation-audit.md) | Audit konsistensi implementasi vs dokumentasi, metrik `Radon`/`Lizard`, & daftar remediasi |

## 2. Catatan Kompatibilitas & Arsip QA Historis (`docs/qa/`)

| Dokumen | Versi / Sprint | Fokus & Status |
|---|---|---|
| [RTM_PahaMIn.md](RTM_PahaMIn.md) | Pointer Kompatibilitas | Dialihkan ke [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) |
| [DUPL_PahaMIn_INTERCORP.md](DUPL_PahaMIn_INTERCORP.md) | Pointer Kompatibilitas | Dialihkan ke [`docs/testing/DUPL.md`](../testing/DUPL.md) |
| [DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md](DOKUMENTASI_PERUBAHAN_TASKS_DAN_MATRIX.md) | Sprint 3 (`Opsi B`) | Log historis perubahan Task Parser, Matrix Scroll, & `/pengaturan/chat` |
| [AUTH_BACKEND_STATUS.md](AUTH_BACKEND_STATUS.md) | Sprint 3 (`v1.0.0`) | Snapshot audit Supabase Auth PKCE *(api endpoint list diperbarui di [`api-contract.md`](../design/api-contract.md))* |
| [AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md](AUDIT_MERGE_DAN_INTEGRASI_OPSI_B.md) | Sprint 3 (`v1.0.0`) | Arsip rekonsiliasi merge `6c71463`/`5c5ae4a` & pembersihan modul duplikat |
| [sprint-0-spesifikasi-dan-audit.md](sprint-0-spesifikasi-dan-audit.md) | `v0.1.0` | Arsip audit awal Sprint 0 (`3abcee7`) |
| [sprint-1-auth-db-matriks-backend.md](sprint-1-auth-db-matriks-backend.md) | `v0.2.0` | Arsip QA Sprint 1 |
| [sprint-2-integrasi-rag-e2e.md](sprint-2-integrasi-rag-e2e.md) | `v0.3.0` | Arsip QA Sprint 2 |
| [sprint-3-rencana-uat-keamanan.md](sprint-3-rencana-uat-keamanan.md) | `v1.0.0` | Arsip laporan UAT & keamanan Sprint 3 (`QA-S3-01..07`) |
| [CODE_REVIEW_DAN_REFACTORING.md](CODE_REVIEW_DAN_REFACTORING.md) | `v1.0.0` | Arsip Code Review & Refactoring Sprint 0–3 |
| [LAPORAN_OO_METRIC.md](LAPORAN_OO_METRIC.md) | `v1.0.0` | Baseline OO Metric Sprint 3 (`Radon`/`Lizard`/`ESLint` + screenshot di `assets/oo-metric/`) |

## 3. Bukti Screenshot Live (`docs/qa/assets/`)

- [screenshot_1_rag_chat_sitasi.png](assets/screenshot_1_rag_chat_sitasi.png): Upload `READY`, Ringkasan, & Sitasi `Halaman 1, 2, 3` (`Sprint 3`).
- [screenshot_2_insufficient_context.png](assets/screenshot_2_insufficient_context.png): Penolakan `insufficient_context` (`Sprint 3`).
- [screenshot_3_pesan_chat_reloaded.png](assets/screenshot_3_pesan_chat_reloaded.png): Persistensi `pesan_chat` setelah reload (`Sprint 3`).
- [screenshot_4_profil_streak.png](assets/screenshot_4_profil_streak.png): Halaman `/profile` dengan `1` dokumen & `1 streak belajar!` (`Sprint 3`).
- [screenshot_5_sprint3_360px_dark_ui.png](assets/screenshot_5_sprint3_360px_dark_ui.png): Tampilan `360x780` & Dark Mode (`Sprint 3`).
- [v2_admin_ringkasan.png](assets/v2_admin_ringkasan.png): Panel `/admin` live — metrik agregat Supabase & batas LLM FastAPI (`2026-12-27`).
- [v2_admin_umpan_balik.png](assets/v2_admin_umpan_balik.png): Panel `/admin` live — ubah status laporan umpan balik (`2026-12-27`).
- [v2_admin_pengguna.png](assets/v2_admin_pengguna.png): Panel `/admin` live — kelola pengguna via `admin-pengguna` *(email telah di-blur)* (`2026-12-27`).

## 4. Perintah Uji Otomatis Lokal (`209/209` Lulus per `2026-12-27`)

```powershell
api\.venv\Scripts\python.exe -m unittest discover -s api\tests -v
node --test web\tests\ruang-paham.test.mjs
npm --prefix web test
./web/node_modules/.bin/next typegen web; ./web/node_modules/.bin/tsc --noEmit -p web/tsconfig.json; npm --prefix web run lint
```
