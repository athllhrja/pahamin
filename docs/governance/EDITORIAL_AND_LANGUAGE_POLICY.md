# Kebijakan Bahasa, Glosarium Resmi, dan Standar Editorial Dokumentasi PahaMIn

**ID Dokumen:** `GOV-EDT-001`  
**Versi Dokumen:** `1.0.0`  
**Referensi Rilis:** PahaMIn `v2.0.0` (`HEAD` `c8a3011`)  
**Status:** `Approved` *(Disetujui melalui tindak lanjut audit editorial P1 pada `2026-12-27`)*  
**Peran Penanggung:** Tim Dokumentasi dan Tata Kelola Teknis PahaMIn  
**Terakhir Diubah:** `2026-12-27`  
**Baseline Referensi:** [RELEASE_BASELINE.md](RELEASE_BASELINE.md)  
**Dokumen Terkait:** [DOCUMENTATION_VERSIONING_POLICY.md](DOCUMENTATION_VERSIONING_POLICY.md) | [DOCUMENTATION_REVIEW_CHECKLIST.md](DOCUMENTATION_REVIEW_CHECKLIST.md) | [TRACEABILITY_MAINTENANCE_GUIDELINES.md](TRACEABILITY_MAINTENANCE_GUIDELINES.md) | [Laporan Audit Bahasa dan Kualitas Editorial](../audit/editorial-language-audit.md)

---

## 1. Tujuan, Prinsip Dasar, dan Ruang Lingkup

Kebijakan ini menetapkan standar editorial tunggal bagi seluruh penulis, peninjau (*reviewer*), dan agen AI (*AI agent*) yang membuat atau memperbarui dokumentasi di repositori PahaMIn.

### 1.1 Prinsip Dasar
1. **Bahasa Utama:** Seluruh dokumentasi aktif menggunakan **bahasa Indonesia formal** sesuai kaidah Ejaan Bahasa Indonesia yang Disempurnakan (EYD V). Hindari bahasa percakapan, ungkapan promosi, dan kalimat yang terlalu retoris.
2. **Keutuhan Teknis Lebih Tinggi daripada Gaya Bahasa:** Penyuntingan editorial tidak boleh mengubah kontrak teknis, identifier kode, skema basis data, nilai metrik, ataupun kejujuran status verifikasi.
3. **Konsistensi Lintas Dokumen:** Istilah teknis, judul seksi berulang, label tabel, dan label status harus mengikuti satu konvensi terpusat pada dokumen ini.

### 1.2 Ruang Lingkup Dokumen Aktif vs Dokumen Historis
- **Dokumen Aktif (Wajib Mengikuti Kebijakan Ini):**
  - `docs/requirements/*`, `docs/design/*`, `docs/diagrams/*`, `docs/testing/*`, `docs/decisions/*`, `docs/governance/*`, `docs/audit/*`, `docs/panduan/*` (kecuali `.cursorrules` dan spesifikasi visual otoritatif `UI_DESIGN_REFERENCE.md` / `design-brief.md` yang hanya disunting sebatas tata bahasa tanpa mengubah token desain/aturan kode), `docs/prompts/*`, `docs/spesifikasi/project-requirements.md`, serta dokumen aktif di `docs/perancangan/` dan `docs/qa/`.
- **Dokumen Historis dan Arsip (Dikecualikan dari Penyuntingan Retroaktif):**
  - `docs/arsip/*`
  - `docs/spesifikasi/SKPL_PahaMIn_INTERCORP_v1.4.md`
  - `docs/perancangan/DPPL_PahaMIn_INTERCORP_v1.4.md`
  - `docs/qa/sprint-0-spesifikasi-dan-audit.md` s.d. `docs/qa/sprint-3-rencana-uat-keamanan.md`
  - Dokumen historis hanya diberi penanda status arsip/historis yang jelas (tanpa menyunting isi historisnya). Dokumen pengalihan (`[Dipindahkan]`) diselaraskan label pengalihannya menuju dokumen standar aktif.

---

## 2. Aturan Judul, Label Tabel, dan Penggunaan Ampersand (`&`)

