# Perancangan Basis Data PahaMIn (*Database Design* — 14 Tabel dan Storage)

**ID Dokumen:** `DES-DB-001`  
**Versi Dokumen:** `2.4.2` *(Sinkronisasi metadata dengan Dokumen Induk `DPPL.md v2.4.2`; isi DDL rinci merujuk baseline modular `v2.1.0`)*  
**Dokumen Induk Otoritatif (*Single Source of Truth*):** [DPPL.md](DPPL.md) (`v2.4.2`)  
**Peran Dokumen:** Rincian pendamping modular (*Companion Detail*); apabila terdapat perbedaan jumlah objek SQL (`13` *trigger* aktif, `21` fungsi SQL unik / `9` RPC) atau status bukti verifikasi (laporan cek katalog historis `2026-12-27`; uji isolasi 2 akun `14` tabel `NOT RUN`), **[DPPL.md](DPPL.md)** berlaku sebagai acuan otoritatif.  
**Diagram Terkait:** [ERD Logis](../diagrams/database/erd-logical.md) | [ERD Fisik](../diagrams/database/erd-physical.md)  
**Sumber Kebenaran SQL:** `backend/supabase/migrations/` (`202611180001` s.d. `202612270001`)  
**Terakhir Diperbarui:** `2026-12-29`  
**Status:** `Draft` *(Konsolidasi metadata Tahap 5; rujukan otoritatif rekonsiliasi migrasi dan status uji di `DPPL.md v2.4.2` dan `DUPL.md`)*  
**Navigasi Silang:** [DPPL.md](DPPL.md) | [architecture.md](architecture.md) | [component-design.md](component-design.md) | [api-contract.md](api-contract.md) | [process-design.md](process-design.md) | [security-design.md](security-design.md) | [ui-design.md](ui-design.md) | [error-handling.md](error-handling.md) | [deployment-design.md](deployment-design.md) | [SKPL.md](../requirements/SKPL.md) | [RTM](../testing/traceability-matrix.md) | [DUPL.md](../testing/DUPL.md)

---

## 1. Riwayat Migrasi SQL (`backend/supabase/migrations/`)

| Urutan dan Berkas | Cakupan Perubahan | Status Git dan Rilis |
|---|---|---|
| `202611180001_forms.sql` | Tabel `profil_pengguna`, `tugas`, `dokumen`; *trigger* `buat_profil()`, `periksa_kuota_dokumen()`, `cegah_file_yatim()`; `sesi_aktif()`; *bucket* privat `dokumen-pdf` (`5 MB`, `application/pdf`) dan *policy* Storage | Committed (`v0.3.0+`) |
| `202611180002_upload_receipts.sql` | Kolom `dokumen.diunggah_pada` dan *trigger* `periksa_bukti_unggah()` | Committed (`v0.3.0+`) |
| `202612040001_ruang_paham.sql` | Ekstensi `vector`; evolusi `dokumen` (`PROCESSING`/`READY`/`FAILED`, `jumlah_halaman`, `kode_error`, `ringkasan`); tabel `potongan_dokumen` (`vector(768)` dan indeks HNSW *cosine*); tabel `pesan_chat`; fungsi `cari_potongan()` | Committed (`v0.3.0+`) |
| `202612040002_profil_tugas_umpan_balik.sql` | Kolom `profil_pengguna` (`dibuat_pada`, `streak_belajar`, `preferensi`); *trigger* `catat_waktu_perubahan()`; tabel `umpan_balik`; fungsi `hitung_streak_belajar()` (`Asia/Jakarta`) dan *trigger* *streak* *chat* | Committed (`v0.3.0+`) |
| `202612040003_timeout_dokumen.sql` | Ekstensi `pg_cron`; indeks parsial `dokumen_menunggu_pemrosesan`; *cron* `bersihkan-dokumen-macet` tiap 1 menit (`> 10` menit → `FAILED / TIMEOUT`) | Committed (`v0.3.0+`) |
| `202612240001_tugas_tenggat.sql` | Kolom opsional `tugas.tenggat` (`date`) dan hak akses *update* | Committed (`v1.2.0+`) |
| `202612250001_admin.sql` | Tabel `admin_pahamin`; kolom `umpan_balik.status`; 5 RPC `SECURITY DEFINER` (`akses_admin`, `ringkasan_admin`, `pengguna_admin`, `umpan_balik_admin`, `ubah_status_admin`) | Committed (`v1.2.0+`) |
| `202612260001_p0_alignment.sql` | Kolom `dokumen.embed_provider` dan `dokumen.embed_model` serta hak akses *update* (`P0`) | Committed (`v1.3.0`) |
| `202612260002_p1_features.sql` | Tabel `periode_semester`, `mata_kuliah`, `tugas_dokumen`, `notifikasi_pengguna`; kolom `tugas` (`status_tugas`, `selesai_pada`, `matkul_id`) dan *trigger* `selaraskan_status_tugas()`; kolom `dokumen` (`kategori`, `matkul_id`, `diarsipkan`), *trigger* kuota non-arsip serta `periksa_arsip_dokumen()` serta `GRANT` sisipan `semester_id`/`matkul_id` | Committed (`v1.3.0` → `v2.0.0`) — `Live Verified` (`2026-12-27`) |
| `202612260003_p2_features.sql` | Kolom `tugas` (`prasyarat_tugas_id`, `estimasi_menit`, `aturan_ulang`), *constraint* `tugas_tidak_siklus_diri`, `tugas_milik_pengguna()`, *trigger* rekursif `cegah_siklus_tugas()`; tabel `agenda_akademik`; `dokumen.versi` dan *policy* Storage `pdf_update`; `pesan_chat.versi_dokumen`; tabel `riwayat_aktivitas` | Committed (`v2.0.0` `37d39cf`) — `Live Verified` (`2026-12-27`) |
| `202612270001_admin_monitoring_maintenance.sql` | Tabel *singleton* `pengaturan_sistem` (`rls=true`, *policy* `pengaturan_sistem_select` untuk `anon`/`authenticated`); 3 RPC `SECURITY DEFINER`: `status_maintenance()`, `ubah_maintenance_admin(p_aktif, p_pesan)`, dan `monitoring_admin()` | `Live Verified` (`2026-12-27`: `dashboardAdmin` → `v2.0.0`) |

