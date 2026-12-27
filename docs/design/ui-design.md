# Perancangan Antarmuka Pengguna (`UI Design`)

**ID Dokumen:** DES-UI-001  
**Versi Dokumen:** 2.1.0  
**Induk Perancangan:** [DPPL.md](DPPL.md)  
**Acuan Visual Otoritatif:** [UI_DESIGN_REFERENCE.md](../panduan/UI_DESIGN_REFERENCE.md), [design-brief.md](../design-reference/design-brief.md), & `docs/design-reference/figma-exports/` (`31` PNG)  
**Terakhir Diperbarui:** 2026-12-27  
**Status:** Draft (Sesuai Implementasi Aktual `web/app/` & `web/components/`)

---

## 1. Sistem Desain & Token Visual Aktual

Implementasi mengikuti sistem desain Figma melalui Tailwind v4 (`web/app/globals.css`) dan komponen primitives `shadcn/ui` di `web/components/ui/`:

| Token / Aspek | Nilai Mode Terang (`:root`) | Nilai Mode Gelap (`.dark`) | Sumber Kode |
|---|---|---|---|
| **Tipografi Utama & Kode** | `Plus Jakarta Sans` (`--font-plus-jakarta`), `JetBrains Mono` (`--font-jetbrains-mono`) | Sama | `web/app/layout.tsx`, `globals.css` |
| **Background / Surface** | `--background: #f3f4f6`, `--card: #ffffff`, `--sidebar: #ffffff` | `--background: #111827`, `--card: #1f2937` | `globals.css:51-99` |
| **Primary / Aksentuasi** | `--primary: #2563eb`, `--accent: #dbeafe`, `--destructive: #dc2626` | `--primary: #60a5fa`, `--accent: #1e3a8a` | `globals.css` |
| **Teks & Border** | `--foreground: #6b7280`, `--secondary-foreground: #111827`, `--border: #e5e7eb` | `--foreground: #e5e7eb`, `--secondary-foreground: #f9fafb` | `globals.css` |
| **Ukuran Teks (`FR-SET-03`)** | Inisialisasi pra-hidrasi via `<Script strategy="beforeInteractive">` (`data-text-size`: `small` \| `normal` \| `large`) & `AppPreferencesProvider` | Sama | `layout.tsx`, `app-preferences-provider.tsx` |
| **Standar Ukuran Berkas UI** | Batas wajib `<= 200` baris per `.tsx` (`.cursorrules` Pasal 10) | **Terpenuhi 100%** (`0` pelanggaran dari `162` file `.tsx`; maks `200` baris di `select.tsx` & `task-review-card.tsx`) | Audit statis `2026-12-27` |

---

## 2. Inventaris Halaman App Router (`17` Rute + `9` Skeleton Loading)

