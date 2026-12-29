# Laporan Koreksi Terkendali DPPL PahaMIn (`DOC-DPPL-CONTROLLED-CORRECTION-001`)

**ID Laporan:** `AUD-DPPL-COR-001`  
**Judul:** Laporan Koreksi Terkendali Tahap 3.1 — Penyelesaian `VER-DPPL-001` s.d. `VER-DPPL-006` pada `DPPL.md v2.4.1`  
**Versi Dokumen Laporan:** `1.0.0`  
**Tanggal:** `2026-12-29`  
**Status:** `Draft` *(Laporan hasil koreksi terkendali menunggu verifikasi independen ulang)*  
**Peran Penanggung Jawab:** Senior Software Architect dan Technical Documentation Engineer  
**Dasar Penugasan:** Tindak lanjut temuan `VER-DPPL-001` s.d. `VER-DPPL-006` pada [`DOC-DPPL-INDEPENDENT-VERIFICATION-001.md`](DOC-DPPL-INDEPENDENT-VERIFICATION-001.md) (`Verdict: REQUIRES CORRECTION`) serta pemutakhiran [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md)  
**Dokumen Target yang Diubah:** [`docs/design/DPPL.md`](../design/DPPL.md) (`2.4.0` -> `2.4.1`) dan [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`1.3.0` -> `1.3.1`)  
**Versi Rilis Aplikasi Acuan:** PahaMIn `v2.0.0` (`c8a3011e3b527819b2b79b4af002d799e31db103` pada tag lokal `v2.0.0`; `37d39cf138b9f86cb798d0a0b7e5438c4c75d09f` pada catatan `origin`; `HEAD` `main` `f1641865fc9946b404d636727b74964e85f21675`)  

---

## 1. Executive Summary dan Verdict

Koreksi terkendali Tahap 3.1 telah dilaksanakan terhadap dokumen induk [`DPPL.md`](../design/DPPL.md) (`2.4.0` -> `2.4.1`, inkremen `PATCH` sesuai [`DOCUMENTATION_VERSIONING_POLICY.md`](../governance/DOCUMENTATION_VERSIONING_POLICY.md) / `GOV-VER-001`) serta [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`1.3.0` -> `1.3.1`) untuk menutup enam temuan hasil audit independen Tahap 3 (`VER-DPPL-001` s.d. `VER-DPPL-006`). Seluruh suntingan dibatasi ketat pada dua berkas target dan pembuatan laporan ini tanpa menyentuh `SKPL.md`, `DUPL.md`, `traceability-matrix.md`, berkas modular `docs/design/*.md` atau `docs/perancangan/*`, *source code*, migrasi SQL, konfigurasi CI/Docker, maupun ADR.

Ringkasan perbaikan per temuan:
- **`VER-DPPL-001` (`DPPL.md` §3.3 sub 3):** Memisahkan secara faktual `6` fungsi *trigger* dengan `REVOKE ALL ... FROM public, anon, authenticated` eksplisit dari `3` fungsi *trigger* tanpa `REVOKE ALL` (`periksa_kuota_dokumen`, `cegah_file_yatim`, `periksa_bukti_unggah`), menjelaskan sifat sintaksis SQL `RETURNS trigger` tanpa klaim keamanan intrinsik, mencatat kemungkinan pemanggilan RPC *authenticated* atas `sesi_aktif()` dan `tugas_milik_pengguna()` apabila schema `public` diekspos PostgREST, menegaskan `REVOKE ALL` pada `hitung_streak_belajar()`, serta membatasi kesimpulan pada `11` berkas migrasi SQL lokal.
- **`VER-DPPL-002` (`DPPL.md` §5 sub §8.1):** Menata ulang *sequence diagram* ke empat blok jelas (A–D) agar menempatkan `getMaintenanceStatus()` pada `web/proxy.ts` **sebelum** `AUTH_PATHS` tanpa *bypass* untuk `/login` (*bypass* hanya `/admin`, `/maintenance`, `/api`), memisahkan `establishAdminSessionFromLogin()` (*Server Action* pengembali `boolean`) dari `LoginForm` (`router.replace("/admin")`), mengisolasi `SELECT dokumen` hanya pada `RuangPahamPage` (bukan `/admin`), serta menambahkan catatan mode demo in-memory `demo.ts` dan status runtime `NOT RUN`.
- **`VER-DPPL-003` (`DPPL.md` §5 sub §1.2–§1.3 DFD Level 1):** Menghilangkan aliran terlarang `D10 -.-> M` (store ke aktor) dan `D5 --> D1` (store ke store): `D10` (`pengaturan_sistem`) dan `D7` (`admin_pahamin`) dibaca oleh proses `P1` (`1.0` yang memetakan `web/proxy.ts`) untuk mengalihkan non-admin ke `/maintenance`, sedangkan pemicuan `perbarui_streak_belajar()` ke `D1` dimodelkan melalui proses `P4` (`4.0`) saat mutasi `pesan_chat` (`D5`).
- **`VER-DPPL-004` (`DPPL.md` header, §3.1–§3.16, dan §5):** Menyelaraskan seluruh sub-header aktif (`Versi Bagian (Konsolidasi Induk)`, `Terakhir Diperbarui`, dan `Status` termasuk penambahan `Status` pada `§3.4`) ke `2.4.1`, `2026-12-29`, `Draft`, dan referensi aplikasi `v2.0.0`, sambil mempertahankan tanggal serta versi historis (`1.0–2.4.0`, `2026-12-27`, `v1.3.0 + Working Tree P2` sebagai catatan arsip modular `DOC-R05`).
- **`VER-DPPL-005` (`DPPL.md` §3.4 sub 2.9, §3.5 sub 2, dan §4 `ADR-13`):** Mendokumentasikan perbedaan skema backend (`confirmTaskInputSchema`: `{ clientId, title, quadrant, deadline }`) vs *fallback* klien (`useMatrixStore.addTask()` dengan `{ judul, quadrant, deadline, confirmPastDeadline, matkulId }` ditambah `syncTaskLinks`), perilaku simpan sekuensial per item, risiko *partial save* (`failedItems` kembali ke `"draft"` sementara item sebelum titik gagal sudah tersimpan), ketiadaan *rollback* lintas item maupun deduplikasi server lintas muat ulang, serta kebutuhan keputusan lanjutan sambil menjaga `ADR-13` tetap `Proposed`.
- **`VER-DPPL-006` (`DPPL.md` §3.9 sub 3):** Memisahkan konfigurasi `.github/workflows/ci.yml` (`python-version: "3.10"`) dari citra kontainer `api/Dockerfile` (`FROM python:3.12-slim`) secara netral tanpa menandainya sebagai cacat implementasi sebelum analisis kompatibilitas terpisah.

