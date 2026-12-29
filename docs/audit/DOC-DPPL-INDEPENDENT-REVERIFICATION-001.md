# Verifikasi Ulang Independen DPPL `v2.4.1` (`DOC-DPPL-INDEPENDENT-REVERIFICATION-001`)

**ID Laporan:** `AUD-DPPL-REVER-001`  
**Judul:** Verifikasi Ulang Independen atas `DPPL.md v2.4.1` Pasca-Controlled Correction Tahap 3.1 (`VER-DPPL-001` s.d. `VER-DPPL-006`)  
**Versi Dokumen Laporan:** `1.0.0`  
**Tanggal:** `2026-12-29`  
**Status:** `Final` *(Laporan audit read-only independen; tidak mengubah dokumen lain atau register)*  
**Peran Penanggung Jawab:** Independent Senior Software Architect, Database Architect, dan Technical Documentation Auditor  
**Objek Audit:** [`docs/design/DPPL.md`](../design/DPPL.md) (`v2.4.1`, `Draft`)  
**Acuan Konteks:** [`DOC-DPPL-INDEPENDENT-VERIFICATION-001.md`](DOC-DPPL-INDEPENDENT-VERIFICATION-001.md), [`DOC-DPPL-CONTROLLED-CORRECTION-001.md`](DOC-DPPL-CONTROLLED-CORRECTION-001.md), [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`v1.3.1`)  
**Baseline Git Audit:** Branch `main` @ `HEAD` `f1641865fc9946b404d636727b74964e85f21675` (aplikasi acuan `v2.0.0`)

---

## 1. Executive Summary

Pemeriksaan ulang independen (*read-only*) telah dilakukan langsung terhadap [`DPPL.md v2.4.1`](../design/DPPL.md), `11` berkas migrasi SQL, kode sumber `web/` dan `api/`, konfigurasi CI/Docker, ADR, serta keselarasan lintas dokumen (`SKPL.md v2.4.1`, `traceability-matrix.md v2.3.1`, `DUPL.md v2.6.0`, dan `DOCUMENTATION-AUDIT-REGISTER.md v1.3.1`), tanpa menerima klaim [`DOC-DPPL-CONTROLLED-CORRECTION-001.md`](DOC-DPPL-CONTROLLED-CORRECTION-001.md) secara otomatis.

Hasil pemeriksaan atas enam temuan Tahap 3 menunjukkan **perbaikan terbagi**:
- **Diterima Penuh (`VERIFIED`):** **`VER-DPPL-001`** (klasifikasi hak eksekusi `REVOKE`/`GRANT` SQL pada `§3.3` sub 3 akurat 100% terhadap `11` migrasi lokal) dan **`VER-DPPL-006`** (pemisahan versi Python `.github/workflows/ci.yml` `"3.10"` vs `api/Dockerfile` `python:3.12-slim` pada `§3.9` sub 3 akurat dan tanpa duplikasi keliru).
- **Diterima Bersyarat (`VERIFIED WITH RESERVATION`):**
  - **`VER-DPPL-002`** (`§5.8.1`): pemisahan `getMaintenanceStatus()` sebelum `AUTH_PATHS`, ketiadaan *bypass* `/login`, `establishAdminSessionFromLogin(): boolean`, `LoginForm router.replace("/admin")`, serta pemisahan `SELECT dokumen` di `RuangPahamPage` dari RPC `/admin` telah benar, namun masih menyederhanakan jalur pengalihan non-admin (`resolvePostAuthDestination(next)` pada `?next=...`), menampilkan seluruh 5 RPC `/admin` secara bersamaan (padahal `AdminPage`/`AdminContent` bercabang menurut sesi dan tab `filter.menu`), serta meringkas syarat `NODE_ENV === "development"` mode demo (`VER-DPPL-RV-001`).
  - **`VER-DPPL-003`** (`§5.3`): dua aliran terlarang (`D10 -.-> M` dan `D5 --> D1`) telah hilang dan pemeliharaan/streak sudah melewati proses `P1` dan `P4`, tetapi pemeriksaan seluruh diagram DFD Level 1 menyingkap aliran terbalik/keliru pra-ada: `P4 -->|"cari_potongan top-5"| D4`, `P7 -->|"Filter Matriks/PDF & Kalender Terpadu"| D2 & D3`, ketiadaan keluaran `P3`/`P5`/`P7` ke aktor `M`, dan ketidakcocokan `P2 & D3 -> P8` vs `D1` pada Kamus Data (`VER-DPPL-RV-002`).
  - **`VER-DPPL-004`** (Metadata): seluruh header dan sub-header aktif selaras (`2.4.1`, `Draft`, `2026-12-29`, `v2.0.0`), tetapi catatan kurung pada 8 subbagian (`§3.1–§3.3`, `§3.5–§3.9`) keliru menyebut berkas modular terpisah `docs/design/*.md` berada pada `v2.2.0`, padahal kesembilan berkas modular aktual semuanya bertanda **`2.1.0`** (`VER-DPPL-RV-003`).
- **Gagal / Terdapat Kesalahan Material (`FAILED`):** **`VER-DPPL-005`** (`§3.4` sub 2.9 `L511–L513` dan `§3.5` sub 2 `L577`). Penelusuran langsung `web/lib/stores/task-draft-store.ts` (`L297–L480`) dan `web/lib/stores/matrix-store.ts` (`L464–L605`, `L818–L862`) membuktikan **tiga klaim faktual yang salah/terlalu menggeneralisasi** dalam uraian perilaku *fallback* `FR-TASK-13`:
  1. `DPPL.md L511` menyatakan *fallback* memanggil `useMatrixStore.addTask()` *"lalu memanggil `syncTaskLinks(tid, [sourceDocId])` untuk tugas yang berhasil"*. Nyatanya `syncTaskLinks()` dibungkus di dalam `if (failedItems.length === 0)` (`task-draft-store.ts:431-438`): pada *partial save* (`failedItems.length > 0`), **`syncTaskLinks` tidak dipanggil sama sekali** untuk tugas yang sudah terlanjur tersimpan, dan saat `failedItems.length === 0`, nilai kembali `false` dari `syncTaskLinks` diabaikan.
  2. `DPPL.md L512` menyatakan pada kegagalan di tengah daftar, *"item sebelum titik gagal sudah tersimpan (`successCount > 0`), sementara item tersisa kembali ke `draftTasks` (`failedItems`)"*. Nyatanya perulangan `for` (`L410–L425`) tidak berhenti (`break`), sehingga item **setelah** item gagal tetap dieksekusi dan tersimpan jika sukses; selain itu pada cabang `catch (error)` (`L470–L480`) maupun `cancelConfirming()` (`L185–L193`), *store* menyimpan kembali **seluruh `draftTasks`** ke status `"draft"`, bukan `failedItems`.
  3. `DPPL.md L513` menyatakan `idempotencyKey` *"saat ini hanya menahan kirim ganda pada *state* memori klien"*. Nyatanya pada jalur *fallback* (`L403–L468`), `idempotencyKey` **tidak pernah diteruskan atau diperiksa** oleh `addTask()` maupun memori klien (perlindungan klik ganda selama proses berlangsung murni oleh `status === "confirming"` di `L299`), sehingga percobaan ulang *fallback* dalam sesi yang sama tanpa muat ulang halaman tetap membuat ID acak baru dan berisiko menggandakan tugas.