| Rute | Tipe & Proteksi | Komponen Utama | Skeleton `loading.tsx` | Rilis / Status |
|---|---|---|---|---|
| `/` | Landing Publik (redirect ke `/ruang-paham` jika login) | `Navbar`, `Hero`, `FeatureCards`, `FeatureShowcase`, `CtaSection`, `LandingFooter` | — | `v1.0.0+` |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Auth Publik (`AUTH_PATHS`, kecuali reset) | `LoginForm`, `RegisterForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `PasswordStrengthChecklist`, `SocialAuthButtons` | — | `v1.0.0+` (`BR-19` `v1.3.0`) |
| `/ruang-paham` | Workspace Utama (Protected) | `WorkspaceShell`, `AppSidebar` (+ `SidebarDocFilters`), `ActiveDocumentBar`, `DocumentStatusBanner`, `ChatWorkspace`, `ChatMessageList`, `ChatComposer`, `TaskReviewCard`, `CloudAiConsentDialog` | Ya | `v1.0.0+` + `P0/P1/P2` |
| `/matrix` | Matriks Eisenhower (Protected) | `MatrixView`, `MatrixToolbar`, `MatrixComposer`, `QuadrantCard`, `TaskCard`, `TaskCardMeta`, `EditTaskPopover`, `DeadlinePicker`, `DeadlineCalendar`, `MatrixDialogs`, `AiRecommendDialog`, `PrerequisiteOverrideDialog` | Ya | `v1.0.0+` + `P0/P1/P2` |
| `/mata-kuliah` | Akademik & Semester (Protected) | `AcademicView`, `SemesterSection`, `CourseSection`, `CourseBadge`, `CourseColorPicker`, `SemesterDateField` | Ya | `v1.3.0` (`P1`) + `P2` widgets |
| `/kalender` | Kalender Akademik Terpadu (Protected) | `CalendarView`, `CalendarDayPanel`, `CalendarAgendaDialog` | Ya | **Uncommitted `P2`** |
| `/produktivitas` | Rekap Produktivitas WIB (Protected) | `ProductivityView`, `WeeklyWorkloadCard` | Ya | `v1.3.0` (`P1`) + `P2` workload |
| `/riwayat-aktivitas` | Riwayat & Ekspor JSON/CSV (Protected) | `ActivityExportView` | Ya | **Uncommitted `P2`** |
| `/profile` | Profil & Hapus Akun Mandiri (Protected) | `ProfileView`, `ProfileStatsCard`, `DeleteAccountDialog` | — | `v1.0.0+` + `v1.3.0` `P0` |
| `/settings`, `/pengaturan`, `/pengaturan/chat`, `/bantuan` | Pengaturan & Bantuan (Protected; `/pengaturan` redirect ke `/settings`) | `SettingsView`, `PreferencePanels` (`SmoothSelect`), `ChatSettingsView`, `ExplanationStyleList`, `HelpView`, `FaqAccordionItem`, `FeedbackHistoryPanel` | Ya (`/settings`, `/pengaturan/chat`) | `v1.0.0+` + `P1/P2` |
| `/admin` | Panel Admin Terisolasi (Cookie `/`) | `AdminLoginForm`, `AdminContent`, `AdminFilters`, `AdminPanels` (`SummaryPanel`, `UsersPanel`, `FeedbackPanel`), `AdminMonitoring`, `MaintenancePanel`, `LlmLimits`, `UserActions`, `FeedbackStatus` | Ya | `v1.2.0` + `dashboardAdmin` *(akses via `/login` auto-redirect & `/admin`)* |

---

## 3. Tata Letak Responsif, Aksesibilitas & Lokalisasi (`FR-UX-*`, `FR-SET-04`)

1. **Grid Responsif Matriks & Tinggi Viewport Dinamis Mobile (`NFR-UX-03`):** `WorkspaceShell`, `CalendarView`, `AcademicView`, `ProductivityView`, serta skeleton `settings/loading.tsx` dan `pengaturan/chat/loading.tsx` menggunakan `h-dvh` + `min-h-0` (menggantikan `h-screen`) agar `<main className="min-h-0 flex-1 overflow-y-auto">` tidak mengalami jeda gulir dua tahap akibat *dynamic toolbar* browser mobile (`verified via DOM unit test`; re-check visual live menyusul). `MatrixView` merender grid `2x2` (`grid-cols-1 md:grid-cols-2`) dengan daftar tugas internal `overflow-y-auto` dan header `shrink-0` pada desktop sambil menyusun 1 kolom di `< 768 px` tanpa gulir horizontal pada `360 px`. Sidebar `AppSidebar` mendukung collapse desktop & drawer fokus mobile (`useMobileDrawerFocus`), sedangkan `Navbar` & `SidebarBrand` tidak lagi menyisipkan dialog `5x` klik logo.
2. **Aksesibilitas & Penanda Non-Warna (`NFR-UX-01, 04`):**
   - Seluruh aksi drag memiliki alternatif klik/tombol (`QuadrantPicker`, `"Naikkan ke Do"`, tab order drag-handle terlihat pada `:focus-within`).
   - Status kuadran, status tugas (`TODO`/`IN_PROGRESS`/`DONE`/`Terlambat`/`Terkunci prasyarat`), status dokumen, pesan error, dan peringatan kepadatan jadwal selalu menggabungkan **ikon + teks**, tidak mengandalkan warna semata.
   - `MarkdownContent` memastikan tidak memakai heading `<h1>` duplikat terhadap judul workspace (`ruang-paham-a11y.test.tsx`).
3. **Status Lokalisasi (`FR-SET-04`, `P2` — Temuan Audit):** Kamus dwibahasa `id`/`en` pada `web/lib/i18n/translations.ts` dikonsumsi via `useLanguage()` pada **8 berkas** (`sidebar-nav.tsx`, `app-header.tsx`, `matrix-toolbar.tsx`, `calendar-view.tsx`, `productivity-view.tsx`, `weekly-workload-card.tsx`, `activity-export-view.tsx`, `settings-view.tsx`), sementara halaman/komponen lain masih memakai teks statis Bahasa Indonesia.

---

## 4. Arsitektur State Klien (`6` Store Zustand)

- `useMatrixStore` (no persist) — CRUD tugas, drag-and-drop optimistik rollback, Optimistic Locking `diperbarui_pada`, dependensi, & pengulangan.
- `useRuangPahamStore` (persist `pahamin-chat-style` untuk gaya chat + filter dokumen) — daftar dokumen, upload, polling, arsip, versi PDF, persetujuan Cloud AI, ringkasan, & chat.
- `useTaskDraftStore` (no persist) — draf parsing/ekstraksi tugas HITL dengan `idempotencyKey` & `AbortController`.
- `useNotificationStore` (persist `readIds`) — agregasi & dedup sinkronisasi pengingat aktif harian.
- `useAcademicStore` (no persist) — periode semester & mata kuliah.
- `useCalendarStore` (no persist, `P2`) — agenda akademik kalender.
*(Catatan audit: `useProductivityStore` tidak ada — kalkulasi produktivitas dihitung langsung secara deterministik di `ProductivityView` memakai `web/lib/productivity/stats.ts` & `computeWeeklyWorkload`).*
