# ADR-06: Manajemen State Frontend Berbasis Zustand per Domain dan Sesi Cookie SSR (`DD-06`)

- **ID ADR:** `ADR-06` (merujuk `DD-06`)
- **Status:** `Accepted` *(Keputusan historis `2026-12-20`; klarifikasi ketidaksesuaian implementasi aktual `AUD-01` ditambahkan `2026-12-31` — belum digantikan oleh ADR baru)*
- **Tanggal:** `2026-12-20` *(diperluas ke 6 *store* hingga Paket P2 `2026-12-27`)*
- **Kebutuhan Terkait:** `FR-AUTH-04`, `FR-AUTH-05`, `FR-TASK-06`, `FR-TASK-09`, `FR-SET-08`, `NFR-SEC-05`
- **Perancangan Terkait:** [ui-design.md](../../design/ui-design.md), [component-design.md](../../design/component-design.md)

## Konteks
Antarmuka pengguna PahaMIn memerlukan *drag-and-drop* optimistik instan dengan *rollback* saat mutasi gagal, pertahanan *state* sesi *chat* antarnavigasi, sinkronisasi notifikasi, serta perlindungan sesi bebas XSS.

## Masalah
Menyimpan seluruh *state* di satu React Context global memicu *re-render* massal, sementara menyimpan JWT sesi di `localStorage` bertentangan dengan `NFR-SEC-05`.

## Keputusan
1. Memisahkan *state* klien ke **6 *store* Zustand terfokus** (`useMatrixStore`, `useRuangPahamStore`, `useTaskDraftStore`, `useNotificationStore`, `useAcademicStore`, dan `useCalendarStore` pasca-P2) — **tanpa** membuat *store* terpisah untuk produktivitas (dihitung murni melalui fungsi murni di `web/lib/productivity/stats.ts` dan `calendar.ts`).
2. Autentikasi sesi dikelola penuh oleh `@supabase/ssr` dalam ***cookie* `httpOnly`** dan diperiksa di `web/proxy.ts` (`getClaims()`); `localStorage` hanya menyimpan preferensi UI non-sensitif (`activeStyle`, filter dokumen, `readIds` notifikasi, `text-size`, `language`).

## Alternatif yang Dipertimbangkan
- **Redux Toolkit atau React Context monolitik disertai token di `localStorage`:** Ditolak karena *boilerplate* berlebih dan paparan token terhadap serangan skrip halaman.

## Konsekuensi
- **Positif:** *Rollback* optimistik bersih, *re-render* komponen terlokalisasi, serta nihil JWT di `localStorage`.
- **Negatif:** Pengembang wajib menyinkronkan hidrasi awal SSR (`useEffect` -> `hydrate()`) agar tidak terjadi ketidakcocokan hidrasi Next.js.

---

## Klarifikasi Implementasi Aktual dan Keterbatasan (Temuan `AUD-01` — `2026-12-31`)

Catatan ini ditambahkan tanpa mengubah riwayat keputusan historis `2026-12-20` di atas agar kesenjangan antara maksud keputusan awal dan konfigurasi aktual dapat ditelusuri secara transparan:

1. **Pemisahan Tiga Jenis Cookie pada Implementasi Aktual:**
   - **Cookie sesi Supabase pengguna biasa (`@supabase/ssr`):** Dibuat dan dibaca melalui `createBrowserClient` (`web/lib/supabase/client.ts`) serta `createServerClient` (`web/lib/supabase/server.ts`, `web/proxy.ts`). Konfigurasi aplikasi yang diperiksa **tidak menetapkan `httpOnly: true`**. Default dependensi `@supabase/ssr` yang diperiksa adalah `httpOnly: false`, `SameSite=Lax`, `Path=/`, dan `Max-Age` 400 hari, sedangkan atribut `Secure` belum ditetapkan secara eksplisit dalam konfigurasi aplikasi yang diperiksa.
   - **Cookie admin `pahamin-admin` (`web/lib/supabase/admin.ts`, `web/app/admin/actions.ts`, `web/app/auth/callback/route.ts`):** Menerapkan `httpOnly: true`, `SameSite=strict`, `Path=/`, `Secure: true` ketika `NODE_ENV === "production"`, dan `Max-Age` mengikuti `session.expires_in`.
   - **Cookie demo admin lokal `pahamin-admin-demo` (`web/lib/admin/demo.ts`):** Terpisah dari kedua cookie di atas; hanya aktif pada mode demo lokal (`NODE_ENV === "development"` tanpa `PAHAMIN_ADMIN_EMAIL`) dengan `httpOnly: true`, `SameSite=strict`, `Path=/`, dan `Max-Age=SESSION_SECONDS`.
2. **Keterbatasan dan Status Persyaratan `NFR-SEC-05`:**
   - Keputusan awal di atas menyebut penggunaan *cookie* `httpOnly` oleh `@supabase/ssr`, namun secara aktual jalur browser (`createBrowserClient` pada arsitektur `ADR-01`) mengandalkan pembacaan cookie sesi dari sisi klien (`httpOnly: false`).
   - Persyaratan keamanan `NFR-SEC-05` tetap dipertahankan dan saat ini **belum dipenuhi** oleh konfigurasi cookie sesi pengguna biasa (`Partial / Needs Alignment` di RTM). Selain itu, perilaku *header* `Set-Cookie` pada *runtime* hosting belum diverifikasi secara *live* (`Not Verified`).
3. **Arah Keputusan Pengganti:**
   - Penerapan `HttpOnly` pada cookie sesi pengguna biasa memerlukan analisis dampak arsitektur terlebih dahulu (khususnya terhadap interaksi langsung `createBrowserClient` dengan PostgREST/Realtime/Storage pada `ADR-01`) dan **tidak ditetapkan di dalam catatan ini**.
   - Apabila keputusan arsitektur baru disetujui setelah analisis, keputusan pengganti wajib didokumentasikan melalui **ADR baru** yang secara eksplisit berelasi (`Supersedes`) terhadap bagian manajemen sesi pada `ADR-06`.