### 2.1 Bahasa pada Judul Seksi dan Label Tabel (`E-01`, `E-05`)
1. Judul dokumen, judul seksi (`#` s.d. `######`), dan nama kolom tabel wajib menggunakan **bahasa Indonesia** sebagai bentuk utama.
2. Istilah bahasa Inggris dapat dicantumkan dalam tanda kurung (cetak miring) hanya pada **kemunculan pertama** atau apabila diperlukan untuk pemetaan standar internasional/artefak resmi.
3. Judul dan label yang muncul berulang lintas dokumen wajib memakai satu padanan baku pada tabel berikut:

| Bentuk Campuran / Inggris yang Dihindari | Padanan Baku Resmi (Gunakan Secara Konsisten) |
|---|---|
| `Functional Description of the Software` | `Deskripsi Fungsional Perangkat Lunak` |
| `Functional Requirements` | `Kebutuhan Fungsional` *(boleh ditambah kode kelompok, mis. `(FR)`)* |
| `Non-Functional Requirements` | `Kebutuhan Nonfungsional` *(boleh ditambah `(NFR)`)* |
| `Documentation Inventory` | `Inventaris Dokumentasi` |
| `Repository Inventory` | `Inventaris Repositori` |
| `Missing Documentation` | `Dokumentasi yang Belum Tersedia` |
| `Implementation Consistency Matrix` | `Matriks Konsistensi Implementasi` |
| `Introductory Manual` | `Panduan Pengantar` |
| `Installation Instructions` | `Petunjuk Instalasi` |
| `System Administrator's Guide` | `Panduan Administrator Sistem` |
| `Troubleshooting` | `Pemecahan Masalah` |
| `Deployment & Operasi` | `Penerapan Sistem dan Operasi` |
| `Backup, Rollback & Pemulihan Insiden` | `Pencadangan, Rollback, dan Pemulihan Insiden` |
| `Entry & Exit Criteria` | `Kriteria Masuk dan Keluar` |
| `Defect Log` *(berdiri sendiri)* | `Catatan Cacat` *(dapat ditulis `Catatan Cacat (Defect Log)` pada kemunculan pertama)* |
| `Revision History` | `Riwayat Revisi` |
| `Gaps & Recommended Hardening` | `Celah Keamanan dan Rekomendasi Penguatan` |

### 2.2 Aturan Penggunaan Ampersand (`&`) (`E-02`)
1. **Dalam kalimat naratif dan daftar berpoin:** Dilarang menggunakan ` & `. Gunakan kata hubung **`dan`**.
2. **Dalam judul bagian (`#` s.d. `######`):** Gunakan **`dan`** (contoh: `Penerapan Sistem dan Operasi`, `Pencadangan, Rollback, dan Pemulihan Insiden`, `Pengaturan, Notifikasi Aktif, dan Bantuan`).
3. **Pengecualian terbatas:** Simbol `&` hanya diperbolehkan pada:
   - Nama resmi merek, produk, metode, atau singkatan mapan yang memang memakai `&` (mis. `Q&A`);
   - Ekspresi kode, operator logika/bitwise, URL query string, atau sintaks bahasa pemrograman di dalam blok kode / backtick;
   - Label sangat ringkas di sel tabel yang memang berbatas ruang, jika penggunaan `dan` mengorbankan keterbacaan kolom sempit.

---

## 3. Standar Status Dokumen, Keputusan, dan Pengujian (`E-03`)

Untuk menghilangkan ambiguitas antara status enum lintas alat/tata kelola dan narasi biasa:
1. **Nilai enum status teknis** ditulis dalam tanda backtick (atau di kolom tabel berlegenda) dengan format seragam dan dijelaskan oleh **Legenda Status** pada kebijakan ini maupun pada dokumen yang menggunakannya.
2. **Narasi kalimat** menggunakan padanan bahasa Indonesia baku pada tabel di bawah ini, dan **tidak** mencampur istilah status bebas di luar daftar resmi (mis. hindari variasi bebas seperti `"Approved for Operational Use"` tanpa memisahkan nilai enum `` `Approved` ``).

### 3.1 Status Metadata Dokumen (`DOCUMENTATION_VERSIONING_POLICY.md`)

