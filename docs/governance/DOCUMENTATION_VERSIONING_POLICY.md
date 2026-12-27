# Kebijakan Versioning Dokumentasi PahaMIn

**ID Dokumen:** GOV-VER-001  
**Versi Dokumen:** 1.0.0  
**Berlaku untuk Rilis Aplikasi:** PahaMIn `v1.3.0` → Target `v2.0.0` dan seterusnya  
**Tanggal Ditetapkan:** 2026-12-27  
**Status:** `Draft` *(Menunggu Peninjauan dan Persetujuan Tim Pengembang)*  
**Kebijakan Terkait:** [EDITORIAL_AND_LANGUAGE_POLICY.md](EDITORIAL_AND_LANGUAGE_POLICY.md)

---

## 1. Prinsip Pemisahan Versi (Separate Versioning)

Versi rilis perangkat lunak pada Git Tag (`web/package.json`, `api/main.py`) dan versi masing-masing artefak dokumentasi **tidak disamakan secara otomatis**, karena perubahan kode patch tidak selalu mengubah spesifikasi kebutuhan atau arsitektur, dan revisi dokumentasi tidak selalu memerlukan rilis biner aplikasi baru.

Lima jalur versi yang dikelola terpisah:
1. **Tag Rilis Aplikasi** (Git Tag `vX.Y.Z`, `web/package.json`, `api/main.py`)
2. **SKPL dan Dokumen Kebutuhan** (`docs/requirements/SKPL.md` serta pendukungnya)
3. **DPPL dan Dokumen Perancangan** (`docs/design/DPPL.md` serta pendukungnya)
4. **RTM (Matriks Keterlacakan Kebutuhan / *Requirement Traceability Matrix*)** (`docs/testing/traceability-matrix.md`)
5. **DUPL dan Artefak Pengujian** (`docs/testing/DUPL.md`, `test-plan.md`, `test-case.md`)

---

## 2. Skema Semantik Versi Dokumen (`MAJOR.MINOR.PATCH`)

| Jenis Perubahan | Inkremen | Contoh Versi | Contoh Kasus |
|---|---|---|---|
| Koreksi typo, format Markdown, tautan relatif, konsistensi istilah tanpa perubahan makna teknis | **PATCH** (`x.y.Z`) | `2.0.0` -> `2.0.1` | Perbaikan anchor daftar isi, pembaruan path diagram, pembetulan nama tabel typo. |
| Penambahan atau penyempurnaan substantif yang kompatibel dengan ruang lingkup dan arsitektur berjalan | **MINOR** (`x.Y.0`) | `2.0.0` -> `2.1.0` | Penambahan satu FR/BR dalam paket P2, pembaruan kontrak *endpoint* baru, sinkronisasi RTM dan DUPL untuk fitur tambahan, serta penambahan Decision Table. |
| Perubahan besar pada ruang lingkup sistem, arsitektur inti, atau kontrak data antar-subsistem | **MAJOR** (`X.0.0`) | `1.4.0` -> `2.0.0` | Ekspansi multi-paket (`P0+P1+P2`) yang mengubah skema dari `7` ke `13` tabel, atau perubahan arsitektur jalur CRUD / AI provider. |

---

## 3. Metadata Wajib Setiap Dokumen Utama dan Tata Kelola

Setiap dokumen induk (`SKPL`, `DPPL`, `RTM`, `DUPL`, `AUD`, `GOV-*`, `ADR-*`) wajib mencantumkan *header* metadata berikut berdasarkan fakta terverifikasi (dilarang mengarang tanggal, penulis, atau persetujuan), dengan enum status sesuai [Kebijakan Bahasa dan Standar Editorial](EDITORIAL_AND_LANGUAGE_POLICY.md):

```text
ID Dokumen        : [REQ|DES|TST|ADR|GOV|AUD]-[NAMA]-NNN
Judul             : [Judul Resmi Dokumen]
Versi Dokumen     : [MAJOR.MINOR.PATCH sesuai riwayat revisi]
Referensi Rilis   : [misal: PahaMIn v2.0.0 (Target Rilis P0+P1+P2 dari HEAD v1.3.0)]
Status            : [Draft | In Review | Approved | Superseded | Historical Baseline / Archived]
Peran Penanggung  : [Peran aktual, misal: Requirements Engineer / Arsitek Senior / QA Lead]
Terakhir Diubah   : [YYYY-MM-DD faktual]
Baseline Referensi: [Tautan ke RELEASE_BASELINE.md atau Git tag terkait]
Dokumen Terkait   : [Daftar tautan relatif dokumen terkait]
```

Setiap dokumen wajib disertai tabel **Riwayat Revisi (*Revision History*)** yang mencatat versi, tanggal, perubahan ringkas, dan dasar perubahan (*commit*/tag/audit).

---

## 4. Aturan Baseline Historis

1. Tag Git historis (`v0.3.0`, `v1.0.0`, `v1.1.0`, `v1.2.0`, `v1.3.0`) adalah artefak *immutable* — isi tag tidak boleh ditulis ulang pasca-rilis.
2. Apabila dokumen pada branch `main` atau working tree diperbarui setelah tag dibuat, pembaruan tersebut termasuk dalam **Current Working Baseline** atau **Next Release Candidate Baseline**, dan dilarang diklaim sebagai isi historis tag sebelumnya.
3. Dokumen lama di `docs/spesifikasi/*_v1.4.md`, `docs/perancangan/*_v1.4.md`, `docs/qa/sprint-*`, dan `docs/arsip/` dipertahankan dengan penanda status `Historical Baseline / Archived` agar jejak audit Sprint 0–v1.2.0 tidak hilang.

---

## 5. Riwayat Revisi

| Versi | Tanggal | Ringkasan Perubahan | Referensi |
|---|---|---|---|
| `1.0.0` | `2026-12-27` | Penetapan awal kebijakan versioning terpisah dan aturan keutuhan baseline historis | [AUD-PAHAMIN-001](../audit/repository-documentation-audit.md) |