Sesuai batas kontrol koreksi dan independensi audit (`§H`), `VER-DPPL-001` s.d. `VER-DPPL-006` dan `DOC-R04` berstatus **`RESOLVED-UNVERIFIED`** hingga auditor independen memeriksa hasil akhir pada `DPPL.md v2.4.1`, sementara `DOC-C01`, `DOC-C03`, `DOC-R05`, `DOC-R09`, dan `DOC-R10` tetap **`OPEN`**.

**Verdict Akhir:** **`CORRECTED — PENDING INDEPENDENT RE-VERIFICATION`**

---

## 2. Initial Git State dan Baseline Koreksi

Pencatatan kondisi repositori awal sebelum penyuntingan Tahap 3.1 (mempertahankan seluruh perubahan pengguna dan hasil Tahap 1–3):

| Atribut Repositori | Baseline Sebelum Koreksi Tahap 3.1 | Kondisi Akhir Pasca-Koreksi Tahap 3.1 |
|---|---|---|
| **Branch aktif** | `main` (tanpa perpindahan branch) | `main` *(tetap; remote tidak di-*fetch*)* |
| **`HEAD` commit** | `f1641865fc9946b404d636727b74964e85f21675` | `f1641865fc9946b404d636727b74964e85f21675` *(tidak berubah)* |
| **Staged files** | `0` berkas | `0` berkas *(tidak berubah)* |
| **Modified tracked files (`M`)** | `6` berkas: `DPPL.md` (`+3059/-11` sebelum 3.1), `RELEASE_BASELINE.md` (`+19/-11`), `TRACEABILITY_MAINTENANCE_GUIDELINES.md` (`+10/-1`), `SKPL.md` (`+760/-11`), `DUPL.md` (`+384/-95`), `traceability-matrix.md` (`+68/-59`) | Tetap **`6` berkas** yang sama; `5` berkas di luar cakupan mempertahankan `git diff --numstat` persis tanpa perubahan; hanya `DPPL.md` berubah untuk koreksi `2.4.1` |
| **Untracked entries (`??`)** | `14` entri (termasuk `DOCUMENTATION-AUDIT-REGISTER.md` `v1.3.0`, `DOC-DPPL-CONTROLLED-REVISION-001.md`, dan `DOC-DPPL-INDEPENDENT-VERIFICATION-001.md`) | `14` entri pra-ada dipertahankan utuh (hanya `DOCUMENTATION-AUDIT-REGISTER.md` dimutakhirkan `1.3.0` -> `1.3.1`) ditambah `1` laporan ini (`15` entri `??` total) |
| **Status working tree** | **Tidak bersih** (memuat modifikasi pengguna dan artefak audit Tahap 1–3) | **Tidak bersih** *(perubahan pengguna dan historis terjaga utuh)* |
| **Versi Dokumen dan Aplikasi** | `DPPL.md v2.4.0` (`Draft`), `AUD-REG-001 v1.3.0` (`Draft`), Aplikasi `v2.0.0` | `DPPL.md v2.4.1` (`Draft`), `AUD-REG-001 v1.3.1` (`Draft`), Aplikasi `v2.0.0` |

---

## 3. Ringkasan Resolusi Temuan (`VER-DPPL-001` s.d. `VER-DPPL-006`)