---

## 2. Kamus Data Lengkap (`14 Tabel Domain Public`)

### 2.1 `public.profil_pengguna`
| Kolom | Tipe | Null | Default | Constraint / Keterangan |
|---|---|---|---|---|
| `user_id` | `uuid` | NOT NULL | — | PK, FK → `auth.users(id) ON DELETE CASCADE` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | Diisi backfill dari `auth.users.created_at` |
| `diperbarui_pada` | `timestamptz` | NOT NULL | `now()` | Trigger `profil_diperbarui` (`catat_waktu_perubahan()`); kolom yang di-UPDATE saat sinkronisasi auth |
| `streak_belajar` | `integer` | NOT NULL | `0` | `CHECK (streak_belajar >= 0)`; diperbarui otomatis oleh trigger `perbarui_streak_belajar()` |
| `preferensi` | `jsonb` | NOT NULL | `'{}'::jsonb` | `CHECK (jsonb_typeof(preferensi) = 'object')`; menyimpan `theme`, `textSize`, `language`, `taskReminder`, `streakNotification`, `chatStyle`, `ambangPengingatHari`, `persetujuanCloudAiPada` |

### 2.2 `public.periode_semester`
| Kolom | Tipe | Null | Default | Constraint / Indeks |
|---|---|---|---|---|
| `semester_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE` |
| `nama` | `varchar(60)` | NOT NULL | — | `CHECK (nama ~ '[^[:space:]]')` |
| `tanggal_mulai` | `date` | NOT NULL | — | — |
| `tanggal_selesai` | `date` | NOT NULL | — | `CHECK (tanggal_selesai > tanggal_mulai)` |
| `aktif` | `boolean` | NOT NULL | `true` | Indeks komposit `periode_semester_pemilik(user_id, aktif, tanggal_mulai desc)` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |
| `diperbarui_pada` | `timestamptz` | NOT NULL | `now()` | Trigger `periode_semester_diperbarui` (`catat_waktu_perubahan()`) |

### 2.3 `public.mata_kuliah`
| Kolom | Tipe | Null | Default | Constraint / Indeks |
|---|---|---|---|---|
| `matkul_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE` |
| `semester_id` | `uuid` | NULL | — | FK → `periode_semester(semester_id) ON DELETE SET NULL` |
| `kode` | `varchar(20)` | NULL | — | Kode mata kuliah opsional |
| `nama` | `varchar(100)` | NOT NULL | — | `CHECK (nama ~ '[^[:space:]]')`; dua partial unique index: `mata_kuliah_unik_semester(user_id, semester_id, lower(nama)) WHERE semester_id IS NOT NULL` dan `mata_kuliah_unik_umum(user_id, lower(nama)) WHERE semester_id IS NULL` |
| `warna` | `varchar(20)` | NOT NULL | `'#2563EB'` | Kode hex warna badge |
| `ikon` | `varchar(30)` | NOT NULL | `'book'` | Identifier ikon |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |

### 2.4 `public.agenda_akademik` *(Paket P2)*
| Kolom | Tipe | Null | Default | Constraint / Indeks |
|---|---|---|---|---|
| `agenda_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE` |
| `matkul_id` | `uuid` | NULL | — | FK → `mata_kuliah(matkul_id) ON DELETE SET NULL` |
| `judul` | `varchar(150)` | NOT NULL | — | `CHECK (length(btrim(judul)) BETWEEN 1 AND 150 AND judul ~ '[^[:space:]]')` |
| `jenis` | `varchar(15)` | NOT NULL | `'kegiatan'` | `CHECK (jenis IN ('kuliah', 'uts', 'uas', 'kegiatan'))` |
| `mulai_pada` | `timestamptz` | NOT NULL | — | Indeks `agenda_akademik_pemilik(user_id, mulai_pada)` |
| `selesai_pada` | `timestamptz` | NOT NULL | — | `CHECK (selesai_pada >= mulai_pada)` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |
| `diperbarui_pada` | `timestamptz` | NOT NULL | `now()` | Trigger `agenda_akademik_diperbarui` (`catat_waktu_perubahan()`) |

### 2.5 `public.tugas`
| Kolom | Tipe | Null | Default | Constraint / Trigger |
|---|---|---|---|---|
| `tugas_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE`; indeks `tugas_pemilik(user_id, dibuat_pada)` |
| `matkul_id` | `uuid` | NULL | — | FK → `mata_kuliah(matkul_id) ON DELETE SET NULL` (diverifikasi pemilik via RLS) |
| `prasyarat_tugas_id` | `uuid` | NULL | — | Self-FK → `tugas(tugas_id) ON DELETE SET NULL`; `CHECK tugas_tidak_siklus_diri (prasyarat_tugas_id <> tugas_id)`; partial index `tugas_prasyarat_idx`; trigger `tugas_anti_siklus` (`cegah_siklus_tugas()`) *(P2)* |
| `judul` | `varchar(150)` | NOT NULL | — | `CHECK (length(btrim(judul)) BETWEEN 1 AND 150 AND judul ~ '[^[:space:]]')` |
| `mendesak` | `boolean` | NOT NULL | — | Sumbu urgensi Eisenhower |
| `penting` | `boolean` | NOT NULL | — | Sumbu kepentingan Eisenhower |
| `status_tugas` | `varchar(15)` | NOT NULL | `'TODO'` | `CHECK (status_tugas IN ('TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED'))` |
| `selesai` | `boolean` | NOT NULL | `false` | Diselaraskan dengan `status_tugas` oleh trigger `tugas_selaraskan_status` (`selaraskan_status_tugas()`) |
| `selesai_pada` | `timestamptz` | NULL | — | Diisi/dihapus oleh trigger `selaraskan_status_tugas()` (bukan constraint `CHECK` terpisah di SQL) |
| `tenggat` | `date` | NULL | — | Tanggal tenggat opsional (`YYYY-MM-DD`) |
| `estimasi_menit` | `integer` | NULL | — | `CHECK (estimasi_menit IS NULL OR estimasi_menit BETWEEN 5 AND 1440)` *(P2)* |
| `aturan_ulang` | `jsonb` | NULL | — | `CHECK (aturan_ulang IS NULL OR (jsonb_typeof(aturan_ulang) = 'object' AND (aturan_ulang->>'frekuensi') IN ('mingguan', 'bulanan')))` *(P2)* |
| `posisi` | `integer` | NOT NULL | `0` | `CHECK (posisi >= 0)` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |
| `diperbarui_pada` | `timestamptz` | NOT NULL | `now()` | Trigger `tugas_diperbarui`; dipakai sebagai token *Optimistic Locking* (`BR-21`) |

