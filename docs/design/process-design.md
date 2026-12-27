# Perancangan Alur Proses & Pipeline AI (`Process Design`)

**ID Dokumen:** DES-PRC-001  
**Versi Dokumen:** 2.1.0  
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Diagram Terkait:** [Sequence Diagrams](../diagrams/sequence/) & [Activity Diagrams](../diagrams/activity/)  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Draft (Selaras terhadap Implementasi Aktual `web/`, `api/`, & `backend/`)

---

## 1. Alur Autentikasi & Sesi (`FR-AUTH-01..07`)

1. **Email/Password:** Klien memvalidasi form (`loginSchema`/`registerSchema`) via React Hook Form + Zod (`validators.ts`), lalu memanggil `supabase.auth.signInWithPassword` / `signUp`. Saat akun dibuat, trigger `buat_profil()` menyisipkan baris `profil_pengguna`. Saat login berhasil, `touchUserProfile()` menjalankan **`UPDATE` pada kolom `diperbarui_pada`** *(bukan `UPSERT`)* dan `resolvePostAuthDestination(next)` mengarahkan rute default ke **`/ruang-paham?new=1`** (`POST_LOGIN_NEW_SESSION_PATH`).
2. **OAuth PKCE (`Google`/`GitHub`/`Discord`):** Browser memulai PKCE dengan URL kembali `/auth/callback?next=...`. Route handler `/auth/callback` menukar `?code=` via `exchangeCodeForSession(code)`, menyinkronkan `profil_pengguna.diperbarui_pada` via `UPDATE`, lalu mengarahkan ke `resolvePostAuthDestination(next)`.
3. **Proteksi Rute & Landing Notebook Baru:** `web/proxy.ts` memeriksa `supabase.auth.getClaims()` pada prefix terlindungi dan mengarahkan pengguna terautentikasi dari `/login`/`/register` atau `/` ke `/ruang-paham?new=1`. Halaman Server `RuangPahamPage` melewati preloading chat saat `?new=1` aktif dan mengirim `initialSessionNew=true` ke `RuangPahamView`, yang memanggil `startNewSession()` sebelum `hydrate()` serta membersihkan query via `window.history.replaceState(..., "/ruang-paham")` agar tampilan membuka Notebook baru tanpa menghapus daftar PDF di sidebar (`resumeSession()` tetap tersedia melalui klik `"Ruang Paham"` atau klik dokumen sidebar). Halaman App Router memanggil `getAuthenticatedServerUser()` / `getUser()` untuk memvalidasi token sesi nyata terhadap Auth server.

---

## 2. Alur Matriks Tugas, Tenggat & Konkurensi (`FR-TASK-01..20`, `BR-01,05..08,21`)

1. **Pembuatan & Natural Parsing (`FR-TASK-01,12,13,17`):**
   - Form manual / popover memvalidasi judul (`1..150` char), tenggat (tolak tanggal lampau bila `confirmPastDeadline` false), estimasi durasi (`5..1440`), & prasyarat anti-siklus (`wouldCreateDependencyCycle`).
   - Input bahasa natural memanggil `POST /api/tasks/parse` (atau jatuh ke `parseTasksLocally` berlabel `"Mode lokal"` saat 404/503), menghasilkan draf di `useTaskDraftStore`. Konfirmasi saat ini berjalan melalui `useMatrixStore.addTask()` karena endpoint `/tasks/confirm` belum tersedia di FastAPI.
2. **Mutasi Optimistik, *Optimistic Locking*, & Pengulangan (`FR-TASK-06,09,15,19,20`):**
   - `setTaskStatus` dan `updateTaskDetails` langsung memperbarui UI, lalu menjalankan `PATCH` bersyarat `.eq("diperbarui_pada", expectedUpdatedAt)`. Trigger SQL `selaraskan_status_tugas` menyinkronkan `selesai` dan `selesai_pada`, sedangkan trigger `cegah_siklus_tugas` memvalidasi graf prasyarat secara rekursif (`kedalaman < 50`).
   - Jika 0 baris terupdate padahal record masih ada di DB, `runTaskMutationWithLock` melakukan rollback, memuat ulang state server, dan menampilkan toast konflik `BR-21`.
   - Jika status menjadi `DONE` dan `aturanUlang` terisi, `matrix-store.ts` membersihkan `aturan_ulang` pada tugas lama dan menambahkan 1 instans tugas `TODO` baru dengan tenggat yang dimajukan (`mingguan` +7 hari, `bulanan` +1 bulan).
   - **Realtime Sync (`useMatrixRealtime`):** Mendengarkan event `postgres_changes` tabel `tugas` terfilter `user_id=eq.${userId}` agar perubahan antartab tersinkron.