| Enum Resmi | Padanan Naratif Baku | Makna Operasional |
|---|---|---|
| `` `Draft` `` | `Draf` | Dokumen masih dalam penyusunan atau pemutakhiran awal. |
| `` `In Review` `` | `Dalam Peninjauan` | Dokumen selesai disusun dan sedang ditinjau secara teknis/QA/editorial. |
| `` `Approved` `` | `Disetujui` | Dokumen telah ditinjau dan disahkan sebagai acuan resmi rilis terkait. |
| `` `Superseded` `` | `Digantikan` | Dokumen tidak lagi menjadi acuan aktif karena digantikan versi/dokumen lebih baru. |
| `` `Historical Baseline / Archived` `` | `Baseline Historis / Diarsipkan` | Catatan historis atau arsip fase terdahulu; dipertahankan utuh dan tidak disunting ulang. |

### 3.2 Status Keputusan Arsitektur (ADR)

| Enum Resmi | Padanan Naratif Baku | Makna Operasional |
|---|---|---|
| `` `Proposed` `` | `Diusulkan` | Usulan keputusan atau peningkatan yang belum diputuskan/diimplementasikan. |
| `` `Accepted` `` | `Diterima` | Keputusan arsitektur yang telah disetujui dan berlaku pada sistem. |
| `` `Deprecated` `` | `Ditinggalkan` | Keputusan lama yang tidak lagi dianjurkan penggunaannya. |
| `` `Superseded` `` | `Digantikan` | Keputusan yang digantikan oleh ADR lain secara eksplisit. |

### 3.3 Status Aturan Bisnis, Inventaris, dan Realisasi Kebutuhan

| Enum Resmi | Padanan Naratif Baku | Makna Operasional |
|---|---|---|
| `` `Existing` `` | `Sudah Ada` | Aturan atau komponen sudah diimplementasikan dan aktif di kode sumber. |
| `` `Partial` `` | `Sebagian` | Implementasi atau pemenuhan baru mencakup sebagian syarat atau jalur eksekusi. |
| `` `Documented but Unverified` `` | `Terdokumentasi, Belum Diverifikasi` | Tercatat di spesifikasi/desain, belum memiliki verifikasi otomatis atau live. |
| `` `Missing` `` | `Belum Tersedia` | Artefak atau implementasi yang disyaratkan belum tersedia pada repositori. |
| `` `Proposed` `` | `Diusulkan` | Rancangan atau aturan baru yang direkomendasikan untuk tahap berikutnya. |

> **Pengecualian Resmi Konvensi Riwayat Fase (`Implemented (<versi>)`):** Pada tabel realisasi kebutuhan fungsional ([`functional-requirements.md`](../requirements/functional-requirements.md)), format khusus `Implemented (<versi>)` (seperti `Implemented (\`v1.0.0+\`)`, `Implemented (\`v1.3.0\` \`P0\`)`, atau `Implemented (\`P2\`)`) ditetapkan sebagai konvensi resmi untuk mempertahankan jejak versi dan paket rilis implementasi tanpa kehilangan informasi historis fase. Format ini setara dengan enum `` `Existing` `` dan tidak boleh dipaksa diubah menjadi `` `Existing` `` polos apabila penghilangan tag versi mengurangi keterlacakan rilis.

### 3.4 Status Verifikasi dan Pengujian (`TRACEABILITY_MAINTENANCE_GUIDELINES.md`)

Dokumen pengujian (`DUPL.md`, `test-plan.md`, `test-case.md`, `traceability-matrix.md`) wajib menggunakan kalimat faktual dan **membedakan secara tegas** antara:
- Direncanakan untuk diuji;
- Sudah diuji;
- Lulus;
- Gagal;
- Belum diverifikasi;
- Terhambat;
- Hanya diuji dengan *mock* atau simulasi.

| Enum Resmi Verifikasi | Padanan Naratif Baku | Makna Operasional |
|---|---|---|
| `` `Not Implemented` `` | `Belum Diimplementasikan` | Spesifikasi tersedia, tetapi implementasi kode belum dibangun. |
| `` `Implemented (Unverified)` `` | `Diimplementasikan (Belum Diverifikasi)` | Kode tersedia di repositori, belum memiliki bukti uji otomatis maupun live. |
| `` `Unit Tested` `` | `Teruji Unit` | Lulus pengujian unit/skema lokal dengan dependensi terisolasi (*mock*). |
| `` `Integration Tested` `` | `Teruji Integrasi` | Alur antar-komponen atau rute API teruji bersama di lingkungan lokal/terisolasi. |
| `` `Live Verified` `` | `Terverifikasi Live` | Terverifikasi langsung *end-to-end* terhadap Supabase, Edge Function, dan penyedia AI aktif. |
| `` `Pending Live Verification` `` | `Menunggu Verifikasi Live` | Kode dan uji unit tersedia, tetapi pembuktian runtime live/performa/WCAG belum dijalankan. |
| `` `Partial / Needs Alignment` `` | `Sebagian / Perlu Penyelarasan` | Terpenuhi sebagian atau masih terdapat perbedaan antara dokumen, kontrak, dan kode. |
| `` `Blocked` `` | `Terhambat` | Eksekusi terhambat prasyarat eksternal atau batasan lingkungan (mis. jaringan/sandbox). |