| Finding ID | Severity | Category | Lokasi Sasaran (`DPPL.md v2.4.1`) | Tindakan Koreksi | Status Pasca-Koreksi |
|---|---|---|---|---|---|
| `VER-DPPL-001` | `MEDIUM` | `Defect` | `§3.3` sub 3 (Kebijakan Keamanan dan Fungsi SQL, baris `347–368`) | Memisahkan `6` fungsi *trigger* dengan `REVOKE ALL` vs `3` tanpa `REVOKE ALL`, menjelaskan `RETURNS trigger`, dan mencatat hak RPC `authenticated` *helper* RLS | `RESOLVED-UNVERIFIED` |
| `VER-DPPL-002` | `MEDIUM` | `Inconsistency` | `§5` sub `8.1` (*Sequence* Login dan Proteksi Sesi, baris `2810–2876`) | Mengurutkan `getMaintenanceStatus()` sebelum `AUTH_PATHS` (tanpa *bypass* `/login`), memisahkan `establishAdminSessionFromLogin(): boolean` dan `LoginForm`, serta memisahkan `RuangPahamPage` vs `/admin` | `RESOLVED-UNVERIFIED` |
| `VER-DPPL-003` | `MEDIUM` | `Defect` | `§5` sub `1.2`–`1.3` (DFD Level 1 dan Kamus Data, baris `2961–3053`) | Menghilangkan aliran `D10 -.-> M` dan `D5 --> D1`; menyalurkan `D10`/`D7` melalui proses `P1` (`web/proxy.ts`) dan `perbarui_streak_belajar()` melalui `P4` ke `D1` | `RESOLVED-UNVERIFIED` |
| `VER-DPPL-004` | `LOW` | `Governance Gap` | Header, `§3.1–§3.16`, `§5` (sub-header internal) | Menyelaraskan sub-header aktif ke `2.4.1` / `2026-12-29` / `Draft` / target `v2.0.0` sambil menjaga catatan historis modular `v2.1.0`/`v2.2.0`/`2026-12-27`/`v1.3.0` | `RESOLVED-UNVERIFIED` |
| `VER-DPPL-005` | `LOW` | `Documentation Gap` | `§3.4` (2.9 baris `508`), `§3.5` (2 baris `573`), dan `§4` (`ADR-13` baris `1486`) | Menambahkan risiko *partial save* sekuensial `useMatrixStore.addTask()`, divergensi `confirmTaskInputSchema` vs *fallback*, dan ketiadaan *rollback*/idempotensi server; `ADR-13` tetap `Proposed` | `RESOLVED-UNVERIFIED` |
| `VER-DPPL-006` | `LOW` | `Inconsistency` | `§3.9` sub 3 (Topologi Kontainer dan CI/CD, baris `842–852`) | Memisahkan `.github/workflows/ci.yml` (`Python 3.10`) dari `api/Dockerfile` (`python:3.12-slim`) secara faktual tanpa klaim cacat | `RESOLVED-UNVERIFIED` |

---

## 4. `VER-DPPL-001` — Koreksi `REVOKE ALL` dan Hak Eksekusi SQL (`§3.3`)

### Bukti Primer yang Diverifikasi
1. [`202611180001_forms.sql`](../../backend/supabase/migrations/202611180001_forms.sql): `public.buat_profil()` (baris `33`, `REVOKE ALL` baris `40`), `public.sesi_aktif()` (baris `44`, `REVOKE ALL ... FROM public, anon; GRANT EXECUTE TO authenticated` baris `53–54`), `public.periksa_kuota_dokumen()` (baris `78`, **tanpa** `REVOKE ALL`), dan `public.cegah_file_yatim()` (baris `107`, **tanpa** `REVOKE ALL`).
2. [`202611180002_upload_receipts.sql`](../../backend/supabase/migrations/202611180002_upload_receipts.sql): `public.periksa_bukti_unggah()` (baris `6`, **tanpa** `REVOKE ALL`).
3. [`202612040002_profil_tugas_umpan_balik.sql`](../../backend/supabase/migrations/202612040002_profil_tugas_umpan_balik.sql): `catat_waktu_perubahan()` (baris `27`, `REVOKE ALL` baris `35`), `hitung_streak_belajar(p_user_id)` (baris `63`, `REVOKE ALL` baris `82`), dan `perbarui_streak_belajar()` (baris `91`, `REVOKE ALL` baris `109`).
4. [`202612260002_p1_features.sql`](../../backend/supabase/migrations/202612260002_p1_features.sql): `selaraskan_status_tugas()` (baris `119`, `REVOKE ALL` baris `152`), `periksa_kuota_dokumen()` (`CREATE OR REPLACE FUNCTION` baris `183` yang menimpa definisi awal dan menyebabkan selisih `22` deklarasi vs `21` fungsi unik, **tanpa** `REVOKE ALL`), serta `periksa_arsip_dokumen()` (baris `200`, `REVOKE ALL` baris `215`).
5. [`202612260003_p2_features.sql`](../../backend/supabase/migrations/202612260003_p2_features.sql): `tugas_milik_pengguna(p_tugas_id)` (baris `30`, `REVOKE ALL FROM public, anon; GRANT EXECUTE TO authenticated` baris `41–42`) dan `cegah_siklus_tugas()` (baris `89`, `REVOKE ALL` baris `121`).

