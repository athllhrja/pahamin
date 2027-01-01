# Perancangan Antarmuka Pengguna (*UI Design*)

**ID Dokumen:** `DES-UI-001`  
**Versi Dokumen:** `2.4.2` *(Sinkronisasi metadata dengan Dokumen Induk `DPPL.md v2.4.2`; isi teknis rinci merujuk baseline modular `v2.1.0`)*  
**Dokumen Induk Otoritatif (*Single Source of Truth*):** [DPPL.md](DPPL.md) (`v2.4.2`)  
**Peran Dokumen:** Rincian pendamping modular (*Companion Detail*); apabila terdapat perbedaan detail UI, rute, atau koreksi audit (`v2.2.0`–`v2.4.2`), **[DPPL.md](DPPL.md)** berlaku sebagai acuan otoritatif.  
**Acuan Visual Otoritatif:** [UI_DESIGN_REFERENCE.md](../panduan/UI_DESIGN_REFERENCE.md), [design-brief.md](../design-reference/design-brief.md), dan `docs/design-reference/figma-exports/` (`31` PNG)  
**Terakhir Diperbarui:** `2027-01-01`
**Status:** `Final Januari 2027` *(Final berarti versi pengumpulan periode ini, bukan semua fitur selesai atau semua uji lulus.)*
**Navigasi Silang:** [DPPL.md](DPPL.md) | [architecture.md](architecture.md) | [component-design.md](component-design.md) | [database-design.md](database-design.md) | [api-contract.md](api-contract.md) | [process-design.md](process-design.md) | [security-design.md](security-design.md) | [error-handling.md](error-handling.md) | [deployment-design.md](deployment-design.md) | [SKPL.md](../requirements/SKPL.md) | [RTM](../testing/traceability-matrix.md) | [DUPL.md](../testing/DUPL.md)

---

## 1. Sistem Desain dan Token Visual Aktual

Implementasi mengikuti sistem desain Figma melalui Tailwind v4 (`web/app/globals.css`) dan komponen *primitives* `shadcn/ui` di `web/components/ui/`:

| Token / Aspek | Nilai Mode Terang (`:root`) | Nilai Mode Gelap (`.dark`) | Sumber Kode |
|---|---|---|---|
| **Tipografi Utama dan Kode** | `Plus Jakarta Sans` (`--font-plus-jakarta`), `JetBrains Mono` (`--font-jetbrains-mono`) | Sama | `web/app/layout.tsx`, `globals.css` |
| **Latar Belakang / Permukaan** | `--background: #f3f4f6`, `--card: #ffffff`, `--sidebar: #ffffff` | `--background: #111827`, `--card: #1f2937` | `globals.css:51-99` |
| **Aksi Utama / Aksentuasi** | `--primary: #2563eb`, `--accent: #dbeafe`, `--destructive: #dc2626` | `--primary: #60a5fa`, `--accent: #1e3a8a` | `globals.css` |
| **Teks dan Batas** | `--foreground: #6b7280`, `--secondary-foreground: #111827`, `--border: #e5e7eb` | `--foreground: #e5e7eb`, `--secondary-foreground: #f9fafb` | `globals.css` |
| **Ukuran Teks (`FR-SET-03`)** | Inisialisasi pra-hidrasi via `<Script strategy="beforeInteractive">` (`data-text-size`: `small` \| `normal` \| `large`) dan `AppPreferencesProvider` | Sama | `layout.tsx`, `app-preferences-provider.tsx` |
| **Standar Ukuran Berkas UI** | Batas wajib `<= 200` baris per `.tsx` (`.cursorrules` Pasal 10) | **Terpenuhi 100%** (`0` pelanggaran dari `162` berkas `.tsx`; maks `200` baris di `select.tsx` dan `task-review-card.tsx`) | Audit statis `2026-12-27` |

---

## 2. Inventaris Halaman App Router (`17` Rute dan `9` Kerangka *Loading*)

