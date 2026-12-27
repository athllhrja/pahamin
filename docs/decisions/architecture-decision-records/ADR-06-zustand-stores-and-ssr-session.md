# ADR-06: Manajemen State Frontend Berbasis Zustand per Domain & Sesi Cookie SSR (`DD-06`)

- **ADR ID:** `ADR-06` (merujuk `DD-06`)
- **Status:** `Accepted`
- **Date:** `2026-12-20` *(diperluas ke 6 store hingga Paket P2 `2026-12-27`)*
- **Related Requirements:** `FR-AUTH-04`, `FR-AUTH-05`, `FR-TASK-06`, `FR-TASK-09`, `FR-SET-08`, `NFR-SEC-05`
- **Related Design:** [ui-design.md](../../design/ui-design.md), [component-design.md](../../design/component-design.md)

## Context
Antarmuka PahaMIn memerlukan drag-and-drop optimistik instan dengan rollback saat mutasi gagal, pertahanan state sesi chat antar-navigasi, sinkronisasi notifikasi, serta perlindungan sesi bebas XSS.

## Problem
Menyimpan seluruh state di satu global React Context memicu re-render massal, sementara menyimpan JWT sesi di `localStorage` bertentangan dengan `NFR-SEC-05`.

## Decision
1. Memisahkan state klien ke **6 Zustand store terfokus** (`useMatrixStore`, `useRuangPahamStore`, `useTaskDraftStore`, `useNotificationStore`, `useAcademicStore`, dan `useCalendarStore` pasca-P2) — **tanpa** membuat store terpisah untuk produktivitas (dihitung murni lewat fungsi pure di `web/lib/productivity/stats.ts` & `calendar.ts`).
2. Autentikasi sesi dikelola penuh oleh `@supabase/ssr` dalam **cookie `httpOnly`** dan diperiksa di `web/proxy.ts` (`getClaims()`); `localStorage` hanya menyimpan preferensi UI non-sensitif (`activeStyle`, filter dokumen, `readIds` notifikasi, `text-size`, `language`).

## Alternatives Considered
- **Redux Toolkit / React Context monolitik + token di `localStorage`:** Ditolak karena boilerplate berlebih dan paparan token terhadap serangan skrip halaman.

## Consequences
- **Positif:** Optimistik rollback bersih, re-render komponen terlokalisasi, serta zero JWT di `localStorage`.
- **Negatif:** Developer wajib menyinkronkan hidrasi awal SSR (`useEffect` -> `hydrate()`) agar tidak terjadi mismatch hidrasi Next.js.
