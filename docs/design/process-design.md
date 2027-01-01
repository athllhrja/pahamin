# Perancangan Alur Proses dan Pipeline AI (*Process Design*)

**ID Dokumen:** `DES-PRC-001`  
**Versi Dokumen:** `2.4.2` *(Sinkronisasi metadata dengan Dokumen Induk `DPPL.md v2.4.2`; isi teknis rinci merujuk baseline modular `v2.1.0`)*  
**Dokumen Induk Otoritatif (*Single Source of Truth*):** [DPPL.md](DPPL.md) (`v2.4.2`)  
**Peran Dokumen:** Rincian pendamping modular (*Companion Detail*); apabila terdapat perbedaan detail alur proses atau koreksi audit (`v2.2.0`–`v2.4.2`, termasuk perilaku `confirmDraft()` dan alur `web/proxy.ts`), **[DPPL.md](DPPL.md)** berlaku sebagai acuan otoritatif.  
**Diagram Terkait:** [Diagram Urutan (*Sequence*)](../diagrams/sequence/core-flows.md) | [Diagram Aktivitas](../diagrams/activity/document-and-task-lifecycles.md)  
**Terakhir Diperbarui:** `2027-01-01`
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Navigasi Silang:** [DPPL.md](DPPL.md) | [architecture.md](architecture.md) | [component-design.md](component-design.md) | [database-design.md](database-design.md) | [api-contract.md](api-contract.md) | [security-design.md](security-design.md) | [ui-design.md](ui-design.md) | [error-handling.md](error-handling.md) | [deployment-design.md](deployment-design.md) | [SKPL.md](../requirements/SKPL.md) | [RTM](../testing/traceability-matrix.md) | [DUPL.md](../testing/DUPL.md)

---

## 1. Alur Autentikasi dan Sesi (`FR-AUTH-01..07`)

1. **Email/Kata Sandi:** Klien memvalidasi formulir (`loginSchema`/`registerSchema`) via React Hook Form + Zod (`validators.ts`), lalu memanggil `supabase.auth.signInWithPassword` / `signUp`. Saat akun dibuat, *trigger* `buat_profil()` menyisipkan baris `profil_pengguna`. Saat masuk berhasil, `touchUserProfile()` menjalankan **`UPDATE` pada kolom `diperbarui_pada`** *(bukan `UPSERT`)* dan `resolvePostAuthDestination(next)` mengarahkan rute bawaan ke **`/ruang-paham?new=1`** (`POST_LOGIN_NEW_SESSION_PATH`).
2. **OAuth PKCE (`Google`/`GitHub`/`Discord`):** Browser memulai PKCE dengan URL kembali `/auth/callback?next=...`. Penangan rute `/auth/callback` menukar `?code=` via `exchangeCodeForSession(code)`, menyinkronkan `profil_pengguna.diperbarui_pada` via `UPDATE`, lalu mengarahkan ke `resolvePostAuthDestination(next)`.
3. **Proteksi Rute dan Landing Notebook Baru:** `web/proxy.ts` memeriksa `supabase.auth.getClaims()` pada prefiks terlindungi dan mengarahkan pengguna terautentikasi dari `/login`/`/register` atau `/` ke `/ruang-paham?new=1`. Halaman Server `RuangPahamPage` melewati pramuat *chat* saat `?new=1` aktif dan mengirim `initialSessionNew=true` ke `RuangPahamView`, yang memanggil `startNewSession()` sebelum `hydrate()` serta membersihkan *query* via `window.history.replaceState(..., "/ruang-paham")` agar tampilan membuka Notebook baru tanpa menghapus daftar PDF di bilah sisi (`resumeSession()` tetap tersedia melalui klik `"Ruang Paham"` atau klik dokumen bilah sisi). Halaman App Router memanggil `getAuthenticatedServerUser()` / `getUser()` untuk memvalidasi token sesi nyata terhadap server Auth.

---

## 2. Alur Matriks Tugas, Tenggat, dan Konkurensi (`FR-TASK-01..20`, `BR-01,05..08,21`)

1. **Pembuatan dan Parsing Bahasa Natural (`FR-TASK-01,12,13,17`):**
   - Formulir manual atau *popover* memvalidasi judul (`1..150` char), tenggat (tolak tanggal lampau bila `confirmPastDeadline` salah), estimasi durasi (`5..1440`), dan prasyarat anti-siklus (`wouldCreateDependencyCycle`).
   - Input bahasa natural memanggil `POST /api/tasks/parse` (atau jatuh ke `parseTasksLocally` berlabel `"Mode lokal"` saat 404/501/503/`TypeError`), menghasilkan draf di `useTaskDraftStore`. Sesuai `ADR-13` (`Accepted`, Opsi A), konfirmasi draf divalidasi lokal via Zod lalu disimpan langsung `Next.js → Supabase` melalui `useMatrixStore.addTask()` (rute *proxy* mati `/api/tasks/confirm` telah dihapus).