Seluruh `19` butir pemeriksaan regresi tidak menunjukkan regresi angka/arsitektur, namun karena `VER-DPPL-005` berstatus **`FAILED`** dan audit DFD menyeluruh mengungkap aliran terbalik `VER-DPPL-RV-002`, koreksi Tahap 3.1 belum dapat diloloskan.

---

## 2. Verdict

**Final Verdict:** **`REQUIRES CORRECTION`**

Dasar keputusan sesuai Kriteria `§K`: ditemukan kesalahan material perilaku implementasi pada **`VER-DPPL-005`** (`task-draft-store.ts` vs `DPPL.md L511–L513, L577`) yang secara langsung menggambarkan perilaku *syncTaskLinks*, *failedItems*, pengecualian `catch`, serta *idempotencyKey* klien berbeda dari kode aktual, diperkuat dengan temuan arah panah DFD pada **`VER-DPPL-RV-002`** serta ketidaktelitian minor **`VER-DPPL-RV-001`** dan **`VER-DPPL-RV-003`**. Seluruh pemeriksaan otomatis memang `PASS`, tetapi audit semantik atas kode sumber wajib menentukan putusan akhir.

---

## 3. Git Baseline

Pemeriksaan Git sebelum dan sesudah penyusunan laporan ini (tanpa `fetch`, `commit`, `reset`, `clean`, `stash`, `checkout`, atau `restore`):

| Komponen Git | Kondisi Awal Sebelum Audit (`2026-12-29`) | Kondisi Akhir Pasca-Pembuatan Laporan (`2026-12-29`) |
|---|---|---|
| **Branch Aktif dan `HEAD`** | `main` @ `f1641865fc9946b404d636727b74964e85f21675` | `main` @ `f1641865fc9946b404d636727b74964e85f21675` *(identik)* |
| **Staged Files** | `0` berkas | `0` berkas |
| **Tracked Modified (`M`)** | `7` berkas saat audit dimulai (`DPPL.md` `3076/11`, `RELEASE_BASELINE.md` `19/11`, `TRACEABILITY_MAINTENANCE_GUIDELINES.md` `10/1`, `SKPL.md` `760/11`, `DUPL.md` `384/95`, `traceability-matrix.md` `68/59`, `web/lib/stores/ruang-paham-store.ts` `23/1`) | Seluruh `7` berkas awal tetap identik dalam `git diff --numstat`; pada pengecekan akhir teramati pula `14` modifikasi pengguna eksternal tambahan di `web/components/ruang-paham/*` dan `web/lib/stores/__tests__/ruang-paham-store.test.ts` (total `21` berkas `M`; `0` sentuhan oleh audit) |
| **Untracked (`??`)** | `15` entri pra-audit (termasuk `DOCUMENTATION-AUDIT-REGISTER.md` `v1.3.1`, `DOC-DPPL-CONTROLLED-CORRECTION-001.md`, `DOC-DPPL-INDEPENDENT-VERIFICATION-001.md`, dll.) | `15` entri pra-audit dipertahankan utuh (termasuk `DOCUMENTATION-AUDIT-REGISTER.md` tidak disentuh) + `1` laporan ini (`docs/audit/DOC-DPPL-INDEPENDENT-REVERIFICATION-001.md`) + `5` entri pengguna eksternal baru di `web/` (total `21` entri `??`) |
| **Status Working Tree** | **Tidak bersih** (mengandung modifikasi pengguna dan artefak dokumentasi) | **Tidak bersih** *(seluruh perubahan pengguna dan berkas sebelumnya utuh 100%)* |

---

## 4. Sumber Bukti yang Diperiksa

