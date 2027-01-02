# Pemetaan Baseline Rilis ke Dokumentasi PahaMIn

**ID Dokumen:** `GOV-REL-001`  
**Versi Dokumen:** `1.4.0`\
**Tanggal Ditetapkan:** `2026-12-27`  
**Status:** `Released stable` *(GitHub Release `v2.1.0` telah diterbitkan (`draft=false`, `prerelease=false`); tag menunjuk commit `180c921`. HEAD `origin/main` saat pembaruan ini: `bc81882032146ffa9a0cd7c94294a232adaff56a`.)*
**Kebijakan Terkait:** [DOCUMENTATION_VERSIONING_POLICY.md](DOCUMENTATION_VERSIONING_POLICY.md) | [EDITORIAL_AND_LANGUAGE_POLICY.md](EDITORIAL_AND_LANGUAGE_POLICY.md)

---

## 1. Tujuan dan Batasan Kebenaran

Dokumen ini membedakan tiga jenis *baseline* secara tegas agar dokumentasi mutakhir tidak pernah diklaim secara keliru sebagai dokumentasi historis suatu tag rilis:
1. **Baseline Historis (*Historical Baseline*):** Isi dokumentasi aktual yang tersimpan tepat pada *commit* atau *tag* Git historis (diverifikasi melalui `git show` pada masing-masing tag).
2. **Baseline rilis `v2.0.0` dan `v2.1.0`:** Tag remote `v2.0.0` peeled ke `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f`. Annotated tag remote `v2.1.0` (tag object `13fcbb4b59a0f756900af7dfe990bdf287baab6d`) peeled ke commit rilis `180c921eb7e2fabc3882dafec610ceaba6131d0b` dan GitHub Release-nya telah diterbitkan sebagai stable release pada `2027-01-01`. `origin/main` telah maju ke `bc81882032146ffa9a0cd7c94294a232adaff56a`; ini adalah HEAD branch saat audit, bukan commit tag rilis.
3. **Baseline dokumen:** Versi SKPL, DPPL, RTM, dan DUPL dikelola terpisah dari versi aplikasi dan tidak diubah otomatis untuk `v2.1.0`.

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
| **`v2.1.0`** *(rilis stabil; GitHub Release diterbitkan `2027-01-01`)* | Annotated tag `v2.1.0` → `180c921eb7e2fabc3882dafec610ceaba6131d0b` | Published stable (`draft=false`, `prerelease=false`) | `SKPL.md` `v2.6.1` | `DPPL.md` `v2.6.1` | `traceability-matrix.md` `v2.4.5` pada tag; kini `v2.4.6` | `DUPL.md` `v2.7.1` pada tag; kini `v2.7.2` | GitHub Release: [v2.1.0](https://github.com/athllhrja/pahamin/releases/tag/v2.1.0). HEAD `origin/main` saat audit `bc81882` adalah 14 commit setelah tag. Delta mencakup dokumentasi dan bukti QA, 19 berkas UI `web/` melalui PR #5 (`fd80751`), serta pembaruan nama institusi di `README.md` (`bc81882`); perubahan pascarilis tidak hanya berada di `docs/`. F01 tetap `OPEN / PARTIAL` (`11 PASS`, `3 FAIL`, `26 BLOCKED`), bukan sign-off bahwa seluruh uji lulus. |

---

## 3. Kebijakan Pemeliharaan dan Penandaan Status Historis

- Versi historis pada tabel di atas (`v0.3.0` s.d. `v2.0.0` pada `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` di `origin`) berasal langsung dari pembacaan objek Git tanpa mengubah tag terpublikasi di remote.
- Tag remote `v2.1.0` adalah rilis stabil yang sudah dipublikasikan; commit rilisnya `180c921`. Tidak ada tag aplikasi lebih baru dari `v2.1.0` pada remote saat audit.
- HEAD branch remote `main` saat pembaruan ialah `bc81882032146ffa9a0cd7c94294a232adaff56a`. Sejak tag `v2.1.0`, merge PR #2, #3, dan #4 menambahkan laporan/bukti F01, menyetujui status dokumen DUPL/RTM, dan menghapus DOCX duplikat. PR #5 (`fd80751`, perubahan web pada responsivitas Ruang Paham dan Matriks) mengubah 19 berkas UI di `web/`. Commit `bc81882` kemudian memperbarui nama institusi di `README.md`. Karena itu, delta `git diff v2.1.0..HEAD` mencakup perubahan di luar `docs/`. Baseline tag rilis tetap `180c921`; F01 tetap `OPEN / PARTIAL` (`11 PASS`, `3 FAIL`, `26 BLOCKED`).
- Persetujuan `v2.0.0` pada `2026-12-27` mencatat secara terbuka butir pengecualian dan verifikasi *live* (`npm/pip-audit` CVE, `POST /tasks/confirm` FastAPI, perluasan i18n `FR-SET-04`, `axe-core`, uji 2-akun `14` tabel `verifikasi_crud_dan_rls.sql`, UAT UI *live* `/login` -> `/admin` dengan `PAHAMIN_ADMIN_EMAIL` di *hosting*, `/maintenance`, *scroll* *mobile* `h-dvh`, serta OAuth Google eksternal).
- **Tindak lanjut F01 untuk siklus pengembangan berikutnya:** F01 tetap `OPEN / PARTIAL` dengan `11 PASS`, `3 FAIL`, dan `26 BLOCKED`. Register hasil, prioritas, penyebab, dan bukti per ID kini dirangkum di [backlog F01](../testing/backlog-f01.md), dengan rincian sumber di [Laporan Pengujian F01](../qa/LAPORAN_PENGUJIAN_F01.md) serta [DUPL §3.3 dan §4](../testing/DUPL.md). Tiga defect terkonfirmasi ialah `D-01/F01-DOC-02` (`P1`), `D-02/F01-SEC-05` (`P2`), dan `D-03/F01-SEC-03` (`P2`); 26 kasus BLOCKED tetap membutuhkan prasyarat, eksekusi, atau bukti yang tercantum per ID. Tidak ada perbaikan, retest, atau perubahan status yang tersirat oleh pencatatan backlog ini.


## 4. Riwayat Revisi

| Versi | Tanggal | Ringkasan | Dasar |
|---|---|---|---|
| `1.1.0` | `2026-12-28` | Memperluas SHA penuh pada pemetaan rilis `v2.0.0`, snapshot `main`, tag lokal, dan commit di antaranya agar baseline tidak bergantung pada awalan pendek. Keputusan rilis tidak berubah. | DOC-CONSISTENCY-AUDIT-001; verifikasi objek Git lokal. |
| `1.2.0` | `2027-01-01` | Mencatat hasil pemeriksaan remote dan kandidat release `v2.1.0`; memperbarui baseline rilis tanpa mengubah versi dokumen SKPL/DPPL/RTM/DUPL. | `git ls-remote`; HEAD `19bdbfcb5df7cb95a810d578c4b9b7858359dc80`; dokumentasi QA pada repository. |
| `1.3.0` | `2027-01-01` | Menyinkronkan status rilis `v2.1.0` sebagai stable/published, commit tag, dan HEAD remote `main`; mencatat tiga merge dokumentasi pascarilis serta tindak lanjut F01 tanpa mengubah status uji. | `git fetch origin`; `git ls-remote --heads --tags origin`; GitHub Releases API; `origin/main` `8ab8205`; laporan F01 dan DUPL §3.3/§4. |
| `1.4.0` | `2027-01-01` | Memperbarui HEAD `origin/main` ke `bc81882`, mencatat perubahan UI PR #5 dan perubahan `README.md`, serta mengoreksi klaim bahwa seluruh delta pascarilis hanya berada di `docs/`. | `git diff v2.1.0..HEAD`; merge PR #5 `fd80751`; laporan F01; `origin/main` `bc81882`. |