| Rute | Tipe dan Proteksi | Komponen Utama | Kerangka `loading.tsx` | Rilis / Status |
|---|---|---|---|---|
| `/` | *Landing* Publik (pengalihan ke `/ruang-paham` jika masuk) | `Navbar`, `Hero`, `FeatureCards`, `FeatureShowcase`, `CtaSection`, `LandingFooter` | — | `v1.0.0+` |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Autentikasi Publik (`AUTH_PATHS`, kecuali reset) | `LoginForm`, `RegisterForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `PasswordStrengthChecklist`, `SocialAuthButtons` | — | `v1.0.0+` (`BR-19` `v1.3.0`) |
| `/ruang-paham` | Ruang Kerja Utama (Terlindungi) | `WorkspaceShell`, `AppSidebar` (+ `SidebarDocFilters`), `ActiveDocumentBar`, `DocumentStatusBanner`, `ChatWorkspace`, `ChatMessageList`, `ChatComposer`, `TaskReviewCard`, `CloudAiConsentDialog` | Ya | `v1.0.0+` + `P0/P1/P2` |
| `/matrix` | Matriks Eisenhower (Terlindungi) | `MatrixView`, `MatrixToolbar`, `MatrixComposer`, `QuadrantCard`, `TaskCard`, `TaskCardMeta`, `EditTaskPopover`, `DeadlinePicker`, `DeadlineCalendar`, `MatrixDialogs`, `AiRecommendDialog`, `PrerequisiteOverrideDialog` | Ya | `v1.0.0+` + `P0/P1/P2` |
| `/mata-kuliah` | Akademik dan Semester (Terlindungi) | `AcademicView`, `SemesterSection`, `CourseSection`, `CourseBadge`, `CourseColorPicker`, `SemesterDateField` | Ya | `v1.3.0` (`P1`) + *widget* `P2` |
| `/kalender` | Kalender Akademik Terpadu (Terlindungi) | `CalendarView`, `CalendarDayPanel`, `CalendarAgendaDialog` | Ya | `v2.0.0` (`P2` — UAT Browser `Pending Live Verification`) |
| `/produktivitas` | Rekap Produktivitas WIB (Terlindungi) | `ProductivityView`, `WeeklyWorkloadCard` | Ya | `v1.3.0` (`P1`) + beban `P2` |
| `/riwayat-aktivitas` | Riwayat dan Ekspor JSON/CSV (Terlindungi) | `ActivityExportView` | Ya | `v2.0.0` (`P2` — UAT Browser `Pending Live Verification`) |
| `/profile` | Profil dan Hapus Akun Mandiri (Terlindungi) | `ProfileView`, `ProfileStatsCard`, `DeleteAccountDialog` | — | `v1.0.0+` + `v1.3.0` `P0` |
| `/settings`, `/pengaturan`, `/pengaturan/chat`, `/bantuan` | Pengaturan dan Bantuan (Terlindungi; `/pengaturan` beralih ke `/settings`) | `SettingsView`, `PreferencePanels` (`SmoothSelect`), `ChatSettingsView`, `ExplanationStyleList`, `HelpView`, `FaqAccordionItem`, `FeedbackHistoryPanel` | Ya (`/settings`, `/pengaturan/chat`) | `v1.0.0+` + `P1/P2` |
| `/admin` | Panel Admin Terisolasi (*Cookie* `/`) | `AdminLoginForm`, `AdminContent`, `AdminFilters`, `AdminPanels` (`SummaryPanel`, `UsersPanel`, `FeedbackPanel`), `AdminMonitoring`, `MaintenancePanel`, `LlmLimits`, `UserActions`, `FeedbackStatus` | Ya | `v1.2.0` + `dashboardAdmin` *(akses via `/login` pengalihan otomatis dan `/admin`)* |

---

## 3. Tata Letak Responsif, Aksesibilitas, dan Lokalisasi (`FR-UX-*`, `FR-SET-04`)

1. **Grid Responsif Matriks dan Tinggi Viewport Dinamis Mobile (`NFR-UX-03`):** `WorkspaceShell`, `CalendarView`, `AcademicView`, `ProductivityView`, serta kerangka `settings/loading.tsx` dan `pengaturan/chat/loading.tsx` menggunakan `h-dvh` dan `min-h-0` (menggantikan `h-screen`) agar `<main className="min-h-0 flex-1 overflow-y-auto">` tidak mengalami jeda gulir dua tahap akibat *dynamic toolbar* browser *mobile* (`Unit Tested` via DOM; cek ulang visual *live* menyusul). `MatrixView` merender grid `2x2` (`grid-cols-1 md:grid-cols-2`) dengan daftar tugas internal `overflow-y-auto` dan *header* `shrink-0` pada desktop sambil menyusun 1 kolom di `< 768 px` tanpa gulir horizontal pada `360 px`. Bilah sisi `AppSidebar` mendukung lipat desktop dan laci fokus *mobile* (`useMobileDrawerFocus`), sedangkan `Navbar` dan `SidebarBrand` tidak lagi menyisipkan dialog `5x` klik logo.
2. **Aksesibilitas dan Penanda Non-Warna (`NFR-UX-01, 04`):**
   - Seluruh aksi *drag* memiliki alternatif klik atau tombol (`QuadrantPicker`, `"Naikkan ke Do"`, urutan Tab *drag-handle* terlihat pada `:focus-within`).
   - Status kuadran, status tugas (`TODO`/`IN_PROGRESS`/`DONE`/`Terlambat`/`Terkunci prasyarat`), status dokumen, pesan galat, dan peringatan kepadatan jadwal selalu menggabungkan **ikon dan teks**, tidak mengandalkan warna semata.
   - `MarkdownContent` memastikan tidak memakai *heading* `<h1>` duplikat terhadap judul ruang kerja (`ruang-paham-a11y.test.tsx`).
3. **Status Lokalisasi (`FR-SET-04`, `P2` — Temuan Audit):** Kamus dwibahasa `id`/`en` pada `web/lib/i18n/translations.ts` dikonsumsi via `useLanguage()` pada **8 berkas** (`sidebar-nav.tsx`, `app-header.tsx`, `matrix-toolbar.tsx`, `calendar-view.tsx`, `productivity-view.tsx`, `weekly-workload-card.tsx`, `activity-export-view.tsx`, `settings-view.tsx`), sementara halaman dan komponen lain masih memakai teks statis Bahasa Indonesia.

---

## 4. Arsitektur State Klien (`6` Store Zustand)

- `useMatrixStore` (*no persist*) — CRUD tugas, *drag-and-drop* optimistik *rollback*, penguncian optimistis `diperbarui_pada`, dependensi, dan pengulangan.
- `useRuangPahamStore` (*persist* `pahamin-chat-style` untuk gaya *chat* dan filter dokumen) — daftar dokumen, unggah, pengecekan berkala (*polling*), arsip, versi PDF, persetujuan Cloud AI, ringkasan, dan *chat*.
- `useTaskDraftStore` (*no persist*) — draf *parsing*/ekstraksi tugas HITL dengan `idempotencyKey` dan `AbortController`.
- `useNotificationStore` (*persist* `readIds`) — agregasi dan deduplikasi sinkronisasi pengingat aktif harian.
- `useAcademicStore` (*no persist*) — periode semester dan mata kuliah.
- `useCalendarStore` (*no persist*, `P2`) — agenda akademik kalender.
*(Catatan audit: `useProductivityStore` tidak ada — kalkulasi produktivitas dihitung langsung secara deterministik di `ProductivityView` memakai `web/lib/productivity/stats.ts` dan `computeWeeklyWorkload`).*