Audit independen membaca dan mem-parsing langsung artefak berikut:
1. **Dokumen Target dan Induk:** [`docs/design/DPPL.md`](../design/DPPL.md) (`3126` baris, `v2.4.1`), kesembilan berkas modular `docs/design/*.md`, `7` berkas diagram `docs/diagrams/**/*.md`, [`docs/requirements/SKPL.md`](../requirements/SKPL.md) (`v2.4.1`), [`docs/testing/traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1`), [`docs/testing/DUPL.md`](../testing/DUPL.md) (`v2.6.0`), [`docs/audit/DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`v1.3.1`), [`docs/governance/DOCUMENTATION_VERSIONING_POLICY.md`](../governance/DOCUMENTATION_VERSIONING_POLICY.md), serta `ADR-13`, `ADR-14`, `ADR-15`, dan [`docs/decisions/architecture-decision-records/README.md`](../decisions/architecture-decision-records/README.md).
2. **Migrasi SQL (`11` berkas):** `backend/supabase/migrations/202611180001_forms.sql` s.d. `202612270001_admin_monitoring_maintenance.sql`.
3. **Kode Sumber Frontend dan Test:** [`web/proxy.ts`](../../web/proxy.ts), [`web/lib/admin/maintenance.ts`](../../web/lib/admin/maintenance.ts), [`web/lib/admin/demo.ts`](../../web/lib/admin/demo.ts), [`web/app/admin/actions.ts`](../../web/app/admin/actions.ts), [`web/app/admin/page.tsx`](../../web/app/admin/page.tsx), [`web/components/admin/AdminContent.tsx`](../../web/components/admin/AdminContent.tsx), [`web/lib/supabase/admin.ts`](../../web/lib/supabase/admin.ts), [`web/components/auth/login-form.tsx`](../../web/components/auth/login-form.tsx), [`web/lib/schemas/auth.ts`](../../web/lib/schemas/auth.ts), [`web/app/auth/callback/route.ts`](../../web/app/auth/callback/route.ts), [`web/app/maintenance/page.tsx`](../../web/app/maintenance/page.tsx), [`web/app/ruang-paham/page.tsx`](../../web/app/ruang-paham/page.tsx), [`web/components/layout/workspace-shell.tsx`](../../web/components/layout/workspace-shell.tsx), [`web/lib/hooks/use-workspace-sidebar-actions.ts`](../../web/lib/hooks/use-workspace-sidebar-actions.ts), [`web/lib/tasks/confirm-tasks.ts`](../../web/lib/tasks/confirm-tasks.ts), [`web/lib/stores/task-draft-store.ts`](../../web/lib/stores/task-draft-store.ts), [`web/lib/stores/matrix-store.ts`](../../web/lib/stores/matrix-store.ts), [`web/components/ruang-paham/task-review-card.tsx`](../../web/components/ruang-paham/task-review-card.tsx), [`web/lib/stores/__tests__/composer-task-mode.test.ts`](../../web/lib/stores/__tests__/composer-task-mode.test.ts), [`web/lib/productivity/stats.ts`](../../web/lib/productivity/stats.ts), [`web/lib/stores/notification-store.ts`](../../web/lib/stores/notification-store.ts), serta inventaris `page.tsx`/`route.ts`/`loading.tsx` dan `web/app/{produktivitas,kalender,mata-kuliah}/page.tsx`.
4. **Backend AI dan Konfigurasi:** `api/routers/{documents,chat,tasks,health}.py`, [`api/main.py`](../../api/main.py), [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml), dan [`api/Dockerfile`](../../api/Dockerfile).

---

## 5. Verifikasi `VER-DPPL-001` — SQL Trigger `REVOKE ALL` dan Hak Eksekusi (`§3.3`)

- **Klasifikasi:** **`VERIFIED`**
- **Lokasi Diperiksa:** [`DPPL.md §3.3` sub 3](../design/DPPL.md#L347-L368) (`L347–L368`) dan `§3.4` sub 4.2 (`L538–L550`).
- **Pemeriksaan Independen 10 Butir (§B):**
  1. **6 fungsi dengan `REVOKE ALL ... FROM public, anon, authenticated` eksplisit:** Terverifikasi dari DDL migrasi bahwa `buat_profil()` (`202611180001_forms.sql:33,40`, `DEFINER`), `perbarui_streak_belajar()` (`202612040002:91,109`, `DEFINER`), `cegah_siklus_tugas()` (`202612260003:89,121`, `DEFINER`), `catat_waktu_perubahan()` (`202612040002:27,35`, `INVOKER`), `selaraskan_status_tugas()` (`202612260002:119,152`, `INVOKER`), dan `periksa_arsip_dokumen()` (`202612260002:200,215`, `INVOKER`) seluruhnya memiliki pencabutan eksplisit. Cocok dengan `DPPL.md L356`.
  2. **3 fungsi tanpa `REVOKE ALL`:** Terverifikasi `periksa_kuota_dokumen()` (`202611180001_forms.sql:78`, ditimpa `CREATE OR REPLACE` di `202612260002_p1_features.sql:183`, menjadi sumber selisih `22` deklarasi vs `21` nama unik), `cegah_file_yatim()` (`202611180001_forms.sql:107`), dan `periksa_bukti_unggah()` (`202611180002_upload_receipts.sql:6`) ketiganya `SECURITY INVOKER` dan tidak memiliki pernyataan `REVOKE ALL` di `11` berkas migrasi. Cocok dengan `DPPL.md L357`.
  3. **`GRANT EXECUTE` pada `sesi_aktif()` dan `tugas_milik_pengguna(p_tugas_id)`:** Terverifikasi kedua *helper* RLS bertipe `SECURITY DEFINER`, `set search_path = ''`, memakai `REVOKE ALL FROM public, anon; GRANT EXECUTE TO authenticated` (`202611180001:53–54` dan `202612260003:41–42`). `DPPL.md L359` membedakan peran RLS dari kemungkinan pemanggilan langsung endpoint RPC PostgREST apabila schema `public` diekspos API.
  4. **`REVOKE ALL` pada `hitung_streak_belajar(p_user_id)`:** Terverifikasi (`202612040002:63,82`, `SECURITY INVOKER`, `set search_path = ''`, `REVOKE ALL FROM public, anon, authenticated`). Cocok dengan `DPPL.md L360`.
  5. **Konteks `RETURNS trigger` dan Batas Migrasi Lokal:** `DPPL.md L357` secara tegas tidak mengeklaim seluruh 9 fungsi telah dicabut haknya, tidak menyimpulkan `RETURNS trigger` otomatis aman tanpa `REVOKE ALL FROM PUBLIC`, tidak menyamakan `EXECUTE` dengan pemanggilan bebas, dan pada `L365` membatasi kesimpulan secara eksplisit pada `11` file migrasi lokal serta *replay* lokal tanpa menginspeksi `pg_proc`/`routine_privileges` atau konfigurasi PostgREST produksi.

---

## 6. Verifikasi `VER-DPPL-002` — Sequence Maintenance Guard, `/login`, dan `/admin` (`§5.8.1`)

- **Klasifikasi:** **`VERIFIED WITH RESERVATION`**
- **Lokasi Diperiksa:** [`DPPL.md §5.8.1`](../design/DPPL.md#L2810-L2876) (`L2810–L2876`) vs `web/proxy.ts`, `maintenance.ts`, `demo.ts`, `admin/actions.ts`, `login-form.tsx`, `schemas/auth.ts`, `admin/page.tsx`, `AdminContent.tsx`, `ruang-paham/page.tsx`, `workspace-shell.tsx`, dan `supabase/admin.ts`.
- **Butir yang Terverifikasi Benar:**
  1. `web/proxy.ts` mengevaluasi `!bypassMaintenance` (`MAINTENANCE_BYPASS_PREFIXES = ["/admin", "/maintenance", "/api"]` di baris `24, 36`) dan memanggil `getMaintenanceStatus()` (baris `41`) **sebelum** pengecekan `AUTH_PATHS` (baris `58`); tidak ada *bypass* untuk `/login` sehingga non-admin yang mengakses `/login` saat `maintenance.aktif = true` diarahkan (`redirect`) ke `/maintenance` (baris `48`).
  2. `establishAdminSessionFromLogin()` pada `web/app/admin/actions.ts:103-135` mengembalikan `Promise<boolean>` (`true`/`false`) setelah mengecek env, `getUser()`, `isConfiguredAdminEmail()`, `getSession()`, dan `verifyAdminToken()`, sedangkan `LoginForm` (`login-form.tsx:60-65`) memanggil `router.replace("/admin")` jika bernilai `true`.
  3. Kueri `SELECT ... FROM public.dokumen` hanya ditempatkan pada `RuangPahamPage` (`web/app/ruang-paham/page.tsx:60-68`), sementara `WorkspaceShell` (`workspace-shell.tsx:1-60`) murni komponen presentasi/tata letak pengelola sidebar/header dan `/admin` (`admin/page.tsx`, `AdminContent.tsx`) tidak mencampur kueri tabel `dokumen` pengguna via RLS.
  4. Mode demo `demo.ts` dicatat terpisah pada `L2874` dan status pengujian *hosting*/*live* dipertahankan eksplisit **`NOT RUN`** (`L2875`).
- **Reservasi Non-Blocking (`VER-DPPL-RV-001`):**
  1. Pada `L2845`, apabila `establishAdminSessionFromLogin()` mengembalikan `false`, diagram menulis `LoginForm mengarahkan ke /ruang-paham?new=1`, padahal `login-form.tsx:69` memanggil `resolvePostAuthDestination(searchParams.get("next"))` (`schemas/auth.ts:59-64`): bila `?next=/matrix` hadir (misalnya dari pengalihan `L2852`), tujuan akhir adalah `/matrix`, bukan `/ruang-paham?new=1`.
  2. Pada `L2860`, cabang `/admin` menggambarkan pemanggilan serempak lima RPC (`ringkasan_admin`, `monitoring_admin`, `pengguna_admin`, `umpan_balik_admin`, `status_maintenance`), padahal `AdminPage` (`admin/page.tsx:39-75`) merender `<AdminLoginForm />` tanpa RPC jika sesi belum sah, dan `AdminContent` (`AdminContent.tsx:100-189`) hanya memanggil `1–2` RPC per tab `filter.menu` aktif (atau membaca `demoData()` dalam mode demo).
  3. Catatan mode demo (`L2874`) menyebut syarat `PAHAMIN_ADMIN_DEMO_PASSWORD` dan ketiadaan `PAHAMIN_ADMIN_EMAIL`, tetapi belum menyebut syarat `process.env.NODE_ENV === "development"` (`demo.ts:73`), maupun perilaku `proxy.ts:28-34` yang lebih dulu mengalihkan `/masuk -> /login` dan `/daftar -> /register` sebelum memeriksa pemeliharaan.

---

## 7. Verifikasi `VER-DPPL-003` — DFD Level 1 `§5.3`

- **Klasifikasi:** **`VERIFIED WITH RESERVATION`**
- **Lokasi Diperiksa:** [`DPPL.md §5` sub `1.2`–`1.3`](../design/DPPL.md#L2961-L3053) (`L2961–L3053`).
- **Butir yang Terverifikasi Benar:**
  1. Aliran langsung store-ke-aktor `D10 -.-> M` telah dihapus (`0` kemunculan), dan tidak terdapat aliran store-to-external-entity mana pun pada DFD Level 1.
  2. Aliran store-to-store `D5 --> D1` telah dihapus (`0` kemunculan), dan tidak terdapat aliran store-to-store mana pun pada DFD Level 1.
  3. `D10` (`status_maintenance()`) dan `D7` (`verifyAdminToken` via `akses_admin()`) dibaca melalui proses `P1` (`1.0`, yang memetakan `web/proxy.ts`) untuk mengalihkan non-admin ke `/maintenance`.
  4. Pembaruan *streak* melalui `perbarui_streak_belajar()` dimodelkan lewat proses `P4` ke `D1` pasca-mutasi `D5` (`pesan_chat`).
- **Reservasi Audit Menyeluruh Seluruh Diagram (`VER-DPPL-RV-002` — Celah Pra-Ada yang Belum Diperbaiki):**
  Pemeriksaan seluruh panah diagram (`§D`) menemukan ketidaksesuaian arah dan I/O proses di bagian lain DFD Level 1:
  1. **`P4 -->|"cari_potongan top-5"| D4` (`L3003`):** Arah panah mengarah **dari** proses `P4` **ke** simpanan `D4` (`potongan_dokumen`), padahal `cari_potongan()` mengambil potongan terambil **dari `D4` menuju `P4`** (atau `<-->` kueri -> hasil).
  2. **`P7 -->|"Filter Matriks/PDF & Kalender Terpadu"| D2 & D3` (`L3008`):** Arah panah mengarah dari `P7` ke simpanan `D2` dan `D3`, padahal `web/app/kalender/page.tsx` dan `mata-kuliah/page.tsx` **membaca** `dokumen` (`D3`) dan `tugas` (`D2`) untuk dirender sebagai Kalender Terpadu; selain itu `P7` tidak memiliki aliran keluaran ke entitas eksternal `M` (demikian pula `P3` dan `P5` belum menggambarkan aliran keluaran tampilan/ekspor/ringkasan ke `M`).
  3. **`P2 & D2 & D3 & D5 & D8 --> P8` (`L3010`):** Memasukkan aliran langsung `P2 -> P8` serta `D3` (`dokumen`), sedangkan Kamus Data `8.0` (`L3051`) dan `notification-store.ts`/`stats.ts` membaca `D1` (`profil_pengguna.preferensi`), `D2`, `D5`, dan `D8` (`D1 --> P8` tidak tampak di diagram; halaman `/produktivitas` hanya memuat `dokumen` untuk daftar bilah sisi).

---

## 8. Verifikasi `VER-DPPL-004` — Penyelarasan Metadata Subbagian (`§E`)

- **Klasifikasi:** **`VERIFIED WITH RESERVATION`**
- **Pemeriksaan Header dan Sub-header:**
  - Header induk (`L5–L9`): `Versi Dokumen: 2.4.1`, `Referensi Rilis Aplikasi: PahaMIn v2.0.0`, `Status: Draft`, `Terakhir Diperbarui: 2026-12-29` — akurat.
  - Sub-header `§3.1–§3.9`: seluruh bagian aktif menampilkan `Versi Bagian (Konsolidasi Induk): 2.4.1`, `Terakhir Diperbarui: 2026-12-29`, `Status: Draft` (termasuk `**Status:** Draft` baru di `§3.4`).
  - Sub-header diagram `§3.10–§3.16`: menampilkan `Terakhir Diperbarui: 2026-12-29` dengan mempertahankan tanggal asal diagram `2026-12-27` (terverifikasi sesuai dengan ketujuh berkas di `docs/diagrams/**/*.md` yang bertanggal `2026-12-27`).
  - Pengantar `§5` (`L1506`, `L2932`): menampilkan `DPPL.md v2.4.1`, `v2.0.0`, `SKPL.md v2.4.1`, sambil menjaga `v1.3.0 + Working Tree P2` sebagai catatan historis (`DOC-R05`).
- **Reservasi Non-Blocking (`VER-DPPL-RV-003`):** Delapan subbagian (`§3.1–§3.3`, `§3.5–§3.9` di baris `78, 177, 215, 557, 632, 674, 742, 792`) menuliskan `*(berkas modular [...] terpisah masih pada v2.2.0 — DOC-R05)*`, padahal pemeriksaan langsung seluruh `9` berkas di `docs/design/*.md` membuktikan kesembilannya bertanda **`**Versi Dokumen:** 2.1.0`** (`2026-12-27`), selaras dengan [`DOCUMENTATION-AUDIT-REGISTER.md §2`](DOCUMENTATION-AUDIT-REGISTER.md#L29).

---

## 9. Verifikasi `VER-DPPL-005` — Penelusuran Mendalam Perilaku Fallback `FR-TASK-13` (`§F`)

- **Klasifikasi:** **`FAILED`**
- **Lokasi Diperiksa:** [`DPPL.md §3.4` sub 2.9](../design/DPPL.md#L508-L513) (`L508–L513`), `§3.5` sub 2 (`L577`), `§4` (`L1493`), dan diagram `§3.14.4b` (`L1361–L1384`), dibandingkan langsung dengan [`confirm-tasks.ts`](../../web/lib/tasks/confirm-tasks.ts), [`task-draft-store.ts`](../../web/lib/stores/task-draft-store.ts), [`matrix-store.ts`](../../web/lib/stores/matrix-store.ts), [`task-review-card.tsx`](../../web/components/ruang-paham/task-review-card.tsx), dan [`ADR-13`](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md).

### Penelusuran Eksekusi Aktual `confirmDraft()` (`task-draft-store.ts:297–481`)

| Tahap / Kondisi Kegagalan | Implementasi Aktual | Perbandingan dengan Klaim `DPPL.md v2.4.1` |
|---|---|---|
| **1. Pra-kirim dan Skema API vs Fallback** | `confirmTaskInputSchema` (`confirm-tasks.ts:12–21`) menerima `{ idempotencyKey, tasks: [{ clientId, title, quadrant, deadline }] }` (`title` di-*trim* di `L345`); jalur *fallback* (`L411–L417`) mengirim `{ judul: item.title, quadrant, deadline: item.deadline ?? "", confirmPastDeadline, matkulId: sourceMatkulId ?? null }` ke `addTask()`. | **Sesuai:** Perbedaan bidang `confirmPastDeadline` dan `matkulId` tercatat akurat di `L511`. |
| **2. Kegagalan *Item* di Tengah Daftar (`addTask` -> `false`)** | `addTask()` (`matrix-store.ts:464–605`) menangkap sendiri galat validasi maupun error Supabase, me-*rollback* *item* tunggalnya, lalu mengembalikan `false` tanpa *throw*. Perulangan `for (const item of draftTasks)` (`task-draft-store.ts:410–425`) **tidak memiliki `break`**, sehingga tetap mengeksekusi item **sesudah** item yang gagal (contoh `[A, B, C]` dengan `B` gagal akan menyimpan `A` dan `C`, dan hanya `B` masuk `failedItems`). | **Tidak Tepat (`L512`):** `DPPL.md` menulis *"item sebelum titik gagal sudah tersimpan (`successCount > 0`), sementara item tersisa kembali ke `draftTasks` (`failedItems`)"*. Redaksi *"item tersisa"* menyiratkan eksekusi berhenti pada kegagalan pertama dan seluruh sisa item dikembalikan, padahal item sesudah titik gagal juga ikut dieksekusi dan tersimpan. |
| **3. Penanganan `syncTaskLinks()` pada *Partial Save* maupun Sukses Penuh** | `if (failedItems.length === 0)` membungkus baris `431–458`. **Jika `failedItems.length > 0` (*partial save*), eksekusi langsung menuju baris `460` (`return false`) tanpa pernah memanggil `syncTaskLinks(tid, [sourceDocId])`** maupun mengisi `recentTaskIds` bagi item yang berhasil disimpan ke `public.tugas`. Bahkan bila `failedItems.length === 0`, nilai kembalian `boolean` `false` dari `syncTaskLinks()` (`matrix-store.ts:857–861`) diabaikan di `L433–L437`, sehingga *draft* tetap dihapus (`status: "idle"`) dengan *toast* sukses meski tautan `tugas_dokumen` gagal disimpan. | **Salah / Bertentangan (`L511` dan `L577`):** `DPPL.md L511` menulis *"ke `useMatrixStore.addTask()` lalu memanggil `syncTaskLinks(tid, [sourceDocId])` untuk tugas yang berhasil"*, tanpa membatasi bahwa `syncTaskLinks` **hanya** dipanggil bila **100%** tugas berhasil (`failedItems.length === 0`) dan tidak dipanggil pada *partial save*. |
| **4. Kondisi *Exception* (`catch`), Pembatalan (`AbortController`), dan `failedItems`** | Hanya kegagalan *return `false`* `addTask` dengan `failedItems.length > 0` yang menyempitkan `draftTasks` menjadi `failedItems` (`L461–L462`). Apabila terjadi *throw* ke `catch (error)` (`L470–L480`, misalnya `confirmTasks()` melempar error HTTP `500`/JSON invalid/*timeout* atau error tak terduga pasca-loop), `L475–L478` mereset `status: "draft"` dengan **`draftTasks` utuh** (tidak menggunakan `failedItems`). Pada `cancelConfirming()` (`L185–L193`), *store* segera mengembalikan `status: "draft"` dan membatalkan `signal`, sehingga *branch abort* keluar tanpa mengubah `draftTasks`. | **Hilangnya Pembedaan Kondisi (`L512`):** Menyamakan seolah-olah semua kegagalan mengembalikan `failedItems` ke `draftTasks`, tanpa membedakan jalur *return `false`* (`failedItems`) vs jalur *exception* `catch` / pembatalan (`draftTasks` utuh). |
| **5. Peran `idempotencyKey` di Memori Klien vs Server Fallback** | Klik ganda selagi permintaan berjalan dicegah oleh penjaga `status === "confirming"` (atau `draftTasks.length === 0`) pada `L299`, **bukan** oleh `idempotencyKey`. Pada cabang *fallback* (`L403–L468`), `activeKey` / `idempotencyKey` **sama sekali tidak dikirimkan ke `addTask()` dan tidak disimpan/diperiksa di `useMatrixStore`** (`addTask()` menghasilkan `crypto.randomUUID()` baru tiap kali dipanggil pada `matrix-store.ts:499`). Jika permintaan gagal sesudah beberapa *insert* atau masuk `catch` lalu pengguna menekan simpan ulang **pada sesi memori yang sama sebelum muat ulang halaman**, tugas yang sudah tersimpan tetap akan disisipkan ganda. | **Salah (`L513` dan `L577`):** `DPPL.md L513` mengklaim *"`idempotencyKey` saat ini hanya menahan kirim ganda pada *state* memori klien (belum memberikan deduplikasi sisi server apabila daftar yang gagal sebagian dicoba ulang setelah muat ulang halaman)"*. Klaim bahwa `idempotencyKey` menahan kirim ganda di memori klien untuk *fallback* tidak didukung oleh implementasi aktual. |
| **6. Ketiadaan *Rollback* Atomik dan Status `ADR-13`** | Tidak ada transaksi/*rollback* lintas item; `ADR-13` tetap `Proposed`. | **Sesuai (`L513`, `L1493`).** |

---

## 10. Verifikasi `VER-DPPL-006` — Versi Python CI vs Docker (`§3.9` sub 3)

- **Klasifikasi:** **`VERIFIED`**
- **Lokasi Diperiksa:** [`DPPL.md §3.9` sub 3](../design/DPPL.md#L842-L852) (`L844–L846`), [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (`L14–L36`), dan [`api/Dockerfile`](../../api/Dockerfile) (`L1`).
- **Hasil Verifikasi:**
  - `.github/workflows/ci.yml:20–23` menetapkan `python-version: "3.10"` pada pekerjaan `backend`; `DPPL.md L846` menuliskan **Python `3.10`** secara tepat.
  - `api/Dockerfile:1` menetapkan `FROM python:3.12-slim`; `DPPL.md L844` menuliskan `FROM python:3.12-slim` secara terpisah.
  - Pencarian menyeluruh atas string `3.10`, `3.12`, dan `python` pada seluruh `DPPL.md` (`3126` baris) mengonfirmasi tidak ada kalimat lain yang menyebut Python `3.12` sebagai versi CI, dan perbedaan minor versi dicatat netral tanpa kesimpulan cacat implementasi.

---

## 11. Regression Check (`19` Butir Wajib — `§H`)

| No. | Butir Pemeriksaan Regresi | Bukti Langsung di Repository dan Hasil di `DPPL.md v2.4.1` | Status |
|---|---|---|---|
| `1` | `14` tabel `public` | `14` `CREATE TABLE` terverifikasi di `11` migrasi; `14/14` nama tabel tercantum lengkap (`Missing = []`) | `PASS` |
| `2` | `14` aktivasi RLS | `14` `ENABLE ROW LEVEL SECURITY` terparse dari migrasi; tercemin pada `L349–L350` | `PASS` |
| `3` | `18` *policy* `public` | Tepat `18` *policy* aktif `public.*` terparse dari migrasi; tercatat di `L350`, `L644` | `PASS` |
| `4` | `4` *policy* Storage | Tepat `4` *policy* `storage.objects` (`pdf_delete/insert/select/update`); tercatat di `L350`, `L366` | `PASS` |
| `5` | `13` *trigger* aktif | `17` `CREATE TRIGGER` minus `4` `DROP TRIGGER IF EXISTS` = **`13`** bersih (`12 public + 1 auth.users`); tercatat di `L352–L354` | `PASS` |
| `6` | `22` deklarasi `CREATE FUNCTION` | `22` blok `CREATE [OR REPLACE] FUNCTION` (`periksa_kuota_dokumen` muncul 2×; `cari_potongan` multiline); tercatat di `L352` | `PASS` |
| `7` | `21` *function* unik | Tepat `21` nama unik terparse dari `11` migrasi; `21/21` hadir lengkap di `DPPL.md` (`Missing = []`) | `PASS` |
| `8` | `9` RPC | `9` fungsi RPC API (`cari_potongan`, `akses_admin`, `ringkasan_admin`, `pengguna_admin`, `umpan_balik_admin`, `ubah_status_admin`, `status_maintenance`, `ubah_maintenance_admin`, `monitoring_admin`); tercatat di `L362–L364`, `L538–L550` | `PASS` |
| `9` | `18` halaman App Router | `18` berkas `page.tsx` di `web/app/**`; `18/18` rute tercantum di `DPPL.md §3.7` dan `§5.3` (`Missing = []`) | `PASS` |
| `10` | `9` *route handler* | `9` berkas `route.ts` (`/auth/callback` + `8` `/api/*`); tercatat di `L520–L531`, `L697` | `PASS` |
| `11` | `8` *endpoint* FastAPI | `8` rute pada `api/routers/{health,chat,documents,tasks}.py`; `8/8` hadir di `§3.4` (`Missing = []`) | `PASS` |
| `12` | `Next.js → Supabase` CRUD Matriks dan Profil | Dipertahankan utuh pada `§2` (`L59–L67`), `§3.5`, `§5.4`, `§5.7` | `PASS` |
| `13` | `FastAPI` untuk AI/PDF berat | Dipertahankan utuh pada `§2` (`L61`), `§3.1`, `§3.4` | `PASS` |
| `14` | `/tasks/confirm` tetap *unavailable* (`404`) di FastAPI | `api/routers/tasks.py` hanya memiliki `parse` dan `recommend`; ditegaskan di `L509`, `L529`, `L1382`, `L1493` | `PASS` |
| `15` | Fallback *live* tetap `UNVERIFIED` | Ditegaskan `UNVERIFIED` di `L509`, `L1384`, `L1493` (hanya ada mock test `composer-task-mode.test.ts:346-373`) | `PASS` |
| `16` | `ADR-01..12` `Accepted` | `ADR-01..12` terkonfirmasi `Accepted` di `README.md`; dicatat di `L23`, `L1492` | `PASS` |
| `17` | `ADR-13..15` `Proposed` | `ADR-13`, `ADR-14`, `ADR-15` terkonfirmasi `Proposed`; dipertahankan `Proposed` di `L23`, `L1493–L1495` | `PASS` |
| `18` | `DPPL` `Status: Draft` | Tetap `Draft` di header utama (`L7`) dan `§3.1–§3.9` | `PASS` |
| `19` | Aplikasi `v2.0.0` | Referensi rilis aplikasi tetap `PahaMIn v2.0.0` (`L6`, `L1506`, `L2932`) | `PASS` |

---

## 12. Cross-Document Check (`§I`)

Pemeriksaan keselarasan `DPPL.md v2.4.1` terhadap [`SKPL.md`](../requirements/SKPL.md) (`v2.4.1`), [`traceability-matrix.md`](../testing/traceability-matrix.md) (`v2.3.1`), [`DUPL.md`](../testing/DUPL.md) (`v2.6.0`), dan [`DOCUMENTATION-AUDIT-REGISTER.md`](DOCUMENTATION-AUDIT-REGISTER.md) (`v1.3.1`):
- **Tidak ada kontradiksi baru** pada cakupan `14` tabel / `14` RLS / `18+4` *policy* (`NFR-SEC-01`, uji 2 akun `NOT RUN`), status `BR-22` (`Missing — Proposed` / `ADR-15 Proposed`), cakupan i18n `FR-SET-04` (`8` berkas UI), status `FR-TASK-13` (`Implemented (Partial)`, FastAPI `404`, fallback *live* `UNVERIFIED`, `ADR-13 Proposed`), versi aplikasi `v2.0.0`, serta status `Draft`.
- **Catatan status pada `REGISTER v1.3.1`:** `DOCUMENTATION-AUDIT-REGISTER.md v1.3.1` mencatat `VER-DPPL-001..006` dan `DOC-R04` sebagai `RESOLVED-UNVERIFIED` sebelum verifikasi independen ini selesai. Berdasarkan hasil audit ini (khususnya `VER-DPPL-005` `FAILED`), pada pemutakhiran register berikutnya status `VER-DPPL-005` tidak dapat dipromosikan ke `RESOLVED` sampai diperbaiki. Temuan terbuka `DOC-C01`, `DOC-C03`, `DOC-R05`, `DOC-R09`, dan `DOC-R10` dibiarkan `OPEN` sebagaimana mestinya.

---

## 13. Temuan Baru dan Ringkasan Kegagalan Koreksi

| Finding ID | Tipe | Severity | Lokasi (`DPPL.md v2.4.1`) | Ringkasan Masalah dan Bukti | Dampak dan Rekomendasi |
|---|---|---|---|---|---|
| **`VER-DPPL-005`** *(Status Ulang: **`FAILED`**)* | Koreksi Gagal / Defect Material | `MEDIUM` | `§3.4` 2.9 (`L511–L513`), `§3.5` 2 (`L577`) | Klaim pasca-3.1 di `DPPL.md` mengandung 3 kesalahan terhadap `task-draft-store.ts:297–480`: (1) mengklaim `syncTaskLinks` dipanggil untuk tugas berhasil padahal dilewati total jika `failedItems.length > 0` (`L431–L467`) dan nilai kembali `false` diabaikan (`L433`); (2) mengklaim *"item tersisa kembali ke `draftTasks`"* saat gagal di tengah daftar padahal loop terus jalan ke item berikutnya dan cabang `catch`/`cancelConfirming` mempertahankan **seluruh** `draftTasks` (`L475`, `L185–L193`); serta (3) mengklaim `idempotencyKey` menahan kirim ganda di memori klien pada *fallback* padahal `idempotencyKey` tidak pernah dipakai `addTask()` (`L410–L425`, `matrix-store.ts:499`) dan klik ganda aktif hanya ditahan oleh `status === "confirming"` (`L299`). | **Dampak:** Mengaburkan celah nyata hilangnya tautan `tugas_dokumen` saat *partial save* dan risiko duplikasi saat retry *fallback* dalam sesi yang sama. **Rekomendasi:** Perbaiki `§3.4` 2.9 (`L511–L513`) dan `§3.5` 2 (`L577`) sesuai alur tepat `confirmDraft()`. |
| **`VER-DPPL-RV-001`** *(Baru)* | Inconsistency / Branch Simplification | `LOW` | `§5.8.1` (`L2839, L2845, L2860, L2874`) | (1) `L2845` menyederhanakan tujuan redirect non-admin ke `/ruang-paham?new=1`, padahal `login-form.tsx:69` memakai `resolvePostAuthDestination(searchParams.get("next"))`; (2) `L2860` menampilkan seluruh 5 RPC `/admin` secara paralel tanpa membedakan cabang belum terautentikasi (`AdminLoginForm` 0 RPC) maupun tab `filter.menu` (`AdminContent.tsx:100–189`); dan (3) `L2874` belum menyebut syarat `NODE_ENV === "development"` (`demo.ts:73`) serta redirect awal `/masuk`/`/daftar` (`proxy.ts:28–34`). | **Dampak:** Menggambarkan alur bercabang seolah selalu terjadi seragam. **Rekomendasi:** Pertajam keterangan cabang pada `§5.8.1` dan catatan bawahnya (`L2874`). |
| **`VER-DPPL-RV-002`** *(Baru)* | Defect DFD / Arah Aliran | `MEDIUM` | `§5.3` DFD Level 1 (`L3003, L3008, L3010`) | DFD Level 1 bebas `D10 -.-> M` dan `D5 --> D1`, namun pemeriksaan seluruh diagram menyingkap panah terbalik/meleset: (1) `P4 -->\|"cari_potongan top-5"\| D4` (`L3003`) mengarah masuk ke `D4` padahal membaca dari `D4`; (2) `P7 -->\|"Filter Matriks/PDF & Kalender Terpadu"\| D2 & D3` (`L3008`) mengarah masuk ke `D2`/`D3` padahal membaca `dokumen`/`tugas`, dan `P7` (serta `P3`/`P5`) tidak memiliki keluaran kembali ke `M`; serta (3) `P2 & D3 --> P8` (`L3010`) menggantikan pembacaan `D1` (`preferensi`) pada Kamus Data `8.0`. | **Dampak:** Arah panah bertentangan dengan pembacaan basis data nyata dan kelengkapan I/O proses DFD. **Rekomendasi:** Balik panah baca `D4 --> P4`, `D2 & D3 --> P7`, tambahkan aliran keluar `P3/P5/P7 -> M`, dan sesuaikan masukan `P8` dengan `D1, D2, D5, D8`. |
| **`VER-DPPL-RV-003`** *(Baru)* | Governance / Editorial Precision | `LOW` | `§3.1–§3.3`, `§3.5–§3.9` (`L78, 177, 215, 557, 632, 674, 742, 792`) | Delapan catatan kurung menyatakan berkas modular `docs/design/*.md` terpisah *"masih pada `v2.2.0`"*, padahal header kesembilan berkas modular aktual di `docs/design/*.md` seluruhnya adalah **`2.1.0`** (`2026-12-27`), sebagaimana tercatat akurat pada [`DOCUMENTATION-AUDIT-REGISTER.md §2`](DOCUMENTATION-AUDIT-REGISTER.md#L29). | **Dampak:** Inkonsistensi versi berkas modular antara narasi kurung `DPPL.md` dan `AUD-REG-001`. **Rekomendasi:** Koreksi delapan catatan kurung tersebut dari `v2.2.0` ke `v2.1.0`. |

---

## 14. Keterbatasan Bukti

1. Audit ini bersifat **statis dan *read-only***: tidak menjalankan *test suite* (`vitest`, `unittest`, `node --test`), tidak menjalankan *typecheck*/*build*, dan tidak menginspeksi database Supabase produksi/*live* maupun menguji antarmuka di browser.
2. Keadaan katalog database *live*, hak eksekusi `pg_proc`/`information_schema.routine_privileges`, konfigurasi eksposur schema API PostgREST pada dashboard Supabase terkelola, serta skenario runtime (`TC-LIVE-01` 2-akun `14` tabel, *fallback live* `FR-TASK-13`, `/maintenance`, pengalihan *hosting* `/login -> /admin`) tetap **`NOT RUN`** / **`UNVERIFIED`** dalam sesi ini.
3. Kondisi *remote* Git `origin` tidak di-*fetch* sesuai pembatasan keselamatan Git.
4. Ditemukannya perubahan pengguna pra-ada pada `web/lib/stores/ruang-paham-store.ts` (`23/1`) dicatat apa adanya dan tidak dievaluasi/dimodifikasi karena berada di luar cakupan audit dokumentasi `DPPL.md`.

---

## 15. Rekomendasi

1. **Koreksi Lanjutan Terarah `DPPL.md` (`v2.4.1` → `v2.4.2`, Tahap 3.2):**
   - Perbaiki ketiga kesalahan perilaku `VER-DPPL-005` pada `§3.4` sub 2.9 (`L511–L513`) dan `§3.5` sub 2 (`L577`) sesuai alur aktual `task-draft-store.ts`: tegaskan bahwa `syncTaskLinks` dilewati ketika `failedItems.length > 0` dan kembalian `false`-nya diabaikan saat `failedItems.length === 0`; nyatakan *loop* berlanjut melewati item gagal dan `catch`/`cancelConfirming` menjaga seluruh `draftTasks`; serta hapus klaim bahwa `idempotencyKey` menahan kirim ganda di memori klien pada *fallback*.
   - Perbaiki **`VER-DPPL-RV-002`** pada DFD Level 1 `§5.3` (`D4 -> P4`, `D2 & D3 -> P7`, keluaran `P3/P5/P7 -> M`, `D1 -> P8` menggantikan `P2/D3 -> P8`).
   - Sekalian rapikan **`VER-DPPL-RV-001`** (`§5.8.1` `resolvePostAuthDestination(next)`, RPC `/admin` kondisional per menu, dan syarat `NODE_ENV=development` demo) serta **`VER-DPPL-RV-003`** (rujukan versi modular `v2.1.0` pada 8 subbagian `§3`).
2. **Pemutakhiran `DOCUMENTATION-AUDIT-REGISTER.md` (Siklus Terkendali Berikutnya):**
   - Tetapkan `VER-DPPL-001` dan `VER-DPPL-006` ke `RESOLVED`; pertahankan `VER-DPPL-002`, `VER-DPPL-003`, `VER-DPPL-004` sesuai tindak lanjut `VER-DPPL-RV-001..003` atau catat ketiganya sebagai temuan baru; serta turunkan status `VER-DPPL-005` dari `RESOLVED-UNVERIFIED` menjadi `OPEN` (`FAILED` di re-verifikasi) sampai patch `2.4.2` terverifikasi.
   - Jangan menutup `DOC-C01`, `DOC-C03`, `DOC-R05`, `DOC-R09`, atau `DOC-R10` sebelum berkas modular, keputusan `ADR-13..15`, dan uji *live* diselesaikan.

---

## 16. Git Safety Report

- Audit berjalan ketat dalam mode **READ-ONLY** kecuali pembuatan satu berkas laporan ini: [`docs/audit/DOC-DPPL-INDEPENDENT-REVERIFICATION-001.md`](DOC-DPPL-INDEPENDENT-REVERIFICATION-001.md).
- `DPPL.md`, `DOCUMENTATION-AUDIT-REGISTER.md`, `SKPL.md`, `DUPL.md`, `traceability-matrix.md`, berkas modular, source code (`web/`, `api/`), migrasi SQL (`backend/`), ADR, dan berkas pengguna (`web/lib/stores/ruang-paham-store.ts`) **tidak diubah**.
- Tidak ada skrip audit sementara yang ditambahkan ke dalam repository.
- Tidak ada operasi `git reset`, `clean`, `stash`, `checkout`, `restore`, `commit`, `tag`, `push`, maupun `fetch` yang dijalankan.
- *Working tree* tetap **tidak bersih** (mempertahankan seluruh `7` berkas `M` dan `15` entri `??` pra-audit, ditambah laporan ini menjadi `16` entri `??` di `docs/`, serta membiarkan utuh aktivitas paralel pengguna pada `web/components/ruang-paham/*` dan `web/lib/stores/__tests__/ruang-paham-store.test.ts` sehingga total akhir terbaca `21` `M` dan `21` `??` dengan `0` berkas *staged*).
