# Aturan Bisnis PahaMIn (*Business Rules*)

**ID Dokumen:** `REQ-BR-001`  
**Versi Dokumen:** `2.4.2` *(Sinkronisasi metadata dengan Dokumen Induk `SKPL.md v2.5.1`; isi teknis rinci merujuk baseline modular `v2.1.0`)*\
**Dokumen Induk Otoritatif (*Single Source of Truth*):** [SKPL.md](SKPL.md) (`v2.5.1`)\
**Peran Dokumen:** Rincian pendamping modular (*Companion Detail*); apabila terdapat perbedaan detail aturan atau koreksi audit (`v2.2.0`–`v2.4.1`, termasuk `BR-22` dan analisis #15), **[SKPL.md](SKPL.md)** berlaku sebagai acuan otoritatif.  
**Terakhir Diperbarui:** `2027-01-01`\
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Kebijakan Editorial:** [EDITORIAL_AND_LANGUAGE_POLICY.md](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)  
**Navigasi Silang:** [SKPL.md](SKPL.md) | [system-scope.md](system-scope.md) | [functional-requirements.md](functional-requirements.md) | [non-functional-requirements.md](non-functional-requirements.md) | [use-case-specification.md](use-case-specification.md) | [acceptance-criteria.md](acceptance-criteria.md) | [DPPL.md](../design/DPPL.md) | [RTM](../testing/traceability-matrix.md) | [DUPL.md](../testing/DUPL.md)

Dokumen ini menganalisis seluruh **8 domain bisnis PahaMIn**, membedakan aturan yang sudah terbukti di kode/migrasi (`Existing`), terdokumentasi tetapi belum terbukti di lingkungan *live* (`Documented but Unverified`), dan celah aturan yang perlu ditetapkan (`Proposed` / `Missing`).

---

## 1. Status Klasifikasi Aturan Bisnis (`BR-01` s.d. `BR-25`)

Legenda status (mengacu pada [Kebijakan Bahasa dan Standar Editorial](../governance/EDITORIAL_AND_LANGUAGE_POLICY.md)): `Existing` (Sudah Ada), `Partial` (Sebagian), `Documented but Unverified` (Terdokumentasi, Belum Diverifikasi), `Missing` (Belum Tersedia), dan `Proposed` (Diusulkan).

| Klasifikasi | Arti | Daftar ID |
|---|---|---|
| **`Existing`** | Diterapkan pada kode aplikasi dan/atau *trigger*/*constraint* SQL serta terverifikasi pengujian unit atau inspeksi | `BR-01`, `BR-03`, `BR-04`, `BR-05`, `BR-06`, `BR-07`, `BR-08`, `BR-09`, `BR-12`, `BR-13` *(parsial)*, `BR-14`, `BR-15`, `BR-16`, `BR-17`, `BR-18`, `BR-19`, `BR-21` *(kecuali `deleteTask`)* |
| **`Partial` / `Documented but Unverified`** | Kode/skema tersedia, namun pembuktian penerapan sistem/*eksekusi live* atau cabang tertentu belum lengkap | `BR-02` *(RLS live P2 belum dijalankan)*, `BR-10` (`/admin` live tertunda), `BR-11` *(Edge Function live tertunda)*, `BR-13` *(`pg_cron` dan `bump_version` pra-unduh)* |
| **`Missing` / `Proposed`** | Celah akuntabilitas/keamanan yang teridentifikasi pada audit domain dan diusulkan untuk rilis berikutnya | **`BR-22`** (Jejak Audit Tindakan Admin), **`BR-23`** (Pencatatan Aktivitas Sisi Server/Trigger), **`BR-24`** (Urutan Prasyarat Ketat pada Rekomendasi AI), **`BR-25`** (Penguncian Penghapusan Tugas Paralel via `diperbarui_pada`) |

---

## 2. Katalog Spesifikasi Aturan Bisnis (`BR-01` s.d. `BR-25`)

### 2.1 Domain A dan B — Siklus Hidup dan Perencanaan Tugas

| ID Aturan | Nama Aturan | Domain | Deskripsi dan Perilaku yang Diharapkan | Kondisi dan Pengecualian | Relasi (`FR` / `UC` / Rancangan) | Verifikasi dan Status |
|---|---|---|---|---|---|---|
| **`BR-01`** | Penentuan dan Penyelarasan Kuadran Eisenhower | Siklus Hidup dan Perencanaan Tugas | Menempatkan tugas ke `DO` (`mendesak=true, penting=true`), `DECIDE` (`false, true`), `DELEGATE` (`true, false`), atau `DELETE` (`false, false`). Pemindahan kuadran menyelaraskan kedua *flag* atomik dan menghitung ulang `posisi` (`0..n-1`). Prioritas: `DO > DECIDE > tenggat terdekat > posisi`. | **Kondisi:** Tambah, pindah, ubah tugas.<br>**Pengecualian:** Tidak ada (kuadran selalu diturunkan). | `FR-TASK-01,03,06,07,10,13`, `FR-AI-02` / `UC-04,05,19` / `web/lib/schemas/matrix.ts` | Unit (`matrix.test.ts`, `matrix-store.test.ts`) — `Existing` |
| **`BR-05`** | Validitas Tanggal Akademik dan Tenggat Tugas | Perencanaan Tugas dan Akademik | Tanggal berformat valid kalender WIB; `tanggal_selesai > tanggal_mulai` (semester); `selesai_pada >= mulai_pada` (agenda). Pembuatan tugas dengan `tenggat < hari ini` ditolak hingga konfirmasi retrospektif. | **Kondisi:** Atur tenggat, semester, agenda.<br>**Pengecualian:** Tugas tanpa tenggat sah; edit tugas lama bertenggat lampau tetap sah (`allowPast`). | `FR-TASK-12,13,17,20`, `FR-ACAD-01,03` / `UC-04,06,16,17` / `validateTaskDeadline`, SQL `CHECK` | Unit (`classify-task.test.ts`, `academic-store.test.ts`) — `Existing` |
| **`BR-06`** | Siklus Hidup dan Transisi Status Tugas | Siklus Hidup Tugas dan Pemantauan Progres | Hanya menerima status `TODO`, `IN_PROGRESS`, `DONE`, `ARCHIVED` (`STT-01`). *Trigger* SQL `selaraskan_status_tugas()` menyinkronkan `selesai = (status_tugas = 'DONE')`, mengisi `selesai_pada = statement_timestamp()` saat `DONE`, dan mengosongkannya saat dibuka kembali (*reopen*). | **Kondisi:** Ubah status/selesai.<br>**Pengecualian:** Arsip langsung tugas aktif memunculkan dialog konfirmasi (`ArchiveTaskDialog`). | `FR-TASK-05,06,09,15,20`, `FR-PROD-01` / `UC-05,06,19` / `202612260002_p1_features.sql` | Unit (`matrix-store.test.ts`) dan Inspeksi SQL — `Existing` |
| **`BR-07`** | Identifikasi dan Penanganan Tugas Terlambat | Perencanaan Tugas dan Progres | Tugas aktif (`TODO`/`IN_PROGRESS`) dengan `tenggat < hari ini (Asia/Jakarta)` diberi penanda non-warna `Terlambat`, tombol penjadwalan ulang (*reschedule*), serta saran eskalasi ke `DO` khusus kuadran `DECIDE`. | **Kondisi:** Evaluasi tugas aktif harian.<br>**Pengecualian:** Tugas `DONE`/`ARCHIVED` dan kuadran `DELETE` tidak memicu saran eskalasi. | `FR-TASK-16`, `FR-PROD-01` / `UC-05,19` / `task-card.tsx`, `task-card-meta.tsx` | Unit (`p1-matrix-and-views.test.tsx`) — `Existing` |
| **`BR-08`** | Integritas Prasyarat Antartugas Asiklik | Perencanaan Tugas | Maksimal `1` `prasyarat_tugas_id` milik `user_id` yang sama (`tugas_milik_pengguna`). Penetapan diri sendiri atau siklus ditolak oleh UI (`wouldCreateDependencyCycle`) dan *trigger* rekursif SQL `cegah_siklus_tugas()`. | **Kondisi:** Setel prasyarat, selesaikan, atau hapus tugas.<br>**Pengecualian:** Tugas terblokir boleh diselesaikan via dialog `PrerequisiteOverrideDialog`. Hapus prasyarat memutus relasi (`ON DELETE SET NULL`). | `FR-TASK-19`, `FR-AI-02` / `UC-05,06` / `202612260003_p2_features.sql`, `matrix-store.ts` | Unit (`matrix-store.test.ts`, `ruang-paham.test.mjs`) dan SQL P2 (`Pending Live Verification`) — `Existing` |
| **`BR-21`** | Pengendalian Penguncian Optimistis Tugas (*Optimistic Locking*) | Siklus Hidup Tugas | `setTaskStatus` dan `updateTaskDetails` menyaring `.eq("diperbarui_pada", expectedUpdatedAt)`. Bila `0` baris terpembaruan dan tugas masih ada di basis data, mutasi ditolak (`status: "conflict"`), *state* disinkronkan ke server, dan muncul *toast* konflik. | **Kondisi:** Pembaruan tugas paralel.<br>**Pengecualian saat ini:** `deleteTask` dan `reorderTasks` *sibling* belum memakai kunci *timestamp* (lihat `BR-25`). | `FR-TASK-06,09,10,15` / `UC-05,06` / `matrix-store.ts` (`runTaskMutationWithLock`) | Unit (`matrix-store.test.ts`) — `Partial` |
| **`BR-25`** *(Diusulkan)* | Perlindungan Konflik Penghapusan Tugas Paralel | Siklus Hidup Tugas | Penghapusan tugas (`deleteTask`) seharusnya menyertakan `expectedUpdatedAt` atau konfirmasi sinkron jika judul atau status baru saja diperbarui sesi lain agar suntingan terakhir dari perangkat lain tidak terhapus tanpa disadari. | **Kondisi:** Hapus tugas di sesi konkuren. | `FR-TASK-11` / `UC-06` / `matrix-store.ts` | `Proposed` (`Missing` pada kode saat ini) |

### 2.2 Domain C dan D — Perencanaan Akademik dan Pemantauan Progres

| ID Aturan | Nama Aturan | Domain | Deskripsi dan Perilaku yang Diharapkan | Kondisi dan Pengecualian | Relasi | Verifikasi dan Status |
|---|---|---|---|---|---|---|
| **`BR-18`** | Keselarasan Akademik dan Kepadatan Beban | Perencanaan Akademik | Semester, mata kuliah, agenda, tugas, dan dokumen dikaitkan melalui `semester_id` dan `matkul_id`. Kalender menandai hari padat bila tugas aktif pada tanggal `T` `>= threshold` (bawaan `3`) di dekat UTS/UAS (`<= 2` hari), dan beban 7 hari WIB `>= 1200` menit ditandai `overload`. | **Kondisi:** Filter akademik atau render kalender/produktivitas.<br>**Pengecualian:** Tugas/dokumen tanpa mata kuliah tetap dikelola di papan umum. | `FR-ACAD-01..04`, `FR-DOC-13`, `FR-PROD-02` / `UC-16,17,19` / `calendar.ts`, `academic-store.ts` | Unit (`p2-calendar-export-i18n.test.ts`, `ruang-paham.test.mjs`) — `Existing` |

#### Rumus Metrik Pemantauan Progres (`web/lib/productivity/stats.ts` dan `web/lib/schemas/calendar.ts`)
- **Batas Hari WIB (`toJakartaDateKey`):** Konversi `UTC` ke `Asia/Jakarta` melalui *offset* konstan `+07:00` (*WIB*) agar penyelesaian pukul `23:55 WIB` tetap masuk hari yang sama dan `00:05 WIB` masuk hari berikutnya.
- **Ketepatan Waktu (`computeProductivitySummary`):** Mengecualikan tugas `ARCHIVED`. Tugas `DONE` dianggap `onTime` apabila `tenggat == null` **atau** `toJakartaDateKey(selesaiPada) <= tenggat`; selain itu dihitung `late`. Rasio tepat waktu: `round((onTimeCount / completedTotal) * 100)` (`0` bila `completedTotal == 0`).
- **Tugas Aktif Terlambat (`overdueActiveCount`):** Jumlah tugas berstatus `TODO` atau `IN_PROGRESS` dengan `tenggat < todayIsoJakarta`.
- **Beban Kerja 7 Hari (`computeWeeklyWorkload`):** Akumulasi `estimasiMenit` tugas `TODO`/`IN_PROGRESS` yang bertenggat dalam `[todayIso, todayIso + 6]`. Dianggap kelebihan beban (`isOverloaded`) bila `totalMinutes >= 1200` atau (`nearExamWarning == true` dan `taskCount >= 3`).
- **Streak Belajar (`streak_setelah_chat` SQL *trigger*):** Menghitung hari unik berurutan ke belakang hingga hari ini (atau kemarin jika hari ini belum ada percakapan) saat pengguna mengirim pesan `peran = 'user'` di `pesan_chat` menurut `AT TIME ZONE 'Asia/Jakarta'`.

### 2.3 Domain E — Siklus Hidup Dokumen

| ID Aturan | Nama Aturan | Domain | Deskripsi dan Perilaku yang Diharapkan | Kondisi dan Pengecualian | Relasi | Verifikasi dan Status |
|---|---|---|---|---|---|---|
| **`BR-03`** | Prasyarat Status Dokumen Siap untuk AI | Dokumen dan AI | `/summary`, `/chat`, dan `/extract-tasks` menolak dokumen dengan `409 DOCUMENT_NOT_READY` bila `status_proses <> 'READY'`, serta `409 DOCUMENT_ARCHIVED` bila `diarsipkan = true` (kecuali membaca *cache* ringkasan tanpa `regenerate`). | **Kondisi:** Memicu fitur AI atas dokumen. | `FR-DOC-06`, `FR-SUM-01,03`, `FR-CHAT-01`, `FR-AI-01` / `UC-09,10,18` / `rag_service.py` | Unit (`test_p0_guards.py`, `test_rag_pipeline.py`) — `Existing` |
| **`BR-09`** | Integritas Relasi Tugas–Dokumen dan Versi PDF | Siklus Hidup Dokumen | Hapus dokumen atau mata kuliah melepaskan referensi (`ON DELETE CASCADE` di `tugas_dokumen`, `ON DELETE SET NULL` di `tugas.matkul_id`) tanpa menghapus kartu tugas. Pembaruan versi PDF (`bump_version=true`) menaikkan `dokumen.versi` + `1` dan pesan *chat* lama tetap menyimpan `versi_dokumen` versi sebelumnya. | **Kondisi:** Hapus PDF/mata kuliah atau perbarui versi PDF.<br>**Pengecualian:** Penghapusan akun menyeluruh (`BR-11`) menghapus semua data; catatan audit: di `pdf_service.py` saat ini `bump_version` mengosongkan `ringkasan` dan menaikkan `versi` sebelum unduh Storage selesai. | `FR-TASK-18`, `FR-DOC-10,13,15`, `FR-ACAD-02` / `UC-08,16,20` / `pdf_service.py`, `rag_service.py` | Unit (`test_p2_features.py`, `ruang-paham-store.test.ts`) — `Existing` |
| **`BR-11`** | Penghapusan Berantai, Pengarsipan, dan Hapus Akun | Siklus Hidup Dokumen dan Akun | Hapus dokumen wajib menghapus berkas Storage sebelum baris SQL (`delete_storage_file` / *trigger* `cegah_file_yatim`). Arsip dokumen membebaskan kuota 10 dokumen aktif (`dokumen_arsip_guard` menjaga maksimal 10 aktif saat pemulihan). Hapus akun mandiri memanggil `hapus-akun-mandiri` menghapus bucket `{user_id}/*` lalu `deleteUser`. | **Kondisi:** Hapus dokumen, pulihkan arsip, atau hapus akun.<br>**Pengecualian:** Jalur `/admin` menolak hapus sesama admin atau akun yang masih memiliki berkas PDF. | `FR-DOC-10,14`, `FR-ADM-03`, `FR-PRIV-02` / `UC-08,15,20,22` / `hapus-akun-mandiri`, `admin-pengguna`, `ruang-paham-store.ts` | Unit dan Inspeksi Edge Function (`Pending Live Verification`) |
| **`BR-13`** | Idempotensi, Konkurensi, dan Pemulihan Dokumen | Siklus Hidup Dokumen | Kunci atomik `claim_document_processing` menolak proses paralel (`409 DOCUMENT_ALREADY_PROCESSING`). Gagal validasi (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`, `413`) menghapus berkas Storage menuju status `FAILED` permanen (harus unggah ulang PDF valid). Gagal *upstream* (`TIMEOUT`, `UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`) mempertahankan berkas agar dapat *Coba lagi*. Cron 10 menit menandai `PROCESSING` macet sebagai `TIMEOUT`. | **Kondisi:** `/documents/process` atau *timeout* cron.<br>**Catatan audit:** HTTP validasi mengembalikan `400 INVALID_PDF` sementara basis data menyimpan kode galat spesifik (`ENCRYPTED`/`EMPTY`/`NO_TEXT`). | `FR-DOC-05,06,11,16,17` / `UC-07,20` / `pdf_service.py`, `202612040003` | Unit (`test_p0_guards.py`) — Cron `Pending Live Verification` |
| **`BR-16`** | Konsistensi Ruang Vektor dan Penyedia Embedding | Dokumen dan RAG | `dokumen` menyimpan `embed_provider` dan `embed_model`. Kueri RAG membandingkan keduanya dengan konfigurasi server aktif; ketidakcocokan menolak kueri dengan `409 EMBED_PROVIDER_MISMATCH`. | **Kondisi:** `RagChatService.answer_question`.<br>**Pengecualian:** Baca *cache* ringkasan dan riwayat *chat* lama tetap diizinkan. | `FR-DOC-08,17` / `UC-10,20` / `rag_service.py` | Unit (`test_p0_guards.py`) — `Existing` |
| **`BR-17`** | Kuota Berkas, Panjang Input, dan Pembatasan Laju | Dokumen dan AI API | Menegakkan `<= 5 MB`, `<= 20` halaman, `1..1000` karakter pertanyaan/tugas, kuota `10` aktif / `30` total dokumen, `20` req/mnt (`/chat`, `/tasks/parse`), dan `5` req/mnt (`/process`, `/extract-tasks`, `/recommend`, serta `/summary` non-*cache*). | **Kondisi:** Semua *endpoint* AI dan penyimpanan.<br>**Pengecualian:** Baca *cache* ringkasan tidak dihitung dalam kuota pembatas laju permintaan. | `FR-DOC-03,04,12,14`, `FR-CHAT-02`, `FR-SUM-05` / `UC-07,09,10` / `security.py`, `config.py`, *trigger* kuota | Unit (`test_p0_guards.py`, `ruang-paham.test.mjs`) — `Existing` |

### 2.4 Domain F, G, dan H — Asisten AI, Personalisasi, Keamanan, dan Akuntabilitas

| ID Aturan | Nama Aturan | Domain | Deskripsi dan Perilaku yang Diharapkan | Kondisi dan Pengecualian | Relasi | Verifikasi dan Status |
|---|---|---|---|---|---|---|
| **`BR-02`** | Kepemilikan Tunggal dan Isolasi RLS | Keamanan dan Privasi | Seluruh operasi baca/tulis 12 tabel pengguna dibatasi `auth.uid() = user_id AND sesi_aktif()`, dan `potongan_dokumen` melalui `EXISTS` ke `dokumen`. ID milik akun lain pada FastAPI menghasilkan `404 NOT_FOUND`. | **Pengecualian:** Baris `umpan_balik` dapat dibaca admin melalui RPC `umpan_balik_admin()`. | `FR-AUTH-05`, `FR-TASK-*`, `FR-DOC-*`, `FR-ACAD-*`, `FR-PRIV-*` / `UC-01..22` | Unit (`test_supabase_client.py`) — Basis Data Live P2 `Pending Live Verification` |
| **`BR-04`** | Grounding Ketat dan Penolakan Luar Materi AI | Asisten AI | Jawaban RAG hanya dari potongan terambil (`TOP_K=5`, `SIMILARITY_THRESHOLD=0,65`, mekanisme cadangan kata kunci, atau pengambilan sampel ikhtisar). Jika kosong atau LLM merespons kalimat keterbatasan, dikembalikan `insufficient_context` disertai `"Informasi tersebut tidak ditemukan dalam materi."`. | **Kondisi:** `RagChatService` dan `SummaryService`. | `FR-SUM-02`, `FR-CHAT-03,04,07,08,09` / `UC-09,10` / `rag_service.py` | Unit (`test_rag_pipeline.py`) — `Existing` |
| **`BR-10`** | Pemisahan Hak Akses Panel Admin | Akuntabilitas dan Keamanan | Tabel `admin_pahamin` tidak memberi izin `anon`/`authenticated`. Panel `/admin` hanya mengakses agregat (`ringkasan_admin`), `/llm/limits`, akun (`pengguna_admin`, `admin-pengguna`), dan `umpan_balik`. | **Pengecualian:** Konten laporan `umpan_balik` yang memang dikirim pengguna. | `FR-ADM-01..04` / `UC-15` / `202612250001_admin.sql`, `admin.ts` | Unit (`admin.test.ts`, `actions.test.ts`) — `Documented but Unverified` (Live) |
| **`BR-12`** | Pemicuan dan Pengendalian Pengingat Idempoten | Personalisasi dan Pengingat | Memicu maksimal `1` notifikasi per `(user_id, jenis, target_id, tanggal_pemicu)` apabila `taskReminder` (`0 <= sisa hari <= ambang 1..7` atau terlambat) atau `streakNotification` (`streak >= 1` belum *chat* hari WIB ini) aktif. | **Pengecualian:** Mematikan tombol pengingat menghentikan pemicuan baru seketika; tugas `DONE`/`ARCHIVED` dilewati. | `FR-SET-05,08`, `FR-TASK-16` / `UC-21` / `reminders.ts`, `notification-store.ts` | Unit (`notification-reminders-sync.test.ts`) — `Existing` |
| **`BR-14`** | Degradasi Terkendali saat AI Tidak Tersedia | Asisten AI dan Keandalan | Kegagalan/*timeout* AI memutus fitur AI dengan `503 UPSTREAM_UNAVAILABLE` yang ramah tanpa memblokir CRUD Matriks/Kalender/Profil/baca riwayat. *Parsing* tugas natural dan rekomendasi prioritas menyediakan mekanisme cadangan (*fallback*) `"local"` eksplisit; gagal regenerasi ringkasan menjaga *cache* lama utuh. | **Kondisi:** Ollama/Gemini mati atau gagal validasi JSON (`SummaryService` ulangi 1x). | `FR-TASK-13`, `FR-UI-01,02`, `FR-SUM-05` / `UC-09,10,19` / `gateway.ts`, `recommend_service.py` | Unit (`composer-task-mode.test.ts`, `test_p2_features.py`) — `Existing` |
| **`BR-15`** | Verifikasi Keluaran AI dan Keterlibatan Manusia (*Human-in-the-Loop*) | Asisten AI | Sitasi halaman disanitasi deterministik terhadap halaman potongan terambil (`_sanitize_answer_citations`); *prompt*/*quick-action* kuis dihapus; seluruh hasil *parsing* tugas (`parse`), ekstraksi PDF (`extract-tasks`), dan rekomendasi (`recommend`) berstatus `persisted: false` / `draft` hingga dikonfirmasi pengguna. | **Kondisi:** Semua keluaran AI terstruktur dan *chat* RAG. | `FR-CHAT-04,07,09`, `FR-TASK-13`, `FR-AI-01,02` / `UC-10,18,19` / `extraction_service.py`, `recommend_service.py` | Unit (`test_p1_extraction.py`, `p0-ux-guards.test.tsx`) — `Existing` |
| **`BR-19`** | Kebijakan Kata Sandi dan Pesan Auth Netral | Keamanan dan Akun | Sandi `8..72` karakter + huruf besar + kecil + angka berlaku identik pada registrasi (`registerSchema`), atur ulang sandi (`ResetPasswordForm`), dan pembuatan akun admin (`adminUserSchema` + `admin-pengguna`). Gagal login mengembalikan pesan netral. | **Pengecualian:** Akun OAuth PKCE tidak memakai kata sandi lokal. | `FR-AUTH-01,03,07`, `FR-ADM-03` / `UC-01,02,15` / `validators.ts`, `authApi.ts` | Unit (`validators.test.ts`, `ruang-paham.test.mjs`) — `Existing` |
| **`BR-20`** | Transparansi dan Persetujuan AI Lokal vs Cloud | Privasi AI | `/llm/limits` mengumumkan penyedia aktif (`ollama`/`gemini`). Jika `gemini`, UI meminta persetujuan sebelum unggahan tertentu. Persetujuan server sesuai scope masih menjadi kebutuhan pada [AUD-03](../audit/AUD-03-follow-up.md). | **Pengecualian:** Mode Lokal `ollama` tidak memicu dialog *cloud*. | `FR-SET-06`, `FR-PRIV-03` / `UC-14,22` / `ruang-paham-store.ts`, `CloudAiConsentDialog` | Unit UI (`chat-style-persist.test.ts`, `p0-ux-guards.test.tsx`) — penegakan server `OPEN / HIGH` |
| **`BR-22`** *(Diusulkan)* | Jejak Audit Tindakan Administratif | Akuntabilitas | Setiap penambahan/penghapusan akun melalui `admin-pengguna` dan perubahan status umpan balik (`ubah_status_admin`) wajib mencatat *timestamp*, admin pelaksana, target, dan jenis aksi ke tabel audit terpisah (`audit_admin`) yang bersifat *append-only*. | Saat ini `ubah_status_admin` hanya memperbarui `status` pada `umpan_balik` tanpa riwayat audit terpisah. | `FR-ADM-03,04` / `UC-15` / Proposal P4 (`audit_admin`) | `Missing` — `Proposed` |
| **`BR-23`** *(Diusulkan)* | Pengamanan Pencatatan Aktivitas Atomik di Server | Akuntabilitas | `riwayat_aktivitas` idealnya dicatat melalui *trigger* PostgreSQL atau RPC teratomik agar tidak hilang saat jaringan klien putus setelah mutasi utama, menggantikan pencatatan *best-effort* sisi klien di `logUserActivity()` saat ini. | Saat ini `logUserActivity()` menelan galat secara diam-diam dan bergantung pada browser. | `FR-PRIV-01` / `UC-22` / `web/lib/activity/log-activity.ts` | `Missing` — `Proposed` |
| **`BR-24`** *(Diusulkan)* | Peringkat Prasyarat Ketat pada Rekomendasi AI | Asisten AI | Jika respons LLM `/tasks/recommend` memberi `suggested_order = 1` pada tugas dengan `prerequisite_done = false` sementara tugas siap lain tersedia, *backend* wajib merapikan `suggested_order` dan mencatat log peringatan terstruktur saat *fallback* `except` aktif. | Saat ini `recommend_service.py` menyisipkan alasan prasyarat di teks tanpa menurunkan `suggested_order` pada jalur AI dan tanpa log di `except`. | `FR-AI-02`, `BR-08` / `UC-19` / `recommend_service.py` | `Proposed` (Temuan Audit) |

---

## 3. Analisis Khusus 15 Pertanyaan Domain Bisnis (Sesuai Fase 5 §9.3)

| No | Pertanyaan Domain | Bukti Implementasi Aktual di Repository | Status Aturan | Rekomendasi Tata Kelola |
|---|---|---|---|---|
| 1 | **Apakah deadline boleh lebih awal daripada tanggal pembuatan tugas?** | Tidak diblokir secara mutlak oleh `CHECK` SQL (`tenggat date` menerima tanggal apa saja), tetapi di UI/store (`validateTaskDeadline` + `PastDeadlineConfirmDialog`), pembuatan tugas baru dengan `tenggat < hari ini` **ditolak secara default** kecuali user memberi konfirmasi eksplisit `confirmPastDeadline=true` sebagai pencatatan retrospektif. | **Existing (`BR-05`)** | Pertahankan aturan UI/store ini; tambahkan catatan dokumentasi jelas bahwa hal ini tidak dilarang oleh DB constraint demi fleksibilitas catatan retrospektif. |
| 2 | **Apa yang terjadi jika deadline diubah setelah tugas selesai?** | Baik UI (`edit-task-popover.tsx`) maupun DB tidak melarang perubahan `tenggat` saat `status = 'DONE'`. Tugas tetap `DONE` (bukan `Terlambat` karena `BR-07` mengecualikan `DONE`), dan ketepatan waktu di `/produktivitas` dihitung ulang berdasarkan perbandingan `toJakartaDateKey(selesaiPada) <= tenggat baru` (`stats.ts`). | **Existing (Implicit)** | Dokumentasikan perilaku ini pada `BR-05`/`stats.ts` atau batasi perubahan tenggat `DONE` bila tidak diinginkan memengaruhi skor historis. |
| 3 | **Apakah tugas dengan dependency dapat diselesaikan sebelum dependency terpenuhi?** | Ya, tetapi **dengan intervensi sadar pengguna**: `MatrixView` memeriksa `hasUnmetPrerequisite()`, memblokir penyelesaian langsung satu klik, dan membuka `PrerequisiteOverrideDialog` agar pengguna mengonfirmasi secara eksplisit sebelum `setTaskStatus(DONE)` dieksekusi (`matrix-store.ts`). | **Existing (`BR-08`)** | Konsisten dengan kebutuhan fleksibilitas belajar mahasiswa; pertahankan override dialog. |
| 4 | **Bagaimana sistem menangani tugas yang sudah overdue?** | Secara deterministik di klien (`isTaskOverdue` dengan tanggal lokal WIB): tugas aktif dengan `tenggat < hari ini` menampilkan label ikon non-warna `"Terlambat"`, tombol reschedule, menyumbang notifikasi `"task_overdue"` (`reminders.ts`), dan bila berada di kuadran `DECIDE`, memunculkan tombol saran `"Naikkan ke Do"` (`BR-07`). Tidak ada perpindahan otomatis tanpa klik user. | **Existing (`BR-07`)** | Sudah sangat baik dan teruji di unit test (`p1-matrix-and-views.test.tsx`). |
| 5 | **Bagaimana aturan penghapusan tugas yang memiliki relasi dengan data lain?** | Trigger basis data FK dan kode `matrix-store.ts`: (a) `tugas_dokumen` memakai `ON DELETE CASCADE` (tautan hilang, **dokumen PDF aslinya tetap ada**); (b) tugas anak yang menunjuknya sebagai `prasyarat_tugas_id` memakai `ON DELETE SET NULL` di basis data dan `matrix-store.deleteTask()` juga melepaskan `prasyaratTugasId: null` di state lokal dan basis data terlebih dahulu. | **Existing (`BR-08`, `BR-09`)** | Teruji unit (`matrix-store.test.ts`); lengkapi guard penguncian optimistis (*optimistic lock*) saat hapus tugas (`BR-25`). |
| 6 | **Bagaimana sistem menangani reminder yang terjadwal ganda?** | `notifikasi_pengguna` memiliki `UNIQUE (user_id, jenis, target_id, tanggal_pemicu)`, `syncNotifications` menjalankan `upsert(..., { onConflict: "user_id,jenis,target_id,tanggal_pemicu", ignoreDuplicates: true })`, dan panggilan bersamaan didedup melalui variabel modul `activeNotificationSync`. | **Existing (`BR-12`)** | Sudah kokoh (`notification-reminders-sync.test.ts`). Perlu verifikasi DB live untuk migrasi `202612260002`. |
| 7 | **Bagaimana sistem menangani dua perubahan terhadap tugas yang sama secara bersamaan?** | `setTaskStatus` dan `updateTaskDetails` mengirim `.eq("diperbarui_pada", expectedUpdatedAt)`. Trigger `tugas_diperbarui` memajukan timestamp di DB; sesi kedua yang tertinggal mendapat 0 baris terupdate, mengambil baris server terbaru, melakukan rollback, dan menampilkan toast konflik (`BR-21`). *Catatan:* `deleteTask()` belum memakai lock timestamp ini (`BR-25`). | **Existing (`BR-21`, Parsial pada `delete`)** | Ajukan penambahan `.eq("diperbarui_pada", ...)` pada `deleteTask()` pasca-`P2`. |
| 8 | **Bagaimana sistem menangani PDF yang gagal diproses?** | Dipisahkan dua kelas (`DT-02`): kegagalan biner/isi (`FILE_TOO_LARGE`, `INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`) menghapus objek Storage via `delete_storage_file`, mencatat `kode_error` permanen, dan memunculkan `"Unggah ulang PDF valid"`; kegagalan layanan (`UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`, cron `TIMEOUT`) membersihkan *chunk* parsial namun **mempertahankan berkas Storage** dengan tombol `"Coba lagi"`. | **Existing (`BR-13`)** | Catatan audit: pastikan pesan/tombol UI selaras antara kode HTTP `400` dan `kode_error` basis data `ENCRYPTED`/`EMPTY`/`NO_TEXT` (sudah selaras karena UI membaca kolom `dokumen.kode_error`). |
| 9 | **Apakah dokumen yang sedang diproses boleh dihapus?** | Saat ini baik `ruang-paham-store.deleteDocument` maupun RLS `dokumen_pemilik` + `cegah_file_yatim` **tidak melarang penghapusan** saat `status_proses = 'PROCESSING'`. Jika dihapus saat FastAPI sedang menanam chunk, `_embed_and_save` / `_mark_failed_safe` berikutnya gagal pada `dokumen_id` yang sudah hilang (menimbulkan error log latar belakang namun tidak merusak DB). | **Existing (Permissive / Unspecified)** | Tetapkan kebijakan eksplisit pada proposal berikutnya: tolak hapus saat `PROCESSING` (tampilkan status tunggu) **atau** abaikan `404` secara elegan di pekerja latar belakang bila dokumen telah dihapus pemilik. |
| 10 | **Bagaimana sistem menangani *retry* pemrosesan dokumen?** | `DocumentProcessingService.prepare_processing` memeriksa status dan `kode_error`: menolak `PROCESSING`/`READY` (kecuali `reprocess=true` / `bump_version=true`) dengan `409`; menolak `FAILED` dengan `kode_error IN PERMANENT_PDF_ERROR_CODES` saat `bump_version=false` dengan `409 FILE_REUPLOAD_REQUIRED`; dan mengizinkan *retry* langsung jika `FAILED` sementara atau bila pengguna mengunggah ulang berkas baru dengan `bump_version=true` (atau `reuploadFailedDocument`). | **Existing (`BR-13`)** | Catatan teknis: `bump_version=true` saat ini memutasi `versi` dan mengosongkan `ringkasan` sebelum unduh PDF dari Storage berhasil (`pdf_service.py:155-177`). Sebaiknya urutan diperbaiki agar `versi` baru hanya dicommit bila unduh + validasi PDF sukses. |
| 11 | **Bagaimana sistem menjaga keterkaitan jawaban AI dengan sumber dokumen?** | Lima lapis: (1) kunci `embed_provider` dan `embed_model` (`BR-16`); (2) *retrieval* terbatas `WHERE dokumen_id = p_dokumen_id` (`cari_potongan`) + ambang `0,65`; (3) jika kosong -> kembalikan `insufficient_context` sebelum LLM; (4) `sources[]` dibangun langsung dari UUID+halaman potongan terambil; (5) `_sanitize_answer_citations` menghapus rujukan `"Halaman X"` yang tidak ada di `allowed_pages`. | **Existing (`BR-04`, `BR-15`)** | Tambahkan *JSON-escaping* konteks di `RagChatService` agar menyamai `_format_summary_context`. |
| 12 | **Bagaimana sistem menangani provider AI yang tidak tersedia?** | HTTP client (`OllamaClient`/`GeminiClient`) menangkap timeout/connection/HTTP error dan melempar `503 UPSTREAM_UNAVAILABLE`. Next.js `gateway.ts` menerapkan timeout `65s` dan meneruskan pesan aman non-teknis. Fitur CRUD non-AI tetap bekerja; `/api/tasks/parse` jatuh ke `parseTasksLocally` berlabel `"Mode lokal"`; `/tasks/recommend` jatuh ke `_local_fallback_recommendations` (`source="local"`). | **Existing (`BR-14`)** | Tambahkan logging terstruktur di blok `except` pada `recommend_service.py` agar kegagalan LLM tetap terlacak operator tanpa membocorkan PII. |
| 13 | **Bagaimana sistem memastikan data pengguna tidak dapat diakses pengguna lain?** | RLS wajib aktif di **14/14 tabel** (`12` tabel pemilik dengan `auth.uid() = user_id AND sesi_aktif()`, `admin_pahamin` *default-deny*, dan `pengaturan_sistem` read-only publik), Storage prefix folder `{auth.uid()}/*`, `get_owned_document()` `404` seragam (`DD-04`), `cari_potongan()` `SECURITY INVOKER`, dan `proxy.ts` + SSR pages memverifikasi `getClaims()`/`getUser()`. | **Existing (`14/14` RLS Active Live `2026-12-27`)** | Perbarui `verifikasi_crud_dan_rls.sql` (yang kini baru menguji 6 tabel) agar menguji transaksi 2-akun pada seluruh tabel pengguna. |
| 14 | **Bagaimana sistem membedakan administrator dan pengguna biasa?** | Pemisahan berlapis: (1) tabel terisolasi `admin_pahamin` (tanpa akses client); (2) RPC `akses_admin()` mencocokkan email/user di tabel admin; (3) Server Actions `getAdminSession()` / `verifyAdminToken()` mencocokkan `user.email === PAHAMIN_ADMIN_EMAIL` **dan** `akses_admin() === true`; (4) cookie khusus `pahamin-admin` (`httpOnly`, `sameSite=strict`, `path=/` untuk bypass `/maintenance`) + rate limit login `5/15m`. | **Existing (`BR-10` — Live Verified Dasar `2026-12-27`)** | Lanjutkan UAT UI mode `/maintenance` pada environment live dan pertimbangkan rate-limit lintas worker untuk produksi (`G-SEC-06`). |
| 15 | **Bagaimana sistem mencatat perubahan administratif?** | Pada `202612250001_admin.sql`, `ubah_status_admin` hanya memperbarui kolom `status` pada baris `umpan_balik` yang sesuai, dan **tidak ada tabel histori audit admin** untuk mencatat siapa yang mengubah status atau siapa yang membuat/menghapus pengguna melalui `admin-pengguna`. | **Missing (`BR-22`)** | Usulan `BR-22` (P4): tambahkan tabel append-only `audit_admin` agar seluruh operasi `/admin` terlacak penuh (*accountability*). |

---

## 4. Decision Tables (`DT-01` s.d. `DT-06`)

### DT-01 — Kuadran Eisenhower dan Eskalasi Keterlambatan (`BR-01`, `BR-07`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 | R6 | R7 |
|---|---|---|---|---|---|---|---|
| `mendesak == Ya` | Ya | Ya | Tidak | Tidak | Ya | Tidak | — |
| `penting == Ya` | Ya | Ya | Ya | Ya | Tidak | Tidak | — |
| `status IN (TODO, IN_PROGRESS)` | Ya | Ya | Ya | Ya | Ya | Ya | Tidak (`DONE`/`ARCHIVED`) |
| `tenggat != kosong AND tenggat < hari_ini (WIB)` | Tidak | Ya | Tidak | Ya | Ya | Ya | Ya |
| **Aksi:** Kuadran tujuan | `DO` | `DO` | `DECIDE` | `DECIDE` | `DELEGATE` | `DELETE` | Sesuai flag (`DO..DELETE`) |
| **Aksi:** Badge non-warna `Terlambat` + reschedule | — | **X** | — | **X** | **X** | **X** | — |
| **Aksi:** Tampilkan aksi `"Naikkan ke Do"` (butuh klik) | — | — | — | **X** | — | — | — |

### DT-02 — Klasifikasi Kegagalan Dokumen dan Kelayakan *Retry* (`BR-13`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Status saat ini `PROCESSING` / `READY` *(tanpa reprocess/bump_version)* | Ya | Tidak | Tidak | Tidak | Tidak |
| Kategori kejadian | Proses paralel / duplikat | Gagal Validasi (`INVALID_PDF`, `ENCRYPTED`, `EMPTY`, `NO_TEXT`, `FILE_TOO_LARGE`) | Gagal Sementara (`UPSTREAM_UNAVAILABLE`, `INTERNAL_ERROR`) | Macet > `10` mnt (`TIMEOUT` via cron) | Unggah PDF baru (`bump_version=true` / reupload) |
| **Aksi:** Status HTTP dan Pembersihan | Tolak `409` | Hapus berkas Storage dan potongan | Hapus potongan saja *(berkas tetap)* | Hapus potongan saja *(via cron / proses ulang)* | Reset status ke `PROCESSING` -> proses |
| **Aksi:** Tombol UI pada `DocumentStatusBanner` | Tetap | **"Unggah ulang PDF valid"** | **"Coba lagi"** | **"Coba lagi"** | Indikator proses |

### DT-03 — Jalur Temu Kembali (*Retrieval*) RAG dan Kompatibilitas Penyedia (`BR-04`, `BR-15`, `BR-16`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 | R6 |
|---|---|---|---|---|---|---|
| Dokumen berstatus `READY` dan tidak diarsipkan | Tidak | Ya | Ya | Ya | Ya | Ya |
| `embed_provider` dan `embed_model` cocok aktif | — | Tidak | Ya | Ya | Ya | Ya |
| Kueri memuat pola injeksi (`INJECTION_GUARD_TERMS`) | — | — | Ya | Tidak | Tidak | Tidak |
| Pola kueri dan skor vektor `cari_potongan()` | — | — | — | *Overview query* (`OVERVIEW_PHRASES`) | Top vector `>= 0,65` | Vector `< 0,65`, *fallback* kata kunci (Cocok / Kosong) |
| **Aksi:** Keluaran sistem | Tolak `409` | Tolak `409 EMBED_PROVIDER_MISMATCH` | Matikan ikhtisar; cek vektor ketat | Pengambilan sampel maks `5` *chunk* representatif dan LLM | Top-5 *chunk* `>= 0,65`, LLM, dan sanitasi sitasi | Ambil maks `5` *chunk* kata kunci; jika kosong kembalikan `insufficient_context` **tanpa memanggil LLM** |

### DT-04 — Pemicuan Pengingat Aktif (`BR-12`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Preferensi relevan aktif | Tidak | Ya (`taskReminder`) | Ya (`taskReminder`) | Ya | Ya (`streakNotification`) |
| Kondisi target | — | Tugas aktif, `0 <= (tenggat - hari_ini) <= ambang (1..7)` | Tugas aktif, `tenggat < hari_ini` | Tugas `DONE`/`ARCHIVED` | `streak >= 1` dan belum chat hari WIB ini |
| Sudah ada notifikasi untuk kunci unik hari ini | — | Tidak / Ya | Tidak | — | Tidak |
| **Aksi:** Hasil `syncNotifications` | `0` notifikasi | `1` notifikasi `"Mendekati Tenggat"` jika belum ada (`0` jika sudah) | `1` notifikasi `"Tugas Terlambat"` | `0` notifikasi baru | `1` notifikasi `"Jaga Streak Hari Ini"` |

### DT-05 — Hapus Akun Mandiri vs Administrator (`BR-10`, `BR-11`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Aktor pemanggil | Mahasiswa (`hapus-akun-mandiri`) | Mahasiswa | Administrator (`admin-pengguna`) | Administrator | Administrator |
| Konfirmasi valid (`"HAPUS AKUN"` / sesi admin) | Ya | Tidak | Ya | Ya | Ya |
| Target adalah akun terdaftar di `admin_pahamin` | — | — | Ya | Tidak | Tidak |
| Target masih memiliki berkas di `dokumen` / bucket | Ya / Tidak | — | — | Ya | Tidak |
| **Aksi:** Hasil Edge Function / UI | Hapus berkas Storage lalu `deleteUser` | Tolak aman | Tolak (`200 {message}`) / lindungi admin | Tolak (`"Hapus berkas pengguna terlebih dahulu"`) | `deleteUser` (`ON DELETE CASCADE`) |

### DT-06 — Validitas Tanggal Akademik dan Deteksi Kepadatan Jadwal (`BR-05`, `BR-18`)
| Kondisi / Aksi | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Operasi | Set/ubah tanggal | Buat tugas baru | Edit tugas lama | Buat/ubah semester/agenda | Evaluasi hari `T` dan minggu `7d` |
| Kondisi | Format tanggal tak valid | `tenggat < hari_ini` (Konfirmasi: Tidak / Ya) | `tenggat < hari_ini` | `selesai <= mulai` (semester) / `< mulai` (agenda) | `uts`/`uas` pada `[T, T+2]` dan `>= 3` tugas aktif di `T`; atau `totalMenit >= 1200` |
| **Aksi:** Hasil | Tolak (Zod / UI) | Tolak tanpa dialog / Simpan dengan `confirmPastDeadline` | Izinkan dan tandai `Terlambat` | Tolak validasi | Tampilkan penanda kepadatan/*overload* pada `/kalender` dan `/produktivitas` |

---

## 5. State Transition Tables (`STT-01` s.d. `STT-04`)

### STT-01 — Task Lifecycle (`public.tugas.status_tugas` + Trigger `selaraskan_status_tugas`)
| State Awal | Trigger | Guard / Kondisi | State Tujuan | Efek Samping |
|---|---|---|---|---|
| `[Baru]` | `addTask` / Konfirmasi draf | Judul `1..150`, tanggal valid (`BR-05`) | `TODO` | Set kuadran (`BR-01`), `selesai=false`, `selesai_pada=null`, `posisi=akhir` |
| `TODO` ↔ `IN_PROGRESS` | `setTaskStatus` | Pemilik sah; `diperbarui_pada` cocok (`BR-21`) | `IN_PROGRESS` / `TODO` | Update `diperbarui_pada` |
| `TODO` / `IN_PROGRESS` | `setTaskStatus(DONE)` | Bebas prasyarat aktif atau konfirmasi override (`BR-08`); kunci cocok | `DONE` | Trigger isi `selesai=true` dan `selesai_pada`; lepas `Terlambat`; bila ada `aturanUlang`, bersihkan aturan di baris lama dan buat `1` tugas `TODO` baru periode berikut |
| `DONE` | Buka kembali (`TODO` / `IN_PROGRESS`) | Pemilik sah; kunci cocok | `TODO` / `IN_PROGRESS` | Trigger ubah `selesai=false` dan `selesai_pada=null` |
| `DONE` / Aktif | `setTaskStatus(ARCHIVED)` | Konfirmasi `ArchiveTaskDialog` jika masih aktif | `ARCHIVED` | Keluar dari papan aktif, `selesai=false`, `selesai_pada=null` |
| `ARCHIVED` | Pulihkan ke `TODO` | Pemilik sah | `TODO` | Muncul lagi di papan aktif |
| *Semua* | `deleteTask` | Konfirmasi `DeleteTaskDialog` *(Usulan penguncian `BR-25`)* | `[Terhapus]` | Lepas `prasyarat_tugas_id` anak (`SET NULL`) dan relasi `tugas_dokumen` (`CASCADE`) |

### STT-02 — Document Processing Lifecycle (`public.dokumen.status_proses`)
| State Awal | Trigger | Guard / Kondisi | State Tujuan | Efek Samping |
|---|---|---|---|---|
| `[Baru]` | Upload Storage + Insert DB | Kuota aktif `< 10` (`periksa_kuota_dokumen`); PDF `<= 5 MB` | `PENDING` | Metadata tercatat; upload objek Storage |
| `PENDING` / `FAILED` (Sementara) / `READY` (Reprocess) | `POST /documents/process` | `claim_document_processing` sukses (`WHERE status_proses IN ...`) | `PROCESSING` | Set `diproses_pada=now()`, `kode_error=null`; *(jika `bump_version=true`: `versi+1`, hapus `ringkasan`)* |
| `PROCESSING` | PyMuPDF validation gagal | Bukan `%PDF-`, rusak, terenkripsi, `0` hal, `< 100` char, atau `> 5 MB` | `FAILED` (Permanen) | Hapus berkas di Storage; tulis `kode_error` (`ENCRYPTED`/`EMPTY`/`NO_TEXT`/`FILE_TOO_LARGE`/`INVALID_PDF`) |
| `PROCESSING` | Embedding dan `replace_document_chunks` sukses | Semua vektor 768d tersimpan | `READY` | Catat `embed_provider`, `embed_model`, `jumlah_halaman` |
| `PROCESSING` | AI / DB error atau Cron `> 10` mnt | Exception upstream / timeout | `FAILED` (Sementara) | Bersihkan semua *chunk* parsial; berkas Storage dipertahankan untuk *retry* |
| `READY` | Arsip / Pulihkan (`diarsipkan`) | Pulihkan hanya jika kuota aktif `< 10` (`dokumen_arsip_guard`) | `READY (diarsipkan=true/false)` | Mengeluarkan dari / mengembalikan ke kuota 10 dokumen aktif |
| *Semua* | `deleteDocument` | Hapus Storage sukses terlebih dahulu | `[Terhapus]` | Trigger `cegah_file_yatim` / hapus Storage -> hapus `dokumen` dan cascade `potongan_dokumen`, `pesan_chat`, `tugas_dokumen` |

### STT-03 — Siklus Hidup Pemrosesan AI (*AI Processing Lifecycle*)
| Subproses | State Awal | Kondisi dan Alur | State Tujuan | Catatan Konsistensi Kode |
|---|---|---|---|---|
| **Ringkasan** | `IDLE` | Jika `regenerate=false` dan cache valid -> kembalikan cache tanpa pembatas laju (*rate limit*). Jika tidak, cek `!diarsipkan`, cek batas laju `5/mnt`, jalankan JSON (`retry 1x` jika skema gagal). | `CACHED` / `GENERATED` / `FAILED_SAFE` | Ringkasan lama tidak tertimpa jika regenerasi gagal. |
| **Chat RAG** | `IDLE` | Cek `READY`, `!diarsipkan`, dan `embed_provider` cocok (`BR-16`), batas laju `20/mnt`, lalu retrieval (`overview` / vektor `>= 0,65` / kata kunci). | `ANSWERED_WITH_SOURCES` / `INSUFFICIENT_CONTEXT` | Selalu simpan pasangan pesan `user`+`assistant` beserta `versi_dokumen`. |
| **Extract dan Recommend** | `IDLE` | Cek `READY` dan `!diarsipkan`, batas laju `5/mnt`; hasil selalu DTO `status="draft", persisted=false`. | `DRAFT_READY` → `CONFIRMED` / `DISCARDED` | Pada `/tasks/recommend`, bila LLM gagal/JSON tidak valid, kembalikan `source="local"`. |

### STT-04 — User Account Lifecycle
| State Awal | Trigger | Kondisi / Penjaga | State Tujuan | Efek Samping |
|---|---|---|---|---|
| `[Belum Terdaftar]` | `registerWithEmail` / OAuth | Email unik; sandi lolos `BR-19` | `Aktif` | Trigger `buat_profil()` membuat baris `profil_pengguna` |
| `Aktif` | Lupa / Reset sandi | Token/code valid; sandi baru lolos `BR-19` | `Aktif` | Sesi diperbarui / recovery selesai |
| `Aktif` | Admin terdaftar di `admin_pahamin` | Lolos `PAHAMIN_ADMIN_EMAIL` + `akses_admin()` | `Aktif + Admin Operasional` | Cookie `pahamin-admin` terpisah di `/admin` |
| `Aktif` | Hapus akun mandiri / Admin | Mahasiswa: `"HAPUS AKUN"`; Admin: bukan sesama admin dan tanpa berkas PDF | `[Terhapus Permanen]` | `hapus-akun-mandiri` bersihkan Storage lalu `auth.admin.deleteUser()` cascade 12 tabel domain |

---

## 6. Proposal Peningkatan Kemampuan Bisnis (`Priority 4 — Non-Coding`)

Sesuai ketentuan Fase 10 Priority 4, analisis peluang berikut **tidak mengubah implementasi saat ini**, melainkan memberi landasan keputusan untuk rilis pasca-P2:

| Usulan | Justifikasi Bisnis dan Manfaat Pemangku Kepentingan | Dampak Skema / API / Keamanan / UI | Kompleksitas dan Prioritas |
|---|---|---|---|
| **P4-01: Tabel Audit Admin (`audit_admin`)** (`BR-22`) | Memberi akuntabilitas penuh atas aksi sensitif (pembuatan/hapus akun oleh admin dan perubahan status bug) tanpa membocorkan data pribadi belajar. | +1 tabel `audit_admin` (append-only, hanya terbaca via RPC `akses_admin()`); ubah `ubah_status_admin` dan `admin-pengguna` menulis log. | Rendah–Sedang / **Tinggi (Kepatuhan)** |
| **P4-02: Trigger Basis Data untuk `riwayat_aktivitas`** (`BR-23`) | Menghilangkan ketergantungan pada klien peramban (`logUserActivity`) sehingga jejak aktivitas tidak hilang jika koneksi klien putus atau dimanipulasi. | Trigger `AFTER INSERT/UPDATE/DELETE` pada `tugas`, `dokumen`, `periode_semester`, `mata_kuliah`, `agenda_akademik`; hapus mutasi langsung klien. | Sedang / **Sedang** |
| **P4-03: Preferensi Zona Waktu Pengguna Eksplisit** (`ASM-05`) | Membuka dukungan mahasiswa Indonesia lintas zona (WIB, WITA, WIT, atau pelajar luar negeri) agar kalkulasi terlambat, streak, dan pengingat akurat. | Tambah field `timezone` tervalidasi IANA di `profil_pengguna.preferensi` dan parameter RPC streak/overdue. | Sedang / **Rendah–Sedang** |

### Butir P4 yang telah diimplementasikan

Butir berikut direklasifikasi dari proposal masa depan sesuai [SKPL](SKPL.md).

| Butir | Tujuan | Implementasi | Status |
|---|---|---|---|
| **P4-04: Konsolidasi Konfirmasi Draf Tugas** (`FR-TASK-13`, [ADR-13](../decisions/architecture-decision-records/ADR-13-proposed-tasks-confirm-resolution.md)) | Menstandarkan konfirmasi melalui Next.js → Supabase dengan RLS. | Opsi A `Accepted`. Rute proxy lama dihapus. `confirmDraft()` memvalidasi draf dengan Zod lalu memanggil `addTask()` secara sekuensial, memverifikasi konflik `23505` berdasarkan `clientId` dan atribut, menangani kegagalan parsial, pembatalan, serta `syncTaskLinks()`. | `Unit Tested` (`20/20` pada `composer-task-mode.test.ts`, `F05`); persistensi Supabase live `NOT RUN` (`F01`). |
| **P4-05: Penyatuan Login Mahasiswa dan Admin di `/login` *(Telah Diimplementasikan pasca-`37d39cf`)*** (`BR-10`, [`ADR-08`](../decisions/architecture-decision-records/ADR-08-admin-panel-isolation.md)) | Memudahkan administrator masuk melalui satu pintu halaman `/login` tanpa pintasan `5x` klik logo yang dapat memicu kebingungan pengguna biasa, sambil tetap memisahkan hak akses melalui `akses_admin()` di server dan mengarahkan langsung ke `/admin`. | **Diimplementasikan (`main` `c8a3011`, Lokal `Live` Teruji + `Unit Tested`):** Form `/login` (`establishAdminSessionFromLogin`) dan `/auth/callback` memeriksa `PAHAMIN_ADMIN_EMAIL` (`isConfiguredAdminEmail`) + RPC `akses_admin()` (`verifyAdminToken`), menerbitkan cookie `pahamin-admin` (`ADMIN_COOKIE_OPTIONS`: `httpOnly`, `sameSite=strict`, `path=/`), dan redirect ke `/admin`; `proxy.ts` (dengan *passthrough* `Next-Action`) dan `page.tsx` mengarahkan sesi admin aktif ke `/admin`; pemicu `AdminLogo` `5x` dihapus dari `Navbar`/`SidebarBrand`; dan `logoutAdmin()` memutus cookie admin dan sesi SSR. | Sudah Diterapkan (**`Unit Tested`** `actions.test.ts`, `admin.test.ts`, `proxy.test.ts`; UAT *Hosting* Menunggu Verifikasi `PAHAMIN_ADMIN_EMAIL`) |


**Riwayat revisi terarah**

| Versi | Tanggal | Perubahan | Dasar |
|---|---|---|---|
| `2.4.2` | `2026-12-31` | Reklasifikasi P4-04 sesuai ADR-13 Opsi A. | [DOC-R05](../audit/DOC-R05-REMEDIATION-2026-12-31.md) |
