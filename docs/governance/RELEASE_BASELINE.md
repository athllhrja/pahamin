# Pemetaan Baseline Rilis ke Dokumentasi PahaMIn

**ID Dokumen:** `GOV-REL-001`  
**Versi Dokumen:** `1.1.0`  
**Tanggal Ditetapkan:** `2026-12-27`  
**Status:** `Approved` *(Pemilik Proyek — `2026-12-27`; Fakta Git Terverifikasi serta Keputusan Rilis `v2.0.0` dengan Backlog Terdokumentasi Pasca-`v2.0.0`)*  
**Kebijakan Terkait:** [DOCUMENTATION_VERSIONING_POLICY.md](DOCUMENTATION_VERSIONING_POLICY.md) | [EDITORIAL_AND_LANGUAGE_POLICY.md](EDITORIAL_AND_LANGUAGE_POLICY.md)

---

## 1. Tujuan dan Batasan Kebenaran

Dokumen ini membedakan tiga jenis *baseline* secara tegas agar dokumentasi mutakhir tidak pernah diklaim secara keliru sebagai dokumentasi historis suatu tag rilis:
1. **Baseline Historis (*Historical Baseline*):** Isi dokumentasi aktual yang tersimpan tepat pada *commit* atau *tag* Git historis (diverifikasi melalui `git show` pada masing-masing tag).
2. **Baseline rilis `v2.0.0` dan snapshot `main` yang tercatat:** Dokumen baseline mencatat tag rilis `origin` pada `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`, snapshot `origin/main` pada `36f71988cea9474ef932a1249e423a452c96783c`, serta tag lokal `v2.0.0` pada `c8a3011e3b527819b2b79b4af002d799e31db103`. Snapshot `main` historis tersebut bukan HEAD audit saat ini. Riwayat di antara referensi meliputi perbaikan login admin/scroll mobile (`7891a30f379f0d97242847469956e2168b04e7c9`, `c8a3011e3b527819b2b79b4af002d799e31db103`), refaktor `web/` (`7c08c880a5cdef1cee5c043ba1f7cec5a6a689a6`), dan editorial (`36f71988cea9474ef932a1249e423a452c96783c`). HEAD audit lokal yang diperiksa pada `2026-12-28` adalah `f1641865fc9946b404d636727b74964e85f21675`. Remote tidak di-fetch dalam revisi dokumentasi ini; nilai `origin` merujuk catatan baseline dan objek Git lokal yang tersedia.
3. **Target Baseline Dokumen Rilis `v2.0.0`–`v2.1.0`:** Set dokumentasi terstandar di `docs/requirements/`, `docs/design/`, `docs/diagrams/`, `docs/testing/`, `docs/decisions/`, dan `docs/governance/`.

---

## 2. Tabel Pemetaan Rilis Aplikasi terhadap Versi Dokumen