Padanan naratif untuk status hasil kasus uji individual:

| Label Enum / Hasil | Padanan Naratif Baku |
|---|---|
| `` `PASS` `` / `` `Pass` `` | `Lulus` |
| `` `FAIL` `` / `` `Fail` `` | `Gagal` |
| `` `PARTIAL` `` / `` `Partial` `` | `Sebagian` |
| `` `NOT VERIFIED` `` / `` `Not Verified` `` | `Belum Diverifikasi` |
| `` `PENDING VERIFICATION` `` / `` `Pending Verification` `` | `Menunggu Verifikasi` |
| `` `BLOCKED` `` / `` `Blocked` `` | `Terhambat` |

### 3.5 Status Audit Konsistensi Implementasi vs Dokumentasi

Setiap dokumen audit yang memakai status berikut wajib mencantumkan legenda di bagian atas matriksnya:

| Enum Resmi Audit | Padanan Naratif |
|---|---|
| `` `MATCH` `` | `Sesuai` |
| `` `PARTIAL` `` | `Sebagian` |
| `` `MISMATCH` `` | `Tidak Sesuai` |
| `` `NOT IMPLEMENTED` `` | `Belum Diimplementasikan` |
| `` `NOT DOCUMENTED` `` | `Belum Didokumentasikan` |
| `` `NOT VERIFIED` `` | `Belum Diverifikasi` |

---

## 4. Aturan Kemunculan Pertama dan Glosarium Resmi (`E-04`, `E-06`)

### 4.1 Aturan Kemunculan Pertama Istilah Teknis (`E-04`)
Istilah rekayasa perangkat lunak berbahasa Inggris tidak perlu diterjemahkan secara paksa apabila terjemahan justru mengaburkan makna. Namun, **pada kemunculan pertama di dalam suatu dokumen aktif**, penulis wajib memperkenalkan padanan atau penjelasan singkat dengan pola:

> **padanan bahasa Indonesia (*istilah Inggris*)** — atau — ***istilah Inggris* (penjelasan singkat)**

Setelah diperkenalkan, gunakan satu bentuk secara konsisten di seluruh dokumen tersebut.

| Istilah Asing | Bentuk Baku Kemunculan Pertama | Penggunaan Lanjutan yang Disarankan |
|---|---|---|
| *requirement traceability* | `keterlacakan kebutuhan (*requirement traceability*)` | `keterlacakan kebutuhan` atau `keterlacakan` |
| *deployment* | `penerapan sistem (*deployment*)` | `penerapan sistem` atau `*deployment*` |
| *rollback* | `pemulihan ke versi sebelumnya (*rollback*)` | `*rollback*` |
| *asynchronous processing* | `pemrosesan asinkron (*asynchronous processing*)` | `pemrosesan asinkron` |
| *optimistic locking* | `penguncian optimistis (*optimistic locking*)` | `penguncian optimistis` |
| *Human-in-the-Loop* | `keterlibatan manusia dalam proses (*Human-in-the-Loop* / HITL)` | `pola HITL` |
| *polling* | `pengecekan berkala (*polling*)` | `*polling*` |
| *gateway* | `gerbang layanan (*gateway*)` | `*gateway*` |
| *embedding* | `vektor semantik (*embedding*)` | `*embedding*` |
| *chunking* | `pemecahan teks (*chunking*)` | `*chunking*` |
| *rate limiter* | `pembatas laju permintaan (*rate limiter*)` | `pembatas laju permintaan` atau `*rate limiter*` |
| *fallback* | `mekanisme cadangan (*fallback*)` | `*fallback*` |
| *End-User Manual* | `Panduan Pengguna Akhir (*End-User Manual*)` | `Panduan Pengguna` |

