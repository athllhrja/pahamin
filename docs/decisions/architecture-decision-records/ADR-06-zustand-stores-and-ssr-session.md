# ADR-06: Manajemen State Frontend Berbasis Zustand per Domain dan Sesi Cookie SSR (`DD-06`)

- **ID ADR:** `ADR-06` (merujuk `DD-06`)
- **Status:** `Accepted`
- **Tanggal:** `2026-12-20` *(diperluas ke 6 *store* hingga Paket P2 `2026-12-27`)*
- **Kebutuhan Terkait:** `FR-AUTH-04`, `FR-AUTH-05`, `FR-TASK-06`, `FR-TASK-09`, `FR-SET-08`, `NFR-SEC-05`
- **Perancangan Terkait:** [ui-design.md](../../design/ui-design.md), [component-design.md](../../design/component-design.md)

## Konteks
Antarmuka pengguna PahaMIn memerlukan *drag-and-drop* optimistik instan dengan *rollback* saat mutasi gagal, pertahanan *state* sesi *chat* antarnavigasi, sinkronisasi notifikasi, serta perlindungan sesi bebas XSS.

## Masalah
Menyimpan seluruh *state* di satu React Context global memicu *re-render* massal, sementara menyimpan JWT sesi di `localStorage` bertentangan dengan `NFR-SEC-05`.

## Keputusan
1. Memisahkan *state* klien ke **6 *store* Zustand terfokus** (`useMatrixStore`, `useRuangPahamStore`, `useTaskDraftStore`, `useNotificationStore`, `useAcademicStore`, dan `useCalendarStore` pasca-P2) — **tanpa** membuat *store* terpisah untuk produktivitas (dihitung murni lewat fungsi murni di `web/lib/productivity/stats.ts` dan `calendar.ts`).
2. Autentikasi sesi dikelola penuh oleh `@supabase/ssr` dalam ***cookie* `httpOnly`** dan diperiksa di `web/proxy.ts` (`getClaims()`); `localStorage` hanya menyimpan preferensi UI non-sensitif (`activeStyle`, filter dokumen, `readIds` notifikasi, `text-size`, `language`).

## Alternatif yang Dipertimbangkan
- **Redux Toolkit atau React Context monolitik disertai token di `localStorage`:** Ditolak karena *boilerplate* berlebih dan paparan token terhadap serangan skrip halaman.

## Konsekuensi
- **Positif:** *Rollback* optimistik bersih, *re-render* komponen terlokalisasi, serta nihil JWT di `localStorage`.
- **Negatif:** Pengembang wajib menyinkronkan hidrasi awal SSR (`useEffect` -> `hydrate()`) agar tidak terjadi ketidakcocokan hidrasi Next.js.