2. **Mutasi Optimistik, Penguncian Optimistis, dan Pengulangan (`FR-TASK-06,09,15,19,20`):**
   - `setTaskStatus` dan `updateTaskDetails` langsung memperbarui UI, lalu menjalankan `PATCH` bersyarat `.eq("diperbarui_pada", expectedUpdatedAt)`. *Trigger* SQL `selaraskan_status_tugas` menyinkronkan `selesai` dan `selesai_pada`, sedangkan *trigger* `cegah_siklus_tugas` memvalidasi graf prasyarat secara rekursif (`kedalaman < 50`).
   - Jika 0 baris terpembaruan padahal rekaman masih ada di basis data, `runTaskMutationWithLock` melakukan *rollback*, memuat ulang *state* server, dan menampilkan *toast* konflik `BR-21`.
   - Jika status menjadi `DONE` dan `aturanUlang` terisi, `matrix-store.ts` membersihkan `aturan_ulang` pada tugas lama dan menambahkan 1 instans tugas `TODO` baru dengan tenggat yang dimajukan (`mingguan` +7 hari, `bulanan` +1 bulan).
   - **Sinkronisasi Realtime (`useMatrixRealtime`):** Mendengarkan *event* `postgres_changes` tabel `tugas` tersaring `user_id=eq.${userId}` agar perubahan antartab tersinkron.

---

## 3. Alur Unggah, Pemrosesan, dan Versioning PDF (`FR-DOC-01..17`)

1. **Klien dan Pemeriksaan Awal:** `useRuangPahamStore.sendMessage` memvalidasi ukuran `<= 5 MB` dan ekstensi `.pdf`, memeriksa state persetujuan *cloud* (`CloudAiConsentDialog`) pada UI jika `aiMode.provider === "gemini"` *(penegakan server di FastAPI belum tersedia; lihat [AUD-03](../audit/AUD-03-follow-up.md))*, lalu:
   - Menyisipkan (`INSERT`) baris `public.dokumen` (`status_proses = 'PENDING'`, melewati *trigger* `periksa_kuota_dokumen` maks `10` aktif dan `30` total).
   - Mengunggah objek ke *bucket* `dokumen-pdf/{user_id}/{dokumen_id}.pdf`. Jika gagal, baris metadata `dokumen` ikut dihapus.
   - *(Untuk pembaruan versi PDF P2 via `updateDocumentVersion`)*: mengunggah menimpa objek via *policy* `pdf_update`, lalu memanggil `POST /api/ai/process` dengan `bump_version: true`.
2. **Ekstraksi dan Pemecahan Teks FastAPI (`api/services/pdf_service.py`):**
   - `prepare_processing()` mengunci status via `claim_document_processing` (`UPDATE ... WHERE status_proses IN (...)`). *(Catatan audit: saat `bump_version=true`, `versi+1` dan penghapusan cache `ringkasan` terjadi saat tahap klaim sebelum berkas diunduh)*.
   - Mengunduh berkas via Storage REST API memakai JWT pemilik (`download_pdf_bytes`), memvalidasi biner `%PDF-`, membuka via PyMuPDF, mengecek `is_encrypted`, `page_count > 0`, mengekstrak `<= 20` halaman pertama, serta mewajibkan `>= 100` karakter (`NO_TEXT` bila hasil pindai kosong). Kegagalan di tahap ini langsung menghapus objek Storage via `delete_storage_file` dan menandai `FAILED` permanen.
   - Memecah per halaman berdasarkan **perkiraan kata `int(len(text.split()) * 1.3)`** *(koreksi dokumentasi lama yang menyebut `tiktoken`)* dengan target `500` token dan tumpang tindih (*overlap*) `50`.
3. **Embedding dan Penyelesaian (`_embed_and_save`):**
   - Memanggil `AiClient.embed(..., is_query=False)` di balik `asyncio.Semaphore(1)` (prefiks `search_document: ` pada Ollama, atau `batchEmbedContents` `RETRIEVAL_DOCUMENT` berdimensi `768` ter-L2-*normalize* pada Gemini).
   - Mengganti seluruh baris `potongan_dokumen` (`replace_document_chunks`), menyimpan `status_proses = 'READY'` beserta `embed_provider` dan `embed_model` aktif. Browser memantau perubahan melalui pengecekan berkala (*polling*) tiap `2` detik (maks `60` kali), sementara pekerjaan `pg_cron` membersihkan `PROCESSING > 10` menit menjadi `TIMEOUT`.

---

## 4. Alur Ringkasan, Pipeline RAG, dan Asistensi AI (`FR-SUM-*`, `FR-CHAT-*`, `FR-AI-*`)