### 2.6 `public.dokumen`
| Kolom | Tipe | Null | Default | Constraint / Trigger |
|---|---|---|---|---|
| `dokumen_id` | `uuid` | NOT NULL | `gen_random_uuid()` | PK; `UNIQUE (dokumen_id, user_id)` untuk composite FK dari `pesan_chat` |
| `user_id` | `uuid` | NOT NULL | `auth.uid()` | FK → `auth.users(id) ON DELETE CASCADE`; indeks `dokumen_pemilik(user_id)` |
| `matkul_id` | `uuid` | NULL | — | FK → `mata_kuliah(matkul_id) ON DELETE SET NULL` |
| `nama_file` | `varchar(255)` | NOT NULL | — | `CHECK (length(btrim(nama_file)) > 0)` |
| `lokasi_file` | `varchar(512)` | NOT NULL | — | `UNIQUE`; `CHECK (lokasi_file = user_id::text || '/' || dokumen_id::text || '.pdf')` |
| `kategori` | `varchar(20)` | NOT NULL | `'materi'` | `CHECK (kategori IN ('silabus', 'materi', 'referensi', 'tugas'))` |
| `ukuran_file` | `bigint` | NOT NULL | — | `CHECK (ukuran_file BETWEEN 1 AND 5242880)` |
| `status_proses` | `varchar(10)` | NOT NULL | `'PENDING'` | `CHECK (status_proses IN ('PENDING', 'PROCESSING', 'READY', 'FAILED'))` |
| `jumlah_halaman` | `integer` | NULL | — | `CHECK (jumlah_halaman BETWEEN 1 AND 20)` |
| `kode_error` | `varchar(30)` | NULL | — | `CHECK ((status_proses = 'FAILED') = (kode_error IS NOT NULL))` |
| `diarsipkan` | `boolean` | NOT NULL | `false` | Trigger `dokumen_arsip_guard` (`periksa_arsip_dokumen()`): arsip butuh `READY`, restore cek kuota aktif `< 10` |
| `versi` | `integer` | NOT NULL | `1` | `CHECK (versi >= 1)` *(P2)* |
| `embed_provider` | `varchar(20)` | NULL | — | Provider embedding saat indeksasi (`ollama`/`gemini`) |
| `embed_model` | `varchar(60)` | NULL | — | Nama model embedding saat indeksasi |
| `ringkasan` | `text` | NULL | — | JSON string `{"summary":...,"key_points":...}`; `CHECK ((ringkasan IS NULL) = (ringkasan_dibuat_pada IS NULL))` |
| `ringkasan_dibuat_pada` | `timestamptz` | NULL | — | Timestamp pembuatan ringkasan |
| `diunggah_pada` | `timestamptz` | NULL | — | Trigger `dokumen_bukti_unggah` mengecek eksistensi objek Storage |
| `diproses_pada` | `timestamptz` | NULL | — | Partial index `dokumen_menunggu_pemrosesan(diproses_pada) WHERE status_proses = 'PROCESSING'` untuk job `pg_cron` |
| `dibuat_pada` | `timestamptz` | NOT NULL | `now()` | — |

### 2.7 `public.tugas_dokumen`, `public.potongan_dokumen`, dan `public.pesan_chat`
- **`public.tugas_dokumen`:** PK komposit `(tugas_id, dokumen_id)`, FK masing-masing `ON DELETE CASCADE`; indeks `tugas_dokumen_dokumen_idx(dokumen_id)`.
- **`public.potongan_dokumen`:** `potongan_id` (PK), `dokumen_id` (FK `ON DELETE CASCADE`), `urutan` (`integer > 0`, `UNIQUE(dokumen_id, urutan)`), `halaman` (`1..20`), `isi` (`text` non-spasi), `embedding` (`extensions.vector(768) NOT NULL`, `CHECK (extensions.vector_norm(embedding) > 0)`); indeks HNSW *cosine* `potongan_embedding_cosine`.
- **`public.pesan_chat`:** `pesan_id` (PK), `dokumen_id` dan `user_id` (*composite* FK → `dokumen(dokumen_id, user_id) ON DELETE CASCADE`), `peran` (`'user'`|`'assistant'`), `isi` (`text` non-spasi), `sumber` (`jsonb` array khusus `assistant`), `versi_dokumen` (`integer >= 1 DEFAULT 1` *(P2)*), `urutan` (`integer > 0`, `UNIQUE(dokumen_id, urutan)`), `dibuat_pada`; indeks `pesan_chat_pemilik(user_id, dibuat_pada)`. *Trigger* `streak_setelah_chat` dan `streak_setelah_hapus_chat` memanggil `perbarui_streak_belajar()`.