### 4.2 Glosarium Istilah Teknis Baku (`E-06`)

| Gunakan Secara Konsisten (Narasi Indonesia) | Hindari Variasi Campuran Tanpa Alasan | Keterangan / Pengecualian |
|---|---|---|
| `basis data` | `database` | Kecuali pada nama layanan resmi (mis. *Supabase Database*), kode, atau judul dokumen tetap. |
| `antarmuka pengguna` | `interface` / `user interface` tanpa konteks | Dapat ditulis `antarmuka pengguna (UI)` pada kemunculan pertama. |
| `kebutuhan fungsional` | `functional requirement` | Tetap pertahankan kode `FR-*` dan singkatan `FR`. |
| `kebutuhan nonfungsional` | `non-functional requirement` | Tetap pertahankan kode `NFR-*` dan singkatan `NFR`. |
| `kasus penggunaan` | `use case` | Boleh tetap `use case` pada nama artefak baku (`Use Case` `UC-01`) jika sudah menjadi label indeks. |
| `aturan bisnis` | `business rule` | Tetap pertahankan kode `BR-*` dan singkatan `BR`. |
| `kriteria penerimaan` | `acceptance criteria` | Boleh dicantumkan `(*acceptance criteria*)` pada kemunculan pertama. |
| `keterlacakan` | `traceability` | Kecuali nama artefak resmi `RTM` (*Requirement Traceability Matrix*). |
| `pengujian` | `testing` | Kecuali istilah baku seperti `Unit Test`, `Vitest`, atau `Integration Test` saat merujuk kategori alat/suite. |
| `pencadangan` | `backup` | Boleh ditulis `pencadangan (*backup*)` pada kemunculan pertama. |
| `penerapan sistem` | `deployment` | Boleh ditulis `penerapan sistem (*deployment*)` pada kemunculan pertama; istilah `deploy` atau `deployment` tetap diizinkan pada konteks teknis spesifik (mis. platform *Render/Vercel*) setelah dikenalkan. |

Istilah teknis berbahasa Inggris tetap dipertahankan apabila merujuk pada nama resmi teknologi, protokol, pustaka, kerangka kerja (*framework*), API, pola arsitektur, atau kode sumber (contoh: `Next.js`, `FastAPI`, `Supabase`, `pgvector`, `Zustand`, `Zod`, `PyMuPDF`, `Ollama`, `Gemini`, `Row Level Security` / `RLS`, `PKCE`, `CSRF`, `CSP`, `JWT`, `REST`, `HTTP`, `JSON`, `CSV`, `SVG`, `Mermaid`, `WCAG 2.2 AA`).

---

## 5. Pedoman Gaya Berdasarkan Jenis Dokumen