---

## 3. Alur Unggah, Pemrosesan & Versioning PDF (`FR-DOC-01..17`)

1. **Klien & Pre-flight:** `useRuangPahamStore.sendMessage` memvalidasi ukuran `<= 5 MB` & ekstensi `.pdf`, memastikan persetujuan cloud (`CloudAiConsentDialog`) sudah tercatat jika `aiMode.provider === "gemini"`, lalu:
   - `INSERT` baris `public.dokumen` (`status_proses = 'PENDING'`, melewati trigger `periksa_kuota_dokumen` maks `10` aktif & `30` total).
   - Upload objek ke bucket `dokumen-pdf/{user_id}/{dokumen_id}.pdf`. Jika gagal, baris metadata `dokumen` ikut dihapus.
   - *(Untuk pembaruan versi PDF P2 via `updateDocumentVersion`)*: mengunggah menimpa objek via policy `pdf_update`, lalu memanggil `POST /api/ai/process` dengan `bump_version: true`.
2. **Ekstraksi & Chunking FastAPI (`api/services/pdf_service.py`):**
   - `prepare_processing()` mengunci status via `claim_document_processing` (`UPDATE ... WHERE status_proses IN (...)`). *(Catatan audit: saat `bump_version=true`, `versi+1` dan penghapusan cache `ringkasan` terjadi saat tahap claim sebelum file diunduh)*.
   - Mengunduh file via Storage REST API memakai JWT pemilik (`download_pdf_bytes`), memvalidasi biner `%PDF-`, membuka via PyMuPDF, mengecek `is_encrypted`, `page_count > 0`, mengekstrak `<= 20` halaman pertama, & mewajibkan `>= 100` karakter (`NO_TEXT` bila scan kosong). Kegagalan di tahap ini langsung menghapus objek Storage via `delete_storage_file` dan menandai `FAILED` permanen.
   - Memecah per halaman berdasarkan **perkiraan kata `int(len(text.split()) * 1.3)`** *(koreksi dokumentasi lama yang menyebut `tiktoken`)* dengan target `500` token dan overlap `50`.
3. **Embedding & Penyelesaian (`_embed_and_save`):**
   - Memanggil `AiClient.embed(..., is_query=False)` di balik `asyncio.Semaphore(1)` (prefix `search_document: ` pada Ollama, atau `batchEmbedContents` `RETRIEVAL_DOCUMENT` berdimensi `768` ter-L2-normalize pada Gemini).
   - Mengganti seluruh baris `potongan_dokumen` (`replace_document_chunks`), menyimpan `status_proses = 'READY'` beserta `embed_provider` & `embed_model` aktif. Browser memantau lewat polling tiap `2` detik (`max 60` kali), sementara job `pg_cron` membersihkan `PROCESSING > 10` menit menjadi `TIMEOUT`.

---

## 4. Alur Ringkasan, Pipeline RAG & Asistensi AI (`FR-SUM-*`, `FR-CHAT-*`, `FR-AI-*`)

1. **Ringkasan (`SummaryService`):** Cek kepemilikan & status `READY`. Jika `regenerate=false` & cache `dokumen.ringkasan` valid, kembalikan langsung (`cached=true`) tanpa rate limit. Jika perlu generasi baru: pastikan `!diarsipkan`, terapkan rate limit `"summary"` (`5/mnt`), susun konteks langsung bila `<= 3000` estimasi token atau map-reduce 4 chunk per batch bila melebihi, bungkus ke `<konteks>` JSON-escaped (`\u003c`/`\u003e`), generate JSON `SummaryPayload` (retry maks `1x`), sanitasi skrip, & simpan ke `dokumen`.
2. **Tanya Jawab RAG (`RagChatService`):** Cek `READY`, `!diarsipkan`, rate limit `20/mnt`, & cocokkan `(embed_provider, embed_model)` dokumen terhadap server aktif (`409 EMBED_PROVIDER_MISMATCH`).
   - *Pemilihan Konteks (`_select_relevant_chunks`):*
     1. Jika query masuk `OVERVIEW_PHRASES` dan bebas `INJECTION_GUARD_TERMS` → ambil `sample_representative_chunks` (maks `5` chunk).
     2. Selain itu → embed query (`is_query=True`) → panggil RPC `cari_potongan(p_dokumen_id, p_embedding, 5)` → saring `similarity >= SIMILARITY_THRESHOLD` (`0.65`).
     3. Jika tidak ada yang lolos threshold → jalankan fallback kata kunci `select_keyword_fallback_chunks` (`rag_retrieval.py`).
     4. Jika tetap kosong → simpan pesan & langsung kembalikan `insufficient_context` **tanpa memanggil LLM**.
   - *Generasi & Sanitasi:* Kirim `<konteks>` + `style` (`santai`, `analogi`, `step-by-step`) ke LLM (`temperature = 0.2`, `num_ctx = 4096`), sanitasi tag HTML/skrip, verifikasi sitasi halaman (`_sanitize_answer_citations` menghapus `"Halaman N"` yang tidak termasuk dalam `allowed_pages`), simpan `user` & `assistant` beserta `versi_dokumen` (memicu trigger streak `perbarui_streak_belajar`).