### 2.8 `public.notifikasi_pengguna`, `public.riwayat_aktivitas`, `public.umpan_balik`, `public.admin_pahamin`, dan `public.pengaturan_sistem`
- **`public.notifikasi_pengguna`:** `notifikasi_id` (PK), `user_id` (FK CASCADE), `jenis` (`'task_due'|'task_overdue'|'streak'|'system'`), `target_id` (**`uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000'::uuid`**), `tanggal_pemicu` (`date`), `judul` (`varchar(120)`), `pesan` (`text`), `dibaca` (`boolean DEFAULT false`), `dibuat_pada`; *unique constraint* `notifikasi_unik_harian(user_id, jenis, target_id, tanggal_pemicu)`; indeks `notifikasi_pengguna_pemilik(user_id, dibaca, dibuat_pada desc)`.
- **`public.riwayat_aktivitas` *(P2)*:** `aktivitas_id` (PK), `user_id` (FK CASCADE), `aksi` (`varchar(40)`), `entitas_jenis` (`varchar(30)`), `entitas_id` (`uuid NULL`), `ringkasan` (**`varchar(255) NOT NULL`**), `dibuat_pada`; indeks `riwayat_aktivitas_pemilik(user_id, dibuat_pada desc)`.
- **`public.umpan_balik`:** `umpan_balik_id` (PK), `user_id` (FK CASCADE), `jenis` (`'bug'|'feedback'`), `isi` (`text <= 2000` non-spasi), `status` (`varchar(10) DEFAULT 'baru' CHECK IN ('baru', 'diproses', 'selesai')`), `dibuat_pada`; indeks `umpan_balik_pemilik(user_id, dibuat_pada)`. *(Catatan: kolom `catatan_admin` tidak ada di migrasi `202612250001_admin.sql`; `ubah_status_admin` hanya memperbarui kolom `status`)*.
- **`public.admin_pahamin`:** `user_id` (PK FK → `auth.users(id) ON DELETE CASCADE`); seluruh hak `public`/`anon`/`authenticated` dicabut, hanya dibaca `SECURITY DEFINER` (`akses_admin()`, `pengguna_admin()`) dan `service_role` Edge Function.
- **`public.pengaturan_sistem` *(Migrasi `202612270001`)*:** Tabel konfigurasi *singleton* dengan `id` (`boolean PRIMARY KEY DEFAULT true CHECK (id)`), `maintenance_aktif` (`boolean DEFAULT false`), `pesan_maintenance` (`text`, `<= 500` non-spasi), dan `diperbarui_pada` (`timestamptz`); RLS aktif dengan `GRANT SELECT` (`pengaturan_sistem_select`) untuk `anon`/`authenticated`, sedangkan mutasi hanya lewat `ubah_maintenance_admin()`.

---

## 3. Kebijakan Keamanan (RLS, Storage, Trigger, dan RPC)

1. **RLS dan Hak Kolom:** Seluruh `14` tabel mengaktifkan `ENABLE ROW LEVEL SECURITY`. Pada `12` tabel data milik pengguna, akses `anon` dicabut dan *policy* mengecek `(select auth.uid()) = user_id AND (select public.sesi_aktif())` (`mata_kuliah`, `tugas`, `dokumen`, dan `agenda_akademik` juga memvalidasi pemilik relasi). `admin_pahamin` bersifat *default-deny*, sedangkan `pengaturan_sistem` hanya mengizinkan `SELECT` publik (`ubah_maintenance_admin()` untuk tulis). `GRANT` dibatasi per kolom (misal `profil_pengguna` hanya boleh *update* `diperbarui_pada` dan `preferensi`).
2. **Fungsi dan RPC Terdaftar (`10` Fungsi Utama / RPC + Trigger Internal):**
   - `cari_potongan(p_dokumen_id, p_embedding, p_limit)` dan `hitung_streak_belajar()` — `SECURITY INVOKER` (RLS tetap berlaku).
   - `sesi_aktif()` dan `tugas_milik_pengguna(p_tugas_id)` — `SECURITY DEFINER` untuk evaluasi cepat di RLS *policy*.
   - `akses_admin()`, `ringkasan_admin()`, `pengguna_admin(p_cari, p_offset)`, `umpan_balik_admin(p_jenis, p_tanggal, p_offset)`, `ubah_status_admin(p_id, p_status)`, `ubah_maintenance_admin(p_aktif, p_pesan)`, dan `monitoring_admin()` — `SECURITY DEFINER` dengan `search_path = ''` dan wajib mengecek `public.akses_admin()`.
   - `status_maintenance()` — `SECURITY DEFINER` (`anon`, `authenticated`) mengembalikan `{aktif, pesan, diperbarui_pada}`.
3. **Bucket Storage Privat `dokumen-pdf`:** `public = false`, batas ukuran 5 MB, MIME `application/pdf`; memiliki 4 *policy* (`pdf_insert`, `pdf_select`, `pdf_delete`, dan `pdf_update` dari migrasi P2) dengan prefiks `(storage.foldername(name))[1] = auth.uid()::text` dan `sesi_aktif()`.
4. **Utang Teknis Verifikasi:** Skrip `backend/supabase/queries/verifikasi_crud_dan_rls.sql` saat ini baru mencakup 6 tabel awal dan perlu diperluas agar mencakup seluruh 14 tabel saat verifikasi transaksi 2-akun *live*.