| Jenis Dokumen | Gaya Bahasa yang Wajib Diterapkan | Ketentuan Khusus |
|---|---|---|
| **SKPL dan Kebutuhan** (`docs/requirements/`) | Normatif, spesifik, tidak ambigu, dapat diuji. | Satu makna utama per butir; sebutkan aktor/komponen, kondisi pemicu, perilaku yang diharapkan, dan ukuran terverifikasi; hindari kata subjektif tanpa ambang ukur (`cepat`, `mudah`, `optimal`, `aman`). |
| **Aturan Bisnis** (`business-rules.md`) | Kondisi dan konsekuensi dinyatakan eksplisit. | Pisahkan pemicu, perilaku yang diharapkan, pengecualian, dan status realisasi secara jelas. |
| **Kasus Penggunaan** (`use-case-specification.md`) | Prosedural, berurutan, konsisten antara aktor dan sistem. | Gunakan kalimat aktif berpola `<Aktor> melakukan ...` -> `Sistem memvalidasi/menampilkan ...`. |
| **DPPL dan Perancangan** (`docs/design/`, `docs/perancangan/`) | Teknis, deskriptif, konsisten dengan arsitektur aktual. | Bedakan secara eksplisit keputusan yang sudah diterima (`Accepted`), usulan (`Proposed`), dan kondisi kode aktual. |
| **ADR** (`docs/decisions/`) | Analitis dan terstruktur. | Pisahkan konteks, opsi yang dipertimbangkan, keputusan final, alasan penolakan opsi lain, dan konsekuensi. |
| **Kontrak API** (`api-contract.md`) | Presisi dan deterministik. | Dilarang menerjemahkan identifier, nama *field* JSON, *header*, *endpoint*, atau kode error. |
| **RTM** (`traceability-matrix.md`) | Ringkas, faktual, dapat ditelusuri dua arah. | Seluruh path berkas kode dan berkas uji wajib terverifikasi ada di repositori. |
| **DUPL, Rencana Uji, Kasus Uji** (`docs/testing/`) | Objektif, terukur, berbasis bukti. | Jangan pernah mengubah status pengujian demi memperindah bahasa; pisahkan uji unit/mock dari verifikasi live. |
| **Tata Kelola** (`docs/governance/`) | Normatif, konsisten, tidak membuka interpretasi ganda. | Semua mekanisme perubahan dan kriteria gerbang rilis dinyatakan terukur. |
| **Panduan Pengguna** (`docs/panduan/USER_MANUAL.md`) | Sederhana, instruksional, mudah diikuti mahasiswa/admin. | **Pertahankan nama tombol, menu, rute, dan label UI persis sesuai teks aktual pada antarmuka aplikasi (`web/`).** |
| **Prompt AI** (`docs/prompts/`) | Instruksi tegas, tidak saling bertentangan, prioritas aturan jelas. | Hindari instruksi yang bentrok dengan `.cursorrules` atau `AGENTS.md`. |
| **Arsip dan Historis** (`docs/arsip/`, `*_v1.4.md`, `sprint-*`) | Pertahankan konteks historis. | Tidak disunting ulang agar seragam secara retroaktif; cukup beri penanda status historis yang jelas. |

---

## 6. Aturan Perlindungan Konten Teknis

Saat melakukan penyuntingan editorial, penyunting atau agen AI **DILARANG KERAS** mengubah elemen berikut hanya demi konsistensi bahasa:

1. **ID Artefak dan Referensi:** `FR-*`, `NFR-*`, `BR-*`, `UC-*`, `TC-*`, `ADR-*`, `DD-*`, `DT-*`, `STT-*`, `KD-*`, `DEF-*`, `GOV-*`, `AUD-*`, `QA-*`.
2. **Kontrak API dan HTTP:** nama *endpoint*, metode HTTP (`GET`, `POST`, `PATCH`, `DELETE`), nama parameter, *payload*, struktur *response*, dan kode status HTTP (`200`, `202`, `400`, `401`, `403`, `404`, `409`, `429`, `500`, `503`).
3. **Skema Basis Data:** nama tabel, kolom, *constraint*, enum SQL, fungsi RPC, *trigger*, kebijakan RLS, dan nama berkas migrasi.
4. **Identitas Kode dan Lingkungan:** nama variabel lingkungan (*environment variable*), path berkas, direktori, fungsi, kelas, store, skema Zod/Pydantic, *package*, *framework*, dan pustaka.
5. **Parameter dan Target Kuantitatif:** seluruh angka batas, *threshold*, *timeout*, ukuran berkas, jumlah halaman, jumlah token, dan target performa.
6. **Fakta Historis dan Verifikasi:** status implementasi aktual, hasil pengujian (`209/209`, dsb.), bukti uji, tanggal, versi semantik, *commit hash*, dan *tag* rilis.
7. **Kekuatan Normatif:** makna mengikat dari `WAJIB`/`MUST`, `SEBAIKNYA`/`SHOULD`, `BOLEH`/`MAY`, dan larangan mutlak `DILARANG`.

Apabila selama penyuntingan ditemukan kalimat yang tampak tidak jelas atau ambigu secara teknis, **jangan menebak maksud penulis dan jangan mengubah spesifikasi teknisnya** — catat butir tersebut pada laporan klarifikasi terpisah untuk ditinjau pemilik dokumen.

---

## 7. Riwayat Revisi

| Versi | Tanggal | Perubahan Ringkas | Dasar |
|---|---|---|---|
| `1.0.0` | `2026-12-27` | Penetapan kebijakan bahasa formal, standar judul/label, aturan ampersand, legenda status terpadu, glosarium resmi, dan aturan perlindungan konten teknis (tindak lanjut P1 audit editorial). | [Laporan Audit Bahasa dan Kualitas Editorial](../audit/editorial-language-audit.md) |