| Release Aplikasi | Commit / Tag Git | Status Verifikasi Historis | SKPL | DPPL | RTM | DUPL | Catatan Kritis dari Audit Git |
|---|---|---|---|---|---|---|---|
| **`v0.3.0`** | `478250e2b7a43c79982e01f3f5f85d8c4268a350` (`478250e2b7a43c79982e01f3f5f85d8c4268a350`, 2026-12-20) | Verified Historical | `docs/SKPL_PahaMIn_INTERCORP_v1.3.md` (`v1.3`, 55 FR / 42 NFR / 14 UC) | `docs/DPPL_PahaMIn_INTERCORP_v1.3.md` (`v1.3`) | *Tidak ada di tag* | `DUPL` `v0.3.0` (`12` Py + `4` Node) | Fase MVP Sprint 2 sebelum pemindahan ke subfolder `docs/spesifikasi/` dan `docs/perancangan/`. |
| **`v1.0.0`** | `da683dff4493bcb6e902780850f8a2b06bd4935e` (`da683dff4493bcb6e902780850f8a2b06bd4935e`, 2026-12-25) | Verified Historical | `SKPL_PahaMIn_INTERCORP_v1.4.md` (`v1.4`, 55 FR / 42 NFR / 14 UC) | `DPPL_PahaMIn_INTERCORP_v1.4.md` (`v1.4`) | `RTM Final` (keliru menulis `41 FR / 35 NFR`) | `DUPL` `v1.0.0` (tertulis `99/99`; `CHANGELOG` tulis `89/89`) | Rilis perdana 6 tabel; RTM dan DUPL memiliki perbedaan angka unit test terhadap CHANGELOG/README. |
| **`v1.1.0`** | `2a0d6eee12f080f266594c4374592936258cbeca` (`2a0d6eee12f080f266594c4374592936258cbeca`, 2026-12-25) | Verified Historical | `SKPL` `v1.4` (*Sinkronisasi Final*, 55 FR / 42 NFR) | `DPPL` `v1.4` (*IEEE 1016*) | `RTM Final` (disinkronkan `55 FR / 42 NFR`, `31` Py + `9` Node + `59` Vitest) | Header masih tertinggal `v1.0.0` (`99/99`) | Penambahan abstraksi `AiClient` (`Ollama` + `Gemini` cloud). DUPL tidak dinaikkan versinya. |
| **`v1.2.0`** | `def51f035ee8e1f3fe333506c6e4f4a5e7196d68` (`def51f035ee8e1f3fe333506c6e4f4a5e7196d68`, 2026-12-26) | Verified Historical (`origin/main`) | `SKPL` `v1.4` (*Integrasi Panel Admin*, `59 FR / 42 NFR / 15 UC`) | `DPPL` `v1.4` (`DD-01..08`, `7` tabel) | `RTM Final` (`v1.2.0`, `59 FR / 42 NFR`, `142/142` unit test) | `DUPL` `v1.2.0` (`142/142`: `34` Py + `9` Node + `99` Vitest) | Baseline terakhir di `origin/main` sebelum `P0+P1`. Fitur `/admin` di tag ini berstatus *unit/mocked tested* (verifikasi live `/admin` dan `pip-audit` belum lengkap). |
| **`v1.3.0`** | `397b434522894d9250b6ae78bcb66fb13dc8529d` (`397b434522894d9250b6ae78bcb66fb13dc8529d`, 2026-12-26) | Verified Historical (`HEAD` lokal) | `SKPL` `v1.4` masih ada + `SKPL` `v2.0` (`87 FR / 54 NFR / 22 UC / 21 BR`) | `DPPL` `v1.4` masih ada + `DPPL` `v2.0` (`13` tabel, `DD-01..12`) | `RTM` `v2.0` (`173/173` P0+P1 + Blueprint P2) | Header masih `v1.2.0` + Sec `2.6` (`173/173` P0+P1) | Mengimplementasikan Paket `P0 + P1` (`11` tabel, `9` migrasi SQL, `hapus-akun-mandiri`). Pada tag ini Paket `P2` masih berstatus *Planned*. |
| **`v2.0.0`** *(Tag Remote `origin` — `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`)* | `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` (`v2.0.0` di `origin`, 2026-12-27) | Verified Historical (`origin` `refs/tags/v2.0.0`) | [SKPL.md](../requirements/SKPL.md) **`v2.1.0`** (`Approved`) | [DPPL.md](../design/DPPL.md) **`v2.1.0`** (`Approved`) | [traceability-matrix.md](../testing/traceability-matrix.md) **`v2.1.0`** (`Approved`, `46` FR Live Verified) | [DUPL.md](../testing/DUPL.md) `v2.1.0` (`200/200` unit pada `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`, **`14` tabel `rls=true`**, `2` EF, `/admin` dasar, `hapus-akun-mandiri`) | Paket `P2` + `Opsi A` (`/ruang-paham?new=1`) + `dashboardAdmin` (`AdminMonitoring`, `/maintenance`, `rate-limit`); `11` migrasi DB (`14` tabel `rls=true` + 3 RPC `202612270001`) + 2 EF + `/admin` dasar + `/profile` hapus mandiri live (`2026-12-27`). |
| **`main` Terkini** *(Pasca-`37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` / Kandidat `v2.0.1`)* | `7891a30f379f0d97242847469956e2168b04e7c9`..`36f71988cea9474ef932a1249e423a452c96783c` (`origin/main`, 2026-12-27; tag lokal `v2.0.0` di `c8a3011e3b527819b2b79b4af002d799e31db103`) | Verified Current (`HEAD` + `origin/main` `36f71988cea9474ef932a1249e423a452c96783c`, bersih) | [SKPL.md](../requirements/SKPL.md) **`v2.1.0`** (`Approved`) | [DPPL.md](../design/DPPL.md) **`v2.1.0`** (`Approved`) | [traceability-matrix.md](../testing/traceability-matrix.md) **`v2.1.0`** (`Approved`, `46` FR Live Verified) | [DUPL.md](../testing/DUPL.md) **`v2.1.0`** (`Approved`, **`209/209`** unit lokal, `web@2.0.0` build) | Menyatukan login admin `/login` → `/admin` (`P4-05` + *passthrough* `Next-Action` `proxy.ts`), cabut pintasan logo `5×`, *scroll mobile* `h-dvh`, refaktor `tasks/classify-task` dan `components/settings` (`7c08c880a5cdef1cee5c043ba1f7cec5a6a689a6`), serta kebijakan editorial `GOV-EDT-001` + audit (`36f71988cea9474ef932a1249e423a452c96783c`). Tag lokal `v2.0.0` ada di `c8a3011e3b527819b2b79b4af002d799e31db103`, sementara `origin` tetap pada `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`. Item `Pending Live Verification` (`npm/pip-audit`, `POST /tasks/confirm`, i18n `FR-SET-04`, `axe-core`, uji 2-akun `14` tabel, UAT UI live `/login` admin + `/maintenance` + `h-dvh`, dan Google OAuth) tetap terbuka. |