1. **Ringkasan (`SummaryService`):** Cek kepemilikan dan status `READY`. Jika `regenerate=false` dan *cache* `dokumen.ringkasan` valid, kembalikan langsung (`cached=true`) tanpa pembatas laju permintaan. Jika perlu generasi baru: pastikan `!diarsipkan`, terapkan pembatas laju `"summary"` (`5/mnt`), susun konteks langsung bila `<= 3000` estimasi token atau *map-reduce* 4 *chunk* per kelompok bila melebihi, bungkus ke `<konteks>` *JSON-escaped* (`\u003c`/`\u003e`), hasilkan JSON `SummaryPayload` (ulangi maks `1x`), sanitasi skrip, dan simpan ke `dokumen`.
2. **Tanya Jawab RAG (`RagChatService`):** Cek `READY`, `!diarsipkan`, pembatas laju `20/mnt`, dan cocokkan `(embed_provider, embed_model)` dokumen terhadap server aktif (`409 EMBED_PROVIDER_MISMATCH`).
   - *Pemilihan Konteks (`_select_relevant_chunks`):*
     1. Jika kueri masuk `OVERVIEW_PHRASES` dan bebas `INJECTION_GUARD_TERMS` → ambil `sample_representative_chunks` (maks `5` *chunk*).
     2. Selain itu → *embed* kueri (`is_query=True`) → panggil RPC `cari_potongan(p_dokumen_id, p_embedding, 5)` → saring `similarity >= SIMILARITY_THRESHOLD` (`0.65`).
     3. Jika tidak ada yang lolos ambang → jalankan cadangan kata kunci `select_keyword_fallback_chunks` (`rag_retrieval.py`).
     4. Jika tetap kosong → simpan pesan dan langsung kembalikan `insufficient_context` **tanpa memanggil LLM**.
   - *Generasi dan Sanitasi:* Kirim `<konteks>` dan `style` (`santai`, `analogi`, `step-by-step`) ke LLM (`temperature = 0.2`, `num_ctx = 4096`), sanitasi tag HTML/skrip, verifikasi sitasi halaman (`_sanitize_answer_citations` menghapus `"Halaman N"` yang tidak termasuk dalam `allowed_pages`), simpan `user` dan `assistant` beserta `versi_dokumen` (memicu *trigger* *streak* `perbarui_streak_belajar`).
3. **Ekstraksi dan Rekomendasi AI (`TaskExtractionService`, `recommend_tasks_with_ai`):**
   - `/extract-tasks`: ambil maks **`16` *chunk* awal** PDF `READY`, format `<konteks>` *JSON-escaped* beserta `today` dan `timezone`, validasi JSON (ulangi 1x), buang judul terindikasi pola injeksi (`INJECTION_TITLE_PATTERNS`), batasi `source_page`, batasi maks `20` item, dan kembalikan `persisted=false`.
   - `/tasks/recommend`: kirim `<data>` ter-*escape* berisi daftar tugas (`1..50`) dan jadwal ujian (`<= 30`), validasi keluaran atau mekanisme cadangan `_local_fallback_recommendations`, dan kembalikan `persisted=false`.
4. **Pergantian Penyedia AI (`AiClient`):** Pengaturan `AI_PROVIDER=ollama` vs `AI_PROVIDER=gemini` menentukan instans klien di `create_ai_client()`. Karena kedua model menghasilkan `vector(768)` tetapi berbeda ruang makna semantik, dokumen lama tetap aman berkat penjagaan `embed_provider`/`embed_model` (`BR-16`).

---

## 5. Alur Panel Admin dan Umpan Balik (`FR-ADM-01..04`, `FR-SET-07`)

1. **Umpan Balik Mahasiswa (`/bantuan`):** Validasi Zod `feedbackSchema` (`bug`/`feedback`, `5..2000` char) → `INSERT` langsung ke `public.umpan_balik` (`status` bawaan `'baru'`) dengan RLS pemilik.
2. **Operasi Panel Admin (`/admin`) dan Mode Pemeliharaan (`/maintenance`):**
   - Admin masuk melalui formulir `/login` (`LoginForm` -> `establishAdminSessionFromLogin`), OAuth `/auth/callback`, maupun formulir langsung `/admin` (`AdminLoginForm`, tanpa pemicu `5×` klik logo di antarmuka reguler) → dilindungi `isAdminLoginRateLimited` (`5` gagal / `15` mnt per IP) → memverifikasi `PAHAMIN_ADMIN_EMAIL` (`isConfiguredAdminEmail`) dan RPC `akses_admin()` (`verifyAdminToken` / `signInWithPassword` atau `timingSafeSecretEqual` di demo lokal) → menerbitkan *cookie* `httpOnly` `sameSite=strict` `path=/` (`ADMIN_COOKIE_OPTIONS`), mengarahkan ke `/admin`, serta membersihkan *cookie* admin dan sesi SSR saat `logoutAdmin`.
   - `AdminContent` memverifikasi sesi via `getAdminSession()`, memanggil paralel `ringkasan_admin()` dan `monitoring_admin()` (`SummaryPanel`, `LlmLimits` Bearer token, dan `AdminMonitoringSection` cek `/health`), serta `pengguna_admin()`, `umpan_balik_admin()`, atau `status_maintenance()`.
   - Mutasi: `updateFeedbackStatus` memanggil RPC `ubah_status_admin`; `updateMaintenanceSettings` memanggil `ubah_maintenance_admin` dan `clearMaintenanceCache()`; `createUser`/`deleteUser` memanggil Edge Function `admin-pengguna`. Saat `maintenance.aktif = true`, `web/proxy.ts` (memakai *cache* TTL `10s`) mengarahkan rute non-`/admin`, non-`/maintenance`, dan non-`/api` ke `/maintenance` kecuali pengakses membawa token admin sah.