### Perbaikan pada `DPPL.md` (`§3.3` sub 3)
- Memecah `9` fungsi *trigger* internal menjadi dua kelompok faktual: **`6` fungsi dengan `REVOKE ALL ... FROM public, anon, authenticated` eksplisit** (`buat_profil`, `perbarui_streak_belajar`, `cegah_siklus_tugas`, `catat_waktu_perubahan`, `selaraskan_status_tugas`, `periksa_arsip_dokumen`) vs **`3` fungsi tanpa pernyataan `REVOKE ALL` di berkas migrasi** (`periksa_kuota_dokumen`, `cegah_file_yatim`, `periksa_bukti_unggah`).
- Menjelaskan sifat sintaksis `RETURNS trigger` bahwa fungsi tidak dapat dipanggil langsung lewat kueri `SELECT` atau PostgREST RPC biasa seperti fungsi skalar/tabel, **sekaligus** mencatat bahwa tanpa `REVOKE ALL FROM PUBLIC`, hak bawaan `PUBLIC` PostgreSQL tetap tercantum pada definisi migrasi sehingga ketiganya tidak diklaim dicabut haknya atau aman secara otomatis semata karena `RETURNS trigger`.
- Mencatat secara eksplisit bahwa `sesi_aktif()` dan `tugas_milik_pengguna(p_tugas_id)` (`SECURITY DEFINER`, `set search_path = ''`) memiliki `GRANT EXECUTE TO authenticated` pada schema `public` sehingga secara teknis tetap dapat dipanggil endpoint RPC PostgREST jika schema `public` diekspos, sementara `hitung_streak_belajar(p_user_id)` tetap mencabut seluruh izin lewat `REVOKE ALL`.
- Mempertahankan batas bukti secara ketat: kesimpulan hak eksekusi dan objek DDL hanya bersumber dari `11` berkas migrasi lokal tanpa inspeksi langsung `pg_proc` maupun konfigurasi eksposur schema API *live* (catatan `2026-12-27` diperlakukan historis).

---

## 5. `VER-DPPL-002` — Koreksi Sequence Diagram `§5.8.1` (`Maintenance`, `/login`, dan `/admin`)

### Bukti Primer yang Diverifikasi
1. [`web/proxy.ts`](../../web/proxy.ts): `AUTH_PATHS` di baris `23`, `MAINTENANCE_BYPASS_PREFIXES = ["/admin", "/maintenance", "/api"]` di baris `24`, pengecekan `bypassMaintenance` di baris `36`, pemanggilan `getMaintenanceStatus()` di baris `41` **sebelum** pengecekan `isAuthPage = AUTH_PATHS.includes(pathname)` di baris `58`, serta validasi `ADMIN_COOKIE` untuk redirect admin dari auth paths ke `/admin` di baris `100–103`.
2. [`web/app/admin/actions.ts`](../../web/app/admin/actions.ts): fungsi *Server Action* `establishAdminSessionFromLogin(): Promise<boolean>` pada baris `103–135` mengembalikan `boolean` (`true` atau `false`), bukan melakukan `redirect("/admin")` langsung dari dalam aksi tersebut.
3. [`web/components/auth/login-form.tsx`](../../web/components/auth/login-form.tsx): `LoginForm` memanggil `await establishAdminSessionFromLogin()` di baris `60` lalu menjalankan `router.replace("/admin")` (baris `63`) atau `router.replace(resolvePostAuthDestination(...))` (baris `69`).
4. [`web/app/ruang-paham/page.tsx`](../../web/app/ruang-paham/page.tsx) dan [`web/app/admin/page.tsx`](../../web/app/admin/page.tsx): kueri `SELECT` ke tabel `dokumen` hanya berada di `RuangPahamPage`, sedangkan `/admin` menampilkan `AdminContent` melalui RPC admin (`ringkasan_admin`, `monitoring_admin`, `pengguna_admin`, `umpan_balik_admin`, `status_maintenance`) tanpa membaca `dokumen` pengguna via RLS.

### Perbaikan pada `DPPL.md` (`§5` sub `8.1`)
- Memisahkan diagram menjadi empat blok berurutan:
  - **Blok A (`web/proxy.ts` sebelum `AUTH_PATHS`):** memanggil `getMaintenanceStatus()` lebih dulu dan mengalihkan permintaan non-admin yang tidak mengenai `/admin`, `/maintenance`, atau `/api` (termasuk `/login`) dengan HTTP `307` ke `/maintenance` saat `maintenance_aktif = true`.
  - **Blok B (`LoginForm` dan `establishAdminSessionFromLogin()`):** memisahkan peran `Server Action` (`admin/actions.ts`) yang mengeset *cookie* `ADMIN_COOKIE` serta mengembalikan `boolean` dari `LoginForm` yang menjalankan `router.replace("/admin")`.
  - **Blok C (`RuangPahamPage` vs `AdminPage`):** membatasi `SELECT ... FROM public.dokumen` hanya pada cabang `RuangPahamPage`, sementara cabang `/admin` memanggil lima RPC admin teragregasi.
  - **Blok D (`Logout`):** `signOut()` plus pembersihan `ADMIN_COOKIE` dan pengalihan keluar.
- Menambahkan catatan batas implementasi dan pembuktian: perilaku `demo.ts` (*in-memory state* tanpa RPC `status_maintenance()`) ketika `PAHAMIN_ADMIN_DEMO_PASSWORD` aktif tanpa `PAHAMIN_ADMIN_EMAIL`, dan status pengujian *hosting*/runtime yang tetap `NOT RUN`.

---

## 6. `VER-DPPL-003` — Koreksi Notasi DFD Level 1 (`§5.3`)

### Bukti Primer yang Diverifikasi
- Pada `DPPL.md v2.4.0`, diagram DFD Level 1 sebelumnya memuat panah `D10 -.-> M` (aliran langsung dari *data store* `pengaturan_sistem` ke aktor eksternal Mahasiswa `M`) dan `D5 --> D1` (aliran langsung antardata store `pesan_chat` ke `profil_pengguna`).