---

## 3. Kebijakan Pemeliharaan dan Penandaan Status Historis

- Versi historis pada tabel di atas (`v0.3.0` s.d. `v2.0.0` pada `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` di `origin`) berasal langsung dari pembacaan objek Git tanpa mengubah tag terpublikasi di remote.
- Karena `origin` telah mempublikasikan tag `v2.0.0` pada `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` sementara tag lokal `v2.0.0` berada di `c8a3011e3b527819b2b79b4af002d799e31db103` dan `main` sudah maju hingga `36f71988cea9474ef932a1249e423a452c96783c` (`origin/main`), penambahan tag rilis berikutnya (jika diperlukan) disarankan menggunakan tag *patch* baru (`v2.0.1`) alih-alih menimpa tag remote `v2.0.0`.
- HEAD lokal yang dipakai sebagai baseline audit dokumentasi ialah `f1641865fc9946b404d636727b74964e85f21675`, anak dari snapshot `main` `36f71988cea9474ef932a1249e423a452c96783c`. Perubahan dokumen yang belum di-commit berada di working tree dan bukan bagian dari SHA HEAD tersebut.
- Persetujuan `v2.0.0` pada `2026-12-27` mencatat secara terbuka butir pengecualian dan verifikasi *live* (`npm/pip-audit` CVE, `POST /tasks/confirm` FastAPI, perluasan i18n `FR-SET-04`, `axe-core`, uji 2-akun `14` tabel `verifikasi_crud_dan_rls.sql`, UAT UI *live* `/login` -> `/admin` dengan `PAHAMIN_ADMIN_EMAIL` di *hosting*, `/maintenance`, *scroll* *mobile* `h-dvh`, serta OAuth Google eksternal).


## 4. Riwayat Revisi

| Versi | Tanggal | Ringkasan | Dasar |
|---|---|---|---|
| `1.1.0` | `2026-12-28` | Memperluas SHA penuh pada pemetaan rilis `v2.0.0`, snapshot `main`, tag lokal, dan commit di antaranya agar baseline tidak bergantung pada awalan pendek. Keputusan rilis tidak berubah. | DOC-CONSISTENCY-AUDIT-001; verifikasi objek Git lokal. |
