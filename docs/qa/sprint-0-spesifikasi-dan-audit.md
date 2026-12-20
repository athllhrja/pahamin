# Laporan QA Sprint 0 — Spesifikasi, Desain & Audit Awal (`v0.1.0`)

**Periode / Commit Basis:** 21 September – 7 Oktober 2026 (`ecebe83` s.d. `fdd2a69`, termasuk tag `VersiAwal` pada `e5f7413` dan audit `3abcee7`).  
**Sumber Fakta:** Hasil audit statis `3abcee7` (28 September 2026) dan dokumen spesifikasi `SKPL v1.3` / `DPPL v1.3`.

## 1. Cakupan Verifikasi Sprint 0

| ID Uji | Aspek yang Diperiksa | Metode | Hasil Saat Sprint 0 | Status Terbaru di `v0.3.0` |
|---|---|---|---|---|
| `QA-S0-01` | Pemindaian rahasia & `.env` terlacak (`NFR-SEC-09`) | Inspeksi statis repo | **PASS** — 0 secret/credential tertanam di kode | **PASS** (tetap bersih di `v0.3.0`) |
| `QA-S0-02` | Kerentanan injeksi / `eval` / HTML mentah (`NFR-SEC-12`) | Inspeksi statis kode | **PASS** — 0 temuan SQL/command/XSS injection | **PASS** |
| `QA-S0-03` | Kebersihan kode mati & batas ukuran file `.tsx` | Inspeksi statis (`<= 200` baris) | **PASS** — file terpanjang `select.tsx` (188 baris) | **PASS** (semua `.tsx` ≤ 200 baris) |
| `QA-S0-04` | Proteksi route privat di `web/proxy.ts` (`FR-AUTH-05`) | Audit kode | **TEMUAN (Medium)** — `getUser()` dipanggil namun belum me-redirect rute privat | **CLOSED** di `v0.2.0` (`86e2d9d`: redirect ke `/login?next=...`) |
| `QA-S0-05` | Advisory Next.js `16.3.5` `GHSA-vcvr-r3jv-pc5j` (`NFR-SEC-15`) | Audit dependensi | **TEMUAN (Critical)** — `next@16.3.5` tercatat rentan pada `next/og ImageResponse` (fitur tidak dipakai) | **OPEN** — dijadwalkan upgrade ke `>= 16.3.6` di Sprint 3 |
| `QA-S0-06` | Security headers pada `web/next.config.ts` (`NFR-SEC-16`) | Audit konfigurasi | **TEMUAN (Low)** — belum ada header CSP, `nosniff`, frame protection | **OPEN** — dijadwalkan di Sprint 3 |
| `QA-S0-07` | CORS & validasi API FastAPI (`NFR-NET-06`) | Audit `api/main.py` | **TERBATAS** — baru `/health` dengan `CORSMiddleware` localhost | **CLOSED** di `v0.2.0` (`afdd8f9`: CORS dihapus, proxy via DD-01) |
| `QA-S0-08` | Konsistensi spesifikasi `SKPL v1.3` ↔ `DPPL v1.3` ↔ 31 layar Figma | Review dokumen | **PASS** — `DD-01` s.d. `DD-05` dan `KD-01` s.d. `KD-15` disepakati | **PASS** |

## 2. Batas Pengujian Sprint 0
- Pada Sprint 0 belum tersedia halaman produk (`/login`, `/matrix`, `/ruang-paham`), skema database Supabase, maupun endpoint AI; oleh karena itu pengujian masih bersifat **inspeksi statis dan review spesifikasi**.
- Pemeriksaan `npm audit` online terhadap registry npm tidak dapat dijalankan pada lingkungan sandbox offline saat audit.