3. **Ekstraksi & Rekomendasi AI (`TaskExtractionService`, `recommend_tasks_with_ai`):**
   - `/extract-tasks`: ambil maks **`16` chunk awal** PDF `READY`, format `<konteks>` JSON-escaped + `today`/`timezone`, validasi JSON (retry 1x), buang judul terindikasi pola injeksi (`INJECTION_TITLE_PATTERNS`), clamp `source_page`, batasi maks `20` item, & kembalikan `persisted=false`.
   - `/tasks/recommend`: kirim `<data>` ter-escape daftar tugas (`1..50`) & jadwal ujian (`<= 30`), validasi output atau fallback `_local_fallback_recommendations`, & kembalikan `persisted=false`.
4. **Pergantian Provider AI (`AiClient`):** Pengaturan `AI_PROVIDER=ollama` vs `AI_PROVIDER=gemini` menentukan instans client di `create_ai_client()`. Karena kedua model menghasilkan `vector(768)` tetapi berbeda ruang makna semantik, dokumen lama tetap aman berkat penjagaan `embed_provider`/`embed_model` (`BR-16`).

---

## 5. Alur Panel Admin & Umpan Balik (`FR-ADM-01..04`, `FR-SET-07`)

1. **Umpan Balik Mahasiswa (`/bantuan`):** Validasi Zod `feedbackSchema` (`bug`/`feedback`, `5..2000` char) → `INSERT` langsung ke `public.umpan_balik` (`status` default `'baru'`) dengan RLS pemilik.
2. **Operasi Panel Admin (`/admin`) & Mode Pemeliharaan (`/maintenance`):**
   - Admin masuk lewat form `/login` (`LoginForm` -> `establishAdminSessionFromLogin`), OAuth `/auth/callback`, maupun form langsung `/admin` (`AdminLoginForm`, tanpa pemicu `5×` klik logo di antarmuka reguler) → dilindungi `isAdminLoginRateLimited` (`5` gagal / `15` mnt per IP) → memverifikasi `PAHAMIN_ADMIN_EMAIL` (`isConfiguredAdminEmail`) + RPC `akses_admin()` (`verifyAdminToken` / `signInWithPassword` atau `timingSafeSecretEqual` di demo lokal) → menerbitkan cookie `httpOnly` `sameSite=strict` `path=/` (`ADMIN_COOKIE_OPTIONS`), redirect ke `/admin`, serta membersihkan cookie admin dan sesi SSR saat `logoutAdmin`.
   - `AdminContent` memverifikasi sesi via `getAdminSession()`, memanggil paralel `ringkasan_admin()` & `monitoring_admin()` (`SummaryPanel` + `LlmLimits` Bearer token + `AdminMonitoringSection` cek `/health`), serta `pengguna_admin()`, `umpan_balik_admin()`, atau `status_maintenance()`.
   - Mutasi: `updateFeedbackStatus` memanggil RPC `ubah_status_admin`; `updateMaintenanceSettings` memanggil `ubah_maintenance_admin` + `clearMaintenanceCache()`; `createUser`/`deleteUser` memanggil Edge Function `admin-pengguna`. Saat `maintenance.aktif = true`, `web/proxy.ts` (memakai cache TTL `10s`) mengarahkan rute non-`/admin`/`/maintenance`/`/api` ke `/maintenance` kecuali pengakses membawa token admin sah.
