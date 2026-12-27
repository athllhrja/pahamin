# ADR-14 [Proposed]: Penguatan Gateway, Audit CVE Otomatis, dan Pembatas Laju Multi-Worker

- **ID ADR:** `ADR-14`
- **Status:** `Proposed` *(Rekomendasi Pasca-Audit `2026-12-27`)*
- **Tanggal:** `2026-12-27`
- **Kebutuhan Terkait:** `NFR-SEC-02, 06, 13, 15, 18`
- **Perancangan Terkait:** [security-design.md](../../design/security-design.md), [error-handling.md](../../design/error-handling.md), [deployment-design.md](../../design/deployment-design.md)

## Konteks
Audit keamanan menemukan empat kesenjangan operasional:
1. `web/lib/tasks/task-gateway.ts` belum menyertakan `X-Request-ID`, `Cache-Control: no-store`, dan `Retry-After`, serta melewati `getUser()` bila env Supabase kosong (demikian pula `/api/ai/limits`).
2. `.github/workflows/ci.yml` belum menyertakan langkah `pip-audit` maupun `npm audit` (meski `RTM v2.0` sebelumnya mengeklaim `pip-audit CI` sudah aktif).
3. `api/core/security.py` memakai kamus memori proses `_rate_buckets` yang tidak terkoordinasi antarinstans *serverless* atau multi-*worker*.
4. `api/services/recommend_service.py` menelan `Exception` di jalur *fallback* tanpa mencatat log terstruktur.

## Masalah
Jika penerapan sistem dipindahkan ke lingkungan produksi multi-*worker*/*cloud* 24/7, ketidaksinkronan ini mengurangi visibilitas insiden, akurasi pembatas laju permintaan (*rate limiter*), dan deteksi CVE dependensi.

## Keputusan (Penguatan yang Diusulkan)
1. Terapkan perilaku `fail-closed` di `NODE_ENV === "production"` apabila `NEXT_PUBLIC_SUPABASE_URL` atau `ANON_KEY` kosong pada semua gerbang API dan halaman SSR.
2. Samakan `task-gateway.ts` dengan `gateway.ts` (tambahkan `X-Request-ID`, `Cache-Control: no-store`, dan `Retry-After`).
3. Tambahkan pekerjaan/langkah `pip-audit` (`api/requirements.txt`) dan `npm audit --omit=dev` di `.github/workflows/ci.yml`.
4. Tambahkan pencatatan log peringatan tanpa PII di blok `except` `recommend_service.py`, serta evaluasi *backend* pembatas laju bersama (Redis atau penghitung PostgreSQL) bila menjalankan lebih dari 1 *worker* API.

## Alternatif yang Dipertimbangkan
Tetap memakai status quo: berisiko menunda deteksi CVE dan menyebabkan pembatasan laju tidak efektif pada *hosting* *serverless*.

## Konsekuensi
Menyelaraskan implementasi dengan `NFR-SEC-13`, `NFR-SEC-15`, dan `NFR-SEC-18` tanpa mengubah fungsionalitas antarmuka pengguna.