### Perbaikan pada `DPPL.md` (`§5` sub `1.2` dan `1.3`)
- Mengubah pemodelan *maintenance*: `D10 -->|"status_maintenance() (cache 10s)"| P1` dan `D7 -->|"Verifikasi bypass ADMIN_COOKIE"| P1`, lalu `P1 -->|"Alirkan redirect non-admin ke /maintenance saat aktif"| M`. Tabel Kamus Data proses `1.0` diselaraskan memetakan `D10`, `D7`, dan `getMaintenanceStatus()` / `verifyAdminToken()`.
- Menghilangkan `D5 --> D1` dengan mengalirkan pembaruan *streak* melalui proses `P4` (`4.0 Tanya Jawab RAG & Ekstraksi AI`): `P4 -->|"Picu trigger perbarui_streak_belajar() pasca-mutasi chat"| D1`, sejalan dengan entri proses `4.0` pada Kamus Data.
- Menambahkan catatan kaidah DFD eksplisit (`VER-DPPL-003`) di bawah diagram tanpa mengubah makna arsitektur sistem.

---

## 7. `VER-DPPL-004` — Penyelarasan Metadata Subbagian (`§3.1–§3.16` dan `§5`)

- **Metadata Dokumen Induk:** Diperbarui ke **`Versi Dokumen: 2.4.1`**, **`Status: Draft`**, **`Terakhir Diperbarui: 2026-12-29`**, mempertahankan referensi aplikasi **`PahaMIn v2.0.0`** serta riwayat perubahan `1.0–2.4.1`.
- **Sub-header `§3.1` s.d. `§3.9`:** Seluruh *Versi Bagian (Konsolidasi Induk)* dan *Terakhir Diperbarui* diselaraskan ke **`2.4.1`** dan **`2026-12-29`** (status `Draft`); pada `§3.4` (`api-contract.md`) ditambahkan baris `**Status:** \`Draft\`` untuk salinan konsolidasi induk sambil tetap mempertahankan catatan bahwa berkas modular `api-contract.md` terpisah belum memiliki baris `Status` (`DOC-R05`, `DOC-R10`). Versi historis berkas modular terpisah (`v2.1.0`/`v2.2.0`) tetap dicatat eksplisit sebagai keterangan arsip/ketergantungan `DOC-R05`.
- **Sub-header Diagram `§3.10` s.d. `§3.16`:** Diselaraskan ke `Terakhir Diperbarui: 2026-12-29 (konsolidasi dalam DPPL.md v2.4.1; sumber diagram modular historis bertanggal 2026-12-27 — DOC-R05)`.
- **Pengantar `§5` (*Class Diagram* dan *Pemodelan Prosedural*):** Konteks konsolidasi induk diselaraskan ke `DPPL.md v2.4.1`, `SKPL.md v2.4.1`, tanggal `2026-12-29`, dan target aplikasi `v2.0.0`, sambil mempertahankan catatan sumber historis bahwa berkas mandiri terdahulu disusun pada `v1.3.0` + *Working Tree `P2`* (`DOC-R05`).

---

## 8. `VER-DPPL-005` — Risiko Perilaku `FR-TASK-13` Backend vs Fallback Sekuensial

### Bukti Primer yang Diverifikasi
1. [`web/lib/tasks/confirm-tasks.ts`](../../web/lib/tasks/confirm-tasks.ts) (baris `12–21`) dan [`web/app/api/tasks/confirm/route.ts`](../../web/app/api/tasks/confirm/route.ts) (baris `8–14`): skema input API `confirmTaskInputSchema` mengirim `{ idempotencyKey, tasks: [{ clientId, title, quadrant, deadline }] }` tanpa `confirmPastDeadline` maupun `matkulId`, diteruskan via `forwardTaskRequest` ke `/tasks/confirm` (FastAPI `404`).
2. [`web/lib/stores/task-draft-store.ts`](../../web/lib/stores/task-draft-store.ts) (baris `297–475`) dan [`web/lib/stores/matrix-store.ts`](../../web/lib/stores/matrix-store.ts) (baris `367–393`, `464–582`): pada cabang *fallback*, `confirmDraft()` mengeksekusi perulangan `for` sekuensial memanggil `useMatrixStore.addTask()` (dengan `{ judul, quadrant, deadline, confirmPastDeadline, matkulId: sourceMatkulId }`, lalu `syncTaskLinks(tid, [sourceDocId])`). Bila terjadi kegagalan pada item di tengah daftar, item sebelum gagal sudah ter-*insert* ke tabel `tugas`, sedangkan item gagal dikumpulkan pada `failedItems` (`status` kembali menjadi `"draft"`).

### Perbaikan pada `DPPL.md` (`§3.4` sub 2.9, `§3.5` sub 2, dan `§4` baris `ADR-13`)
- Menambahkan uraian lengkap mengenai (1) perbedaan *payload schema* backend vs *fallback*, (2) eksekusi sekuensial per item beserta risiko *partial save*, dan (3) konsekuensi konsistensi karena tidak adanya transaksi/rollback atomik lintas item maupun deduplikasi `idempotencyKey` sisi server setelah muat ulang halaman.
- Mempertahankan status **`ADR-13` tetap `Proposed`** dan menyatakan bahwa keputusan mengenai penyimpanan atomik, mekanisme *rollback*/kompensasi, dan idempotensi server tetap memerlukan penetapan desain formal pada `ADR-13`.

---

## 9. `VER-DPPL-006` — Pemisahan Versi Python CI vs Container (`§3.9` sub 3)

- Memeriksa langsung [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (baris `14–36`, menetapkan `python-version: "3.10"` pada pekerjaan `backend`) dan [`api/Dockerfile`](../../api/Dockerfile) (baris `1`, menetapkan `FROM python:3.12-slim`).
- Mengoreksi `DPPL.md §3.9` sub 3 agar menyebut **`Python 3.10`** untuk alur kerja GitHub Actions CI dan **`python:3.12-slim`** untuk citra kontainer `api`, lengkap dengan catatan netral bahwa perbedaan minor versi tersebut dicatat apa adanya tanpa kesimpulan cacat implementasi sebelum analisis kompatibilitas khusus.

---

## 10. Verifikasi Silang Dependensi dan Kejujuran Status

1. **Proporsionalitas Status Register:** Sesuai syarat penugasan (`§H`), `VER-DPPL-001` s.d. `VER-DPPL-006` dan `DOC-R04` ditetapkan menjadi **`RESOLVED-UNVERIFIED`**, bukan `RESOLVED`, karena hasil Tahap 3.1 masih menunggu pemeriksaan ulang independen (*independent re-verification*), dokumen modular (`DOC-R05`) belum diubah, dan uji *live* (`DOC-R09`) masih belum dijalankan.
2. **Temuan Terbuka Dipertahankan (`OPEN` / `NOT RUN` / `BLOCKED`):**
   - `DOC-C01` (`OPEN`): konfirmasi `14` tabel, `14` RLS, `18+4` *policy* tetap dibedakan dari uji isolasi 2-akun `14` tabel (`TC-LIVE-01`) yang berstatus `NOT RUN`.
   - `DOC-C03` (`OPEN`): kode *fallback* `FR-TASK-13`, respon `404` FastAPI, risiko *partial save*, dan unit test *mock* tetap dipisahkan dari verifikasi *fallback live* (`UNVERIFIED`) serta `ADR-13` (`Proposed`).
   - `DOC-R05`, `DOC-R09`, `DOC-R10`: seluruhnya tetap `OPEN` (`NFR-SEC-15` dan `NFR-UX-06` tetap `BLOCKED`).
3. **Konsistensi dengan Dokumen Induk Lain:** Tidak ada perubahan pada `SKPL.md v2.4.1`, `traceability-matrix.md v2.3.1`, maupun `DUPL.md v2.6.0`; keselarasan silang antar keempat dokumen induk tetap terjaga.

---

## 11. Kepatuhan Versioning (`GOV-VER-001`)

- **`docs/design/DPPL.md`:** Dinaikkan dari `2.4.0` menjadi **`2.4.1`** (`PATCH` increment — koreksi atas temuan audit tanpa penambahan/perubahan arsitektur aplikasi atau kebutuhan fungsional baru), **`Status: Draft`**, target aplikasi tetap **`v2.0.0`**.
- **`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`:** Dinaikkan dari `1.3.0` menjadi **`1.3.1`** (`PATCH` increment — pembaruan pencatatan temuan `VER-DPPL-001..006`, bukti `EV-25..26`, baseline, antrean, dan riwayat register), **`Status: Draft`**, aplikasi **`v2.0.0`**.
- Tidak ada klaim status `Approved` tanpa bukti persetujuan resmi.

---

## 12. Pemutakhiran `DOCUMENTATION-AUDIT-REGISTER.md` (`v1.3.0` -> `v1.3.1`)

Perubahan yang diterapkan pada [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md):
- **Header dan `§2` Audit Baseline:** Diperbarui ke `v1.3.1` (`2026-12-29`), mencatat `DPPL.md 2.4.1` dan `15` entri `untracked` termasuk laporan Tahap 3, verifikasi Tahap 3, dan laporan koreksi Tahap 3.1.
- **`§5` Master Findings Register dan `§5.2` Baru:** Memperbarui `DOC-R04` (`RESOLVED-UNVERIFIED` menunggu verifikasi independen), `DOC-C01`, dan `DOC-C03` (`OPEN`), serta menambahkan `VER-DPPL-001` s.d. `VER-DPPL-006` (`RESOLVED-UNVERIFIED`) beserta rincian `Category`, dampak, tindakan koreksi, status pasca-koreksi, dan dependensi di `§5.2`.
- **`§6` Evidence Register:** Menambahkan **`EV-25`** (`DOC-DPPL-INDEPENDENT-VERIFICATION-001.md`) dan **`EV-26`** (validasi koreksi Tahap 3.1 pada `DPPL.md v2.4.1` dan `Register v1.3.1`) lengkap dengan `9` kolom termasuk *Kondisi Invalidasi*.
- **`§9`, `§10`, `§11`, dan `§13`:** Memperbarui daftar item ditangguhkan (`DOC-R04`, `ADR-13` `VER-DPPL-005`), prioritas antrean (`§10` Prioritas 2), riwayat audit (`§11`), serta riwayat revisi register `1.3.1` (`§13`).

---

## 13. Hasil Automated Validation

Pemeriksaan deterministik *inline Python* (`python -`) dan pemeriksaan Git dijalankan pascasuntingan akhir atas `docs/design/DPPL.md` (`3126` baris), `docs/audit/DOCUMENTATION-AUDIT-REGISTER.md` (`327` baris), dan laporan ini:

| Pemeriksaan Deterministik | Target | Hasil Teramati Setelah Suntingan Akhir | Status |
|---|---|---|---|
| **Struktur Markdown, Heading `H1`, Fences, dan Tabel** | `DPPL.md`, `DOCUMENTATION-AUDIT-REGISTER.md`, Laporan ini | `DPPL.md` (`H1 = 1`, `unclosed = 0`, `table_errs = 0`); `DOCUMENTATION-AUDIT-REGISTER.md` (`H1 = 1`, `unclosed = 0`, `table_errs = 0`); Laporan ini (`H1 = 1`, `unclosed = 0`, `table_errs = 0`) | `PASS` |
| **Broken Relative Links** | `DPPL.md`, Register, Laporan ini | `DPPL.md`: `78/78` tautan relatif valid (`0` rusak); Register: `17/17` valid (`0` rusak); Laporan ini: `27/27` valid (`0` rusak) | `PASS` |
| **Metadata Versioning (`GOV-VER-001`)** | Header dan Sub-header `DPPL.md` serta Register | `DPPL.md`: `Versi Dokumen: 2.4.1`, `Status: Draft`, `2026-12-29`, aplikasi `v2.0.0`, baris `**Status:**` ditambahkan pada `§3.4`; Register: `1.3.1`, `Draft` | `PASS` |
| **Kelengkapan Tabel, Fungsi, Endpoint, dan Rute** | `DPPL.md v2.4.1` vs kode dan 11 migrasi | `14/14` tabel `public` (`Missing = []`), `21/21` fungsi SQL unik (`Missing = []`), `8/8` endpoint FastAPI aktif + `/tasks/confirm` (`404`), dan `18/18` rute `page.tsx` (`Missing = []`) | `PASS` |
| **Ketiadaan Pola Terlarang / Stale** | `DPPL.md v2.4.1` | `D10 -.-> M`: `0`; `D5 --> D1`: `0`; `13 Tabel`: `0`; `10 Fungsi Utama`: `0`; `17 Rute`: `0`; `Live Verified`: `0` | `PASS` |
| **Kebersihan Path Windows dan Tipografi `GOV-EDT-001`** | `DPPL.md`, Register, Laporan ini (seluruh baris non-kode termasuk sel tabel) | `0` path absolut Windows (`[A-Za-z]:\`); `0` karakter `&` bebas di luar blok kode/backtick/kutipan harfiah | `PASS` |
| **Integritas Register Temuan dan Bukti** | `DOCUMENTATION-AUDIT-REGISTER.md v1.3.1` | `§5` (`baris 60–96`): `32/32` Finding ID unik (`0` duplikat); `§5.2`: `6` rincian `VER-DPPL-001..006`; `§6`: `26/26` Evidence ID unik (`EV-01..EV-26`) lengkap `9` kolom wajib; `VER-DPPL-001..006` serta `DOC-R04` = `RESOLVED-UNVERIFIED`; `DOC-C01`, `DOC-C03`, `DOC-R05`, `DOC-R09`, `DOC-R10` = `OPEN` | `PASS` |
| **Kepatuhan Scope Edit dan Git Safety** | Seluruh repositori | `5` berkas `M` lain ber-`diff --numstat` identik (`RELEASE_BASELINE.md` `19/11`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md` `10/1`, `SKPL.md` `760/11`, `DUPL.md` `384/95`, `traceability-matrix.md` `68/59`); `0` *staged*; `15` entri `??` | `PASS` |

---

## 14. Pemeriksaan Konsistensi Semantik Tahap 3.1

1. Klaim hak eksekusi SQL di `§3.3` sub 3 kini konsisten 100% dengan DDL aktual `11` migrasi lokal (`6` ber-`REVOKE ALL` vs `3` tanpa `REVOKE ALL`, plus sifat `RETURNS trigger` dan RPC `authenticated` *helper* RLS) tanpa melampaui batas bukti statis.
2. Diagram sequence `§5.8.1` mencerminkan urutan kontrol nyata pada `web/proxy.ts` (`maintenance` sebelum `AUTH_PATHS`, tanpa *bypass* `/login`), `establishAdminSessionFromLogin(): boolean` + `LoginForm` `router.replace("/admin")`, serta isolasi `SELECT dokumen` di `RuangPahamPage` dari RPC `/admin`.
3. DFD Level 1 dan Kamus Data `§5.3` bebas pelanggaran sintaksis *store-to-actor* dan *store-to-store* sambil mempertahankan pemetaan arsitektur layanan.
4. Seluruh sub-header internal `§3.1–§3.16` dan `§5` konsisten dengan induk `2.4.1` / `2026-12-29` / `Draft` / `v2.0.0`, tanpa menghapus metadata historis `2.1.0`/`2.2.0`/`2026-12-27`/`v1.3.0`.
5. Kontrak `FR-TASK-13` (`§3.4`, `§3.5`, `§4`) jujur terhadap risiko *partial save*, perbedaan skema, dan status `ADR-13` `Proposed`.
6. Versi Python CI (`3.10`) dan Dockerfile (`3.12-slim`) terdokumentasi terpisah secara akurat pada `§3.9` sub 3.

---

## 15. Temuan Terbuka, Deferred Findings, dan Keterbatasan Bukti

1. **Verifikasi Independen Lanjutan:** `VER-DPPL-001` s.d. `VER-DPPL-006` dan `DOC-R04` tetap berstatus **`RESOLVED-UNVERIFIED`** hingga diverifikasi ulang oleh auditor independen.
2. **Dokumen di Luar Ruang Lingkup (`DEFERRED` pada Tahap 3.1):**
   - `DOC-R05`: sinkronisasi atau pengarsipan `docs/perancangan/Pemodelan_Prosedural_dan_Navigasi_PahaMIn.md`, `Class_Diagram_PahaMIn.md`, `docs/design/*.md`, `docs/requirements/*.md`, `test-case.md`, dan `test-plan.md`.
   - `DOC-R10`: penambahan baris `**Status:**` pada `api-contract.md` dan `comprehensive-project-audit.md`, serta pengesahan akhir `Draft -> Approved`.
   - `DOC-R06` / `DOC-R08` / `DOC-C04` / `DOC-C05`: pembaruan `DUPL.md` (`§0`/`§6`) dan `DUPL_PahaMIn_v2.0.0.docx` + QA visual 19 halaman.
   - `DOC-R07` / `DOC-C02` / `DOC-C06`: konsolidasi dan pemutakhiran `MANUAL-PENGGUNA.md` / `USER_MANUAL.md` serta `RELEASE_BASELINE.md`.
3. **Keterbatasan Bukti Runtime dan Keputusan Desain:** Tidak ada kueri langsung ke Supabase *live*, tidak ada eksekusi ulang *test suite* (`209` test historis), tidak ada uji browser `/maintenance` atau `/login -> /admin`, `TC-LIVE-01` 2-akun `14` tabel tetap `NOT RUN`, *fallback* `FR-TASK-13` tetap `UNVERIFIED`, `NFR-SEC-15`/`NFR-UX-06` tetap `BLOCKED`, `ADR-13/14/15` tetap `Proposed`, dan kondisi `origin` tidak di-*fetch*.

---

## 16. Daftar File yang Berubah, Dipertahankan Utuh, dan Git Safety Report

### Berkas yang Diubah atau Dibuat (Sesuai Batas Izin Tahap 3.1)
1. [`docs/design/DPPL.md`](../design/DPPL.md) — Diperbarui `2.4.0` -> `2.4.1` (`Draft`).
2. [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) — Diperbarui `1.3.0` -> `1.3.1` (`Draft`).
3. [`docs/audit/DOC-DPPL-CONTROLLED-CORRECTION-001.md`](DOC-DPPL-CONTROLLED-CORRECTION-001.md) — Laporan koreksi terkendali ini.

### Berkas di Luar Ruang Lingkup yang Dipertahankan Utuh
- `docs/requirements/SKPL.md` (`v2.4.1`), `docs/testing/traceability-matrix.md` (`v2.3.1`), `docs/testing/DUPL.md` (`v2.6.0`), `docs/testing/DUPL_PahaMIn_v2.0.0.docx`, `docs/testing/test-plan.md`, `docs/testing/test-case.md`, `docs/design/*.md` modular, `docs/requirements/*.md` modular, `docs/perancangan/*.md`, `docs/user-manual/MANUAL-PENGGUNA.md`, `docs/governance/*`, `docs/decisions/*`, `web/*`, `api/*`, `backend/*`, `.github/workflows/ci.yml`, dan seluruh berkas audit historis sebelumnya.

### Git Safety Report
- Tidak ada operasi `git reset`, `git clean`, `git stash`, `git checkout`, `git restore`, `git commit`, `git tag`, `git push`, maupun `git fetch`.
- Seluruh `5` berkas `M` pra-ada di luar cakupan (`RELEASE_BASELINE.md`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md`, `SKPL.md`, `DUPL.md`, `traceability-matrix.md`) dan `14` entri `untracked` sebelumnya dipertahankan utuh (`0` berkas *staged*). Working tree tetap **tidak bersih**.

---

## 17. Rekomendasi Langkah Berikutnya dan Keputusan Akhir

1. **Verifikasi Independen Tahap 3.1:** Lakukan *LEVEL 2 — Targeted Audit* independen atas `DPPL.md v2.4.1` dan `DOCUMENTATION-AUDIT-REGISTER.md v1.3.1` terhadap enam temuan `VER-DPPL-001..006`.
2. **Tahap 4 — `DUPL.md`, `DUPL_PahaMIn_v2.0.0.docx`, dan Berkas Modular (`DOC-R05`, `DOC-R06`, `DOC-R08`, `DOC-R10`):** Lanjutkan penyelesaian `DUPL.md`, DOCX, berkas modular `docs/design/*.md` / `docs/perancangan/*`, serta `MANUAL-PENGGUNA.md`.
3. **Eksekusi Uji *Live*, Keputusan ADR, dan *Level 3 Full Audit* (`DOC-R09`, `VER-R11-02`, `ADR-13..15`):** Selesaikan `ADR-13..15` (`Proposed -> Accepted`), lengkapi dan jalankan `TC-LIVE-01..10`, `npm/pip-audit`, dan `axe-core`, baru jalankan audit penuh sebelum persetujuan akademik (`Draft -> Approved`).

**Final Verdict:** **`CORRECTED — PENDING INDEPENDENT RE-VERIFICATION`**
