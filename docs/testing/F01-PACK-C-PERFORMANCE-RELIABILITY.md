# F01 Pack C — Performa, Reliabilitas, Batas PDF, & Asistensi AI (`TC-LIVE-08`)

**ID Paket:** `TST-F01-PACK-C`
**Versi:** `1.2.3` *(Revisi terkontrol `V122-01`–`V122-04`, mempertahankan `BS-01`–`BS-04` & `PDF-01`; mengacu pada [F01-LIVE-TEST-PACK.md](F01-LIVE-TEST-PACK.md) `v1.2.0` dan [DUPL.md](DUPL.md) `v2.6.6`)*
**Pemetaan DUPL:**
- **`TC-LIVE-08`** (`P2`, Wajib DUPL): Beban *browser* `100` tugas & `50` agenda, validasi PDF batas (`> 5 MB`, `> 20` halaman, PDF hasil scan), *retry* & *error handling*, rekomendasi prioritas AI (`FR-AI-02`), dan akurasi ekstraksi korpus `5` PDF (*ground truth*).
- **Rujukan Silang Performa:** *Benchmark* RAG *warm* & *cold start* (`TC-LIVE-03`, `NFR-PERF-01..04`) dilaksanakan pada [Pack B](F01-PACK-B-RAG-DOCUMENT.md) (`F01-RAG-02`); agregat metrik performa dicatat bersama hasil Pack C.

**Status Awal Paket:** `NOT RUN`

---

## 1. Prasyarat & Dataset Khusus Pack C

1. **Layanan Aktif:** Next.js (`web`), FastAPI (`api`), Supabase Staging, dan provider AI aktif (`Ollama` / `Cloud Gemini`).
2. **Spesifikasi Perangkat & Lingkungan (Wajib Dicatat):** OS, CPU, GPU, RAM, browser + versi, mode jaringan, dan provider/model AI aktif (`GET /api/ai/limits`).
3. **Dataset Uji Berawalan `[UJI-F01]`:**
   - **Beban DOM:** `100` tugas (`[UJI-F01] Beban Tugas 001..100`, merata di 4 kuadran dengan sebagian memiliki `tenggat` relatif dan `estimasi_menit`) + `50` agenda (`[UJI-F01] Beban Agenda 01..50`, campuran `kuliah`, `uts`, `uas`, `kegiatan` pada bulan berjalan) milik `Akun A`. *(Disiapkan secara idempoten melalui skrip Node lokal staging resmi berbasis `@supabase/supabase-js` `signInWithPassword()` pada `F01-PERF-01` — tanpa menyalin token manual dan tanpa `SUPABASE_SERVICE_ROLE_KEY`).*
   - **PDF Batas Ukuran (`> 5 MB`):** `[UJI-F01]-besar-6mb.pdf` (ukuran `> 5.242.880` byte, mis. `5.5 MB`).
   - **PDF Batas Halaman (`> 20` halaman):** `[UJI-F01]-panjang-25hlm.pdf` (berisi `25` halaman teks valid, ukuran `<= 5 MB`, dengan penanda teks unik di halaman `20` dan halaman `21..25`).
   - **PDF Hasil Scan (Tanpa Teks / `< 100` karakter):** `[UJI-F01]-scan-gambar.pdf` (berisi gambar hasil scan tanpa lapisan teks OCR, `< 100` karakter diekstrak).
   - **Korpus `5` PDF Teranotasi *Ground Truth* (`FR-AI-01`):** `[UJI-F01]-korpus-1.pdf` s.d. `[UJI-F01]-korpus-5.pdf` (silabus/jadwal kuliah nyata berisi daftar tugas/ujian & tenggat yang sudah dicatat pada lembar *ground truth* sebelum eksekusi).

---

## 2. Daftar Test Case Operasional Pack C

### `F01-PERF-01` — Beban Browser `100` Tugas & `50` Agenda (`TC-LIVE-08`, `NFR-PERF-05..06`)

**Prosedur Seeding & Cleanup Resmi Staging (`BS-01` s.d. `BS-04`, Revisi `V122-01` s.d. `V122-04` — Skrip Node Lokal via `@supabase/supabase-js`):**
- **Ketersediaan Dependency & Resolusi Modul (`V122-02`):** `@supabase/supabase-js` (`^2.117.0`) sudah terpasang pada `web/package.json`. Karena berkas skrip disimpan sementara di luar repositori (`%TEMP%\seed-f01-perf01.mjs`), resolusi modul ESM dilakukan terhadap direktori kerja `web/` menggunakan `createRequire(path.join(process.cwd(), "package.json"))` — **bukan** dari lokasi `%TEMP%` dan **tanpa** path absolut yang bergantung pada nama pengguna atau lokasi instalasi. Skrip wajib dijalankan dari direktori `web/` (akan berhenti dengan pesan jelas bila `package.json` di direktori kerja tidak ditemukan atau tidak memuat `@supabase/supabase-js`).
- **Runtime & Environment (`V122-02`, `V122-04`):** Wajib memakai **Node.js 20+** dengan flag `--env-file=.env.local` untuk memuat `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`. **Node.js tidak otomatis membaca `.env.local`** tanpa flag tersebut. **DILARANG** memasukkan `STAGING_USER_A_PASSWORD` atau kredensial akun uji ke dalam `.env.local`. Pada Node.js 20+, `--env-file=.env.local` tidak menimpa variabel lingkungan yang sudah ditetapkan di proses shell (PowerShell), sehingga `STAGING_USER_A_EMAIL` dan `STAGING_USER_A_PASSWORD` dari sesi PowerShell tetap utuh.
- **Keamanan Autentikasi & SignOut Wajib (`BS-01`, `V122-01`):** Skrip berjalan lokal di luar browser pada **lingkungan staging saja**, menggunakan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (**DILARANG** memakai `SUPABASE_SERVICE_ROLE_KEY`), dan mengautentikasi `Akun A` melalui `supabase.auth.signInWithPassword()`. Kredensial dibaca dari variabel lingkungan sementara shell (dihapus segera setelah selesai) yang diisi melalui `Read-Host -AsSecureString` — **jangan hardcode password, jangan mengetik password literal pada perintah, jangan menyalin access token manual, jangan membaca `localStorage`, dan jangan mencetak token/password ke log**. Seluruh operasi autentikasi dan mode (`preflight`, `seed`, `cleanup`) berjalan di dalam `async function main()` dengan blok `try/finally` tanpa `process.exit()` pada jalur normal, sehingga `await supabase.auth.signOut()` selalu dijalankan. Kegagalan `signOut` dilaporkan eksplisit tanpa menutupi error utama, dan pesan `signOut` berhasil hanya dicetak setelah terkonfirmasi.
- **Idempotency, Preflight, & Batas Visibilitas RLS (`BS-03`, `V122-03`):** Menggunakan PK aktual `public.tugas(tugas_id uuid primary key)` (`f01c0001-0000-4000-8000-000000000001..0100`) dan `public.agenda_akademik(agenda_id uuid primary key)` (`f01c0002-0000-4000-8000-000000000001..0050`). Sebelum menyisipkan, skrip melakukan **preflight `SELECT`** untuk membedakan status **`KOSONG`**, **`LENGKAP`**, **`PARSIAL`**, **`KONFLIK`**, atau **`TIDAK DAPAT DIVERIFIKASI`**. Setiap konflik yang terdeteksi (record bukan milik `Akun A` atau tidak bermarker `[UJI-F01]`) langsung **`ABORT`**. **Catatan RLS:** Apabila RLS menyembunyikan UUID deterministik milik akun lain, `SELECT` tidak dapat membuktikan ketiadaan konflik lintas akun; jangan menganggap record yang tidak terlihat sebagai record baru atau jaminan bebas konflik, dan jangan mengklaim keberhasilan bila hasil akhir tidak terverifikasi.
- **Postflight Seed, Post-Cleanup Verification, Partial Failure, & Timeout (`BS-02`, `BS-04`, `V122-03`):**
  - **Postflight Seed:** Setelah `upsert` (`ignoreDuplicates: true`) untuk `tugas` dan `agenda_akademik`, skrip menjalankan `SELECT` ulang berdasarkan 100 UUID `tugas` dan 50 UUID `agenda_akademik`, memverifikasi tepat `100` tugas unik dan `50` agenda unik, seluruh `user_id` sama dengan `Akun A`, seluruh `judul` bermarker `[UJI-F01]`, dan tidak menunjuk data non-uji. Jika jumlah atau atribut tidak cocok, skrip melaporkan **`VERIFICATION FAILED`** dan tidak mencetak sukses penuh.
  - **Post-Cleanup & Partial Cleanup:** Mode `cleanup` hanya menghapus UUID deterministik milik `Akun A` yang lolos filter marker `[UJI-F01]` dan memeriksa error setiap operasi `DELETE`. Jika `DELETE tugas` berhasil tetapi `DELETE agenda_akademik` (atau `riwayat_aktivitas`) gagal, skrip melaporkan **`PARTIAL CLEANUP`** beserta jumlah aktual yang sudah terhapus. Setelah `DELETE` selesai, skrip menjalankan `SELECT` ulang pada kedua tabel dan memastikan tepat **`0` record uji tersisa** sebelum melaporkan cleanup sukses.
  - **Timeout & Tanpa Retry Otomatis:** Jangan menganggap timeout berarti operasi gagal di sisi server dan **jangan melakukan retry otomatis**. Apabila terjadi timeout atau error jaringan, jalankan mode **`preflight`** terlebih dahulu untuk membaca kondisi aktual (`KOSONG`, `LENGKAP`, `PARSIAL`, `KONFLIK`, atau `TIDAK DAPAT DIVERIFIKASI`) sebelum memutuskan `seed` atau `cleanup` berikutnya.

Simpan sementara di luar repositori (mis. `%TEMP%\seed-f01-perf01.mjs`, hapus setelah selesai — **jangan di-commit**) dan jalankan dari direktori `web/` menggunakan Node.js 20+:

```js
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const VALID_MODES = new Set(["preflight", "seed", "cleanup"]);
const TUGAS_TARGET = 100;
const AGENDA_TARGET = 50;
const TEST_MARKER = "[UJI-F01]";

const tugasIds = Array.from(
  { length: TUGAS_TARGET },
  (_, i) => `f01c0001-0000-4000-8000-${String(i + 1).padStart(12, "0")}`
);
const agendaIds = Array.from(
  { length: AGENDA_TARGET },
  (_, i) => `f01c0002-0000-4000-8000-${String(i + 1).padStart(12, "0")}`
);
const tugasIdSet = new Set(tugasIds);
const agendaIdSet = new Set(agendaIds);

function addDaysIsoWib(offsetDays) {
  const d = new Date(Date.now() + 7 * 3600 * 1000 + offsetDays * 86400 * 1000);
  return d.toISOString().slice(0, 10);
}

function loadSupabaseCreateClient() {
  const cwdPackageJson = path.join(process.cwd(), "package.json");
  if (!fs.existsSync(cwdPackageJson)) {
    throw new Error(
      "Direktori kerja salah: package.json tidak ditemukan di direktori saat ini. Jalankan skrip ini dari direktori web/."
    );
  }
  const pkg = JSON.parse(fs.readFileSync(cwdPackageJson, "utf8"));
  const hasSupabase = Boolean(
    pkg?.dependencies?.["@supabase/supabase-js"] ||
      pkg?.devDependencies?.["@supabase/supabase-js"]
  );
  if (!hasSupabase) {
    throw new Error(
      "Direktori kerja salah: package.json di direktori saat ini tidak memuat @supabase/supabase-js. Pastikan skrip dijalankan dari direktori web/."
    );
  }
  const require = createRequire(cwdPackageJson);
  try {
    const { createClient } = require("@supabase/supabase-js");
    return createClient;
  } catch (err) {
    throw new Error(
      `Gagal memuat @supabase/supabase-js dari direktori web/: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

function findInvalidRows(rows, idField, expectedIdSet, userId) {
  return rows.filter(
    (r) =>
      !expectedIdSet.has(r[idField]) ||
      r.user_id !== userId ||
      typeof r.judul !== "string" ||
      !r.judul.startsWith(TEST_MARKER)
  );
}

async function fetchDeterministicRows(supabase, phaseLabel) {
  const preTugas = await supabase
    .from("tugas")
    .select("tugas_id,user_id,judul")
    .in("tugas_id", tugasIds);
  if (preTugas.error) {
    throw new Error(
      `TIDAK DAPAT DIVERIFIKASI (${phaseLabel} tugas gagal, HTTP ${preTugas.status}): ${preTugas.error.message}`
    );
  }
  const preAgenda = await supabase
    .from("agenda_akademik")
    .select("agenda_id,user_id,judul")
    .in("agenda_id", agendaIds);
  if (preAgenda.error) {
    throw new Error(
      `TIDAK DAPAT DIVERIFIKASI (${phaseLabel} agenda gagal, HTTP ${preAgenda.status}): ${preAgenda.error.message}`
    );
  }
  return {
    tugasRows: preTugas.data ?? [],
    agendaRows: preAgenda.data ?? [],
  };
}

async function main() {
  const mode = process.argv[2] ?? "preflight";
  if (!VALID_MODES.has(mode)) {
    throw new Error(`Mode tidak valid: "${mode}". Gunakan: preflight | seed | cleanup`);
  }

  const createClient = loadSupabaseCreateClient();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const email = process.env.STAGING_USER_A_EMAIL;
  const password = process.env.STAGING_USER_A_PASSWORD;
  if (!url || !anonKey || !email || !password) {
    throw new Error(
      "Wajib set env: NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY (via --env-file=.env.local), serta STAGING_USER_A_EMAIL dan STAGING_USER_A_PASSWORD (via PowerShell SecureString)."
    );
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let primaryError = null;
  try {
    const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authErr || !authData?.user) {
      throw new Error(`Login Akun A gagal: ${authErr?.message ?? "tanpa user"}`);
    }
    const userId = authData.user.id;

    const { tugasRows: existingTugas, agendaRows: existingAgenda } =
      await fetchDeterministicRows(supabase, "Preflight");

    const invalidTugas = findInvalidRows(existingTugas, "tugas_id", tugasIdSet, userId);
    const invalidAgenda = findInvalidRows(existingAgenda, "agenda_id", agendaIdSet, userId);
    if (invalidTugas.length > 0 || invalidAgenda.length > 0) {
      throw new Error(
        `ABORT [KONFLIK]: Ditemukan kolisi UUID dengan data non-[UJI-F01] atau bukan milik Akun A (tugas_konflik=${invalidTugas.length}, agenda_konflik=${invalidAgenda.length}).`
      );
    }

    const tugasCount = existingTugas.length;
    const agendaCount = existingAgenda.length;
    if (tugasCount > TUGAS_TARGET || agendaCount > AGENDA_TARGET) {
      throw new Error(
        `TIDAK DAPAT DIVERIFIKASI: Jumlah baris melebihi target deterministik (tugas=${tugasCount}/${TUGAS_TARGET}, agenda=${agendaCount}/${AGENDA_TARGET}).`
      );
    }

    const preflightState =
      tugasCount === 0 && agendaCount === 0
        ? "KOSONG (catatan RLS: SELECT tidak dapat membuktikan ketiadaan UUID milik akun lain)"
        : tugasCount === TUGAS_TARGET && agendaCount === AGENDA_TARGET
          ? "LENGKAP"
          : "PARSIAL";

    console.log(
      `Preflight [${preflightState}]: tugas=${tugasCount}/${TUGAS_TARGET}, agenda=${agendaCount}/${AGENDA_TARGET}`
    );

    if (mode === "preflight") {
      return;
    }

    if (mode === "cleanup") {
      const delTugas = await supabase
        .from("tugas")
        .delete()
        .in("tugas_id", tugasIds)
        .eq("user_id", userId)
        .like("judul", `${TEST_MARKER}%`)
        .select("tugas_id");
      if (delTugas.error) {
        throw new Error(
          `Cleanup tugas gagal (HTTP ${delTugas.status}): ${delTugas.error.message}. Cleanup agenda tidak dijalankan.`
        );
      }
      const deletedTugasCount = delTugas.data?.length ?? 0;

      const delAgenda = await supabase
        .from("agenda_akademik")
        .delete()
        .in("agenda_id", agendaIds)
        .eq("user_id", userId)
        .like("judul", `${TEST_MARKER}%`)
        .select("agenda_id");
      if (delAgenda.error) {
        throw new Error(
          `PARTIAL CLEANUP: tugas terhapus=${deletedTugasCount}, tetapi cleanup agenda GAGAL (HTTP ${delAgenda.status}): ${delAgenda.error.message}. Jalankan preflight untuk memeriksa kondisi aktual.`
        );
      }
      const deletedAgendaCount = delAgenda.data?.length ?? 0;

      const delLog = await supabase
        .from("riwayat_aktivitas")
        .delete()
        .eq("user_id", userId)
        .ilike("ringkasan", `%${TEST_MARKER}%`)
        .select("aktivitas_id");
      if (delLog.error) {
        throw new Error(
          `PARTIAL CLEANUP: tugas terhapus=${deletedTugasCount}, agenda terhapus=${deletedAgendaCount}, tetapi cleanup riwayat_aktivitas GAGAL (HTTP ${delLog.status}): ${delLog.error.message}.`
        );
      }
      const deletedLogCount = delLog.data?.length ?? 0;

      const { tugasRows: remTugas, agendaRows: remAgenda } =
        await fetchDeterministicRows(supabase, "Post-cleanup");
      if (remTugas.length !== 0 || remAgenda.length !== 0) {
        throw new Error(
          `VERIFICATION FAILED (Post-cleanup): Masih ada record uji tersisa (tugas_tersisa=${remTugas.length}, agenda_tersisa=${remAgenda.length}; terhapus tugas=${deletedTugasCount}, agenda=${deletedAgendaCount}, riwayat=${deletedLogCount}).`
        );
      }

      console.log(
        `Cleanup terverifikasi (0 record uji tersisa): tugas_terhapus=${deletedTugasCount}, agenda_terhapus=${deletedAgendaCount}, riwayat_terhapus=${deletedLogCount}`
      );
      return;
    }

    const tugasPayload = tugasIds.map((tugas_id, i) => ({
      tugas_id,
      user_id: userId,
      judul: `${TEST_MARKER} Beban Tugas ${String(i + 1).padStart(3, "0")}`,
      mendesak: i % 2 === 0,
      penting: i % 4 < 2,
      posisi: Math.floor(i / 4),
      tenggat: i % 2 === 0 ? addDaysIsoWib(i % 14) : null,
      estimasi_menit: i % 3 !== 0 ? (i % 2 === 0 ? 30 : 60) : null,
    }));

    const resTugas = await supabase
      .from("tugas")
      .upsert(tugasPayload, { onConflict: "tugas_id", ignoreDuplicates: true })
      .select("tugas_id");
    if (resTugas.error) {
      throw new Error(
        `Batch tugas GAGAL (HTTP ${resTugas.status}): ${resTugas.error.code} - ${resTugas.error.message}. Batch agenda TIDAK dijalankan.`
      );
    }
    console.log(
      `Batch tugas selesai (HTTP ${resTugas.status}): baru disisipkan=${resTugas.data?.length ?? 0}, target=${TUGAS_TARGET}`
    );

    const agendaPayload = agendaIds.map((agenda_id, i) => {
      const tanggal = addDaysIsoWib(i % 28);
      return {
        agenda_id,
        user_id: userId,
        judul: `${TEST_MARKER} Beban Agenda ${String(i + 1).padStart(2, "0")}`,
        jenis: ["kuliah", "uts", "uas", "kegiatan"][i % 4],
        mulai_pada: `${tanggal}T08:00:00+07:00`,
        selesai_pada: `${tanggal}T09:00:00+07:00`,
      };
    });

    const resAgenda = await supabase
      .from("agenda_akademik")
      .upsert(agendaPayload, { onConflict: "agenda_id", ignoreDuplicates: true })
      .select("agenda_id");
    if (resAgenda.error) {
      throw new Error(
        `PARTIAL FAILURE: Batch tugas sudah dijalankan, tetapi batch agenda GAGAL (HTTP ${resAgenda.status}): ${resAgenda.error.code} - ${resAgenda.error.message}. Jangan retry otomatis; jalankan preflight terlebih dahulu.`
      );
    }
    console.log(
      `Batch agenda selesai (HTTP ${resAgenda.status}): baru disisipkan=${resAgenda.data?.length ?? 0}, target=${AGENDA_TARGET}`
    );

    const { tugasRows: postTugas, agendaRows: postAgenda } =
      await fetchDeterministicRows(supabase, "Postflight seed");

    const invalidPostTugas = findInvalidRows(postTugas, "tugas_id", tugasIdSet, userId);
    const invalidPostAgenda = findInvalidRows(postAgenda, "agenda_id", agendaIdSet, userId);
    const uniqueTugasCount = new Set(postTugas.map((r) => r.tugas_id)).size;
    const uniqueAgendaCount = new Set(postAgenda.map((r) => r.agenda_id)).size;

    if (
      postTugas.length !== TUGAS_TARGET ||
      uniqueTugasCount !== TUGAS_TARGET ||
      postAgenda.length !== AGENDA_TARGET ||
      uniqueAgendaCount !== AGENDA_TARGET ||
      invalidPostTugas.length > 0 ||
      invalidPostAgenda.length > 0
    ) {
      throw new Error(
        `VERIFICATION FAILED (Postflight seed): tugas=${postTugas.length}/${TUGAS_TARGET} (unik=${uniqueTugasCount}, invalid=${invalidPostTugas.length}), agenda=${postAgenda.length}/${AGENDA_TARGET} (unik=${uniqueAgendaCount}, invalid=${invalidPostAgenda.length}). Kemungkinan ada konflik UUID milik akun lain yang tersembunyi oleh RLS atau data tidak lengkap.`
      );
    }

    console.log(
      `Postflight seed LULUS: tepat ${postTugas.length} tugas dan ${postAgenda.length} agenda terverifikasi milik Akun A dengan marker ${TEST_MARKER}.`
    );
  } catch (err) {
    primaryError = err;
    throw err;
  } finally {
    let signOutFailure = null;
    try {
      const { error: signOutErr } = await supabase.auth.signOut();
      if (signOutErr) {
        signOutFailure = new Error(`signOut gagal: ${signOutErr.message}`);
      } else {
        console.log("signOut terkonfirmasi berhasil.");
      }
    } catch (signOutThrown) {
      signOutFailure =
        signOutThrown instanceof Error
          ? signOutThrown
          : new Error(`signOut gagal: ${String(signOutThrown)}`);
    }

    if (signOutFailure) {
      console.error(`PERINGATAN: ${signOutFailure.message}`);
      if (!primaryError) {
        throw signOutFailure;
      }
    }
  }
}

main().catch((err) => {
  console.error(`GAGAL: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
```

**Cara Menjalankan Aman di Windows PowerShell (`V122-02`, `V122-04` — Tanpa Password Literal & Tanpa Menyimpan Password ke `.env.local`):**
- Pastikan menggunakan **Node.js 20+** (`node -v`). Gunakan `--env-file=.env.local` **hanya** untuk `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (pastikan `.env.local` di direktori `web/` menunjuk Supabase **Staging** dan **tidak** berisi password akun uji).
- Pada Node.js 20+, variabel yang sudah diatur di environment PowerShell (`STAGING_USER_A_EMAIL`, `STAGING_USER_A_PASSWORD`, atau bila perlu override `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`) **tidak dihapus atau ditimpa** oleh `--env-file=.env.local`.
- Password dibaca secara tersembunyi via `Read-Host -AsSecureString` lalu dikonversi eksplisit melalui `System.Net.NetworkCredential` ke `$env:STAGING_USER_A_PASSWORD`. Konversi menjadi plaintext ini **hanya berlangsung sementara di memori proses** selama sesi pengujian berlangsung dan **tidak pernah** dicetak ke konsol maupun ditulis ke berkas.

```powershell
# 1. Masuk ke direktori web/ agar @supabase/supabase-js teresolusi dan cek versi Node.js 20+
Set-Location web
node -v

# 2. (Opsional jika tidak memakai web/.env.local) Set URL & anon key staging di environment PowerShell:
#    $env:NEXT_PUBLIC_SUPABASE_URL = "https://<project-staging>.supabase.co"
#    $env:NEXT_PUBLIC_SUPABASE_ANON_KEY = "<anon-key-staging>"
#    Jika memakai web/.env.local (hanya berisi URL & anon key staging, TANPA password),
#    flag --env-file=.env.local di bawah akan memuat keduanya tanpa menimpa env PowerShell.

# 3. Input email dan password Akun A secara aman (tanpa password literal)
$env:STAGING_USER_A_EMAIL = Read-Host "Email Akun A (staging)"
$secPass = Read-Host "Password Akun A (staging)" -AsSecureString
$env:STAGING_USER_A_PASSWORD = (New-Object System.Net.NetworkCredential("", $secPass)).Password

try {
  # 4. Cek kondisi aktual sebelum seeding (wajib diulang juga bila terjadi timeout)
  node --env-file=.env.local "$env:TEMP\seed-f01-perf01.mjs" preflight

  # 5. Jalankan seeding idempoten + postflight verification (100 tugas & 50 agenda)
  node --env-file=.env.local "$env:TEMP\seed-f01-perf01.mjs" seed

  # --- Lakukan pengujian browser F01-PERF-01 di /matrix dan /kalender ---

  # 6. Jalankan cleanup + post-cleanup verification (0 record uji tersisa)
  node --env-file=.env.local "$env:TEMP\seed-f01-perf01.mjs" cleanup
} finally {
  # 7. Bersihkan SecureString, environment sementara, dan berkas skrip lokal
  Remove-Variable secPass -ErrorAction SilentlyContinue
  Remove-Item Env:STAGING_USER_A_EMAIL, Env:STAGING_USER_A_PASSWORD -ErrorAction SilentlyContinue
  Remove-Item "$env:TEMP\seed-f01-perf01.mjs" -ErrorAction SilentlyContinue
}
```

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-PERF-01` *(Bagian dari `TC-LIVE-08`)* |
| **Requirement** | `NFR-PERF-05`, `NFR-PERF-06`, `FR-TASK-14` |
| **Priority** | `P2` |
| **Objective** | Mengukur waktu render awal dan latensi interaksi (filter, pencarian, drag/pindah kuadran, navigasi kalender) pada browser nyata dengan `100` tugas dan `50` agenda. |
| **Preconditions** | `Akun A` memiliki tepat `100` tugas `[UJI-F01] Beban Tugas 001..100` di `public.tugas` dan `50` agenda `[UJI-F01] Beban Agenda 01..50` di `public.agenda_akademik`; DevTools `Performance` dan `Network` terbuka. |
| **Test Account** | `Akun A` |
| **Test Data** | `100` tugas + `50` agenda berawalan `[UJI-F01]`; kata kunci pencarian `"Beban Tugas 050"`. |
| **Procedure** | 1. **Render `/matrix` (`100` tugas):** Muat `/matrix` dari kondisi tab baru (hard load), rekam di DevTools `Performance` dari awal navigasi sampai 100 kartu tugas tampil stabil.<br>2. **Filter & Pencarian `/matrix`:** Mulai rekaman `Performance`, ketik `"Beban Tugas 050"` pada kotak pencarian, lalu ubah filter status (`active`/`completed`/`all`). Catat waktu respons interaksi (ms).<br>3. **Pindah Kuadran (Drag / Picker):** Pindahkan 1 tugas antar kuadran dan ukur waktu pembaruan UI (optimistic update) di `Performance`.<br>4. **Render & Filter `/kalender` (`50` agenda + `100` tugas):** Muat `/kalender` dan ukur waktu render awal serta pindah bulan / filter mata kuliah. |
| **Expected Result** | 1. Render awal `/matrix` (`100` tugas) **`<= 2000 ms` (`<= 2s`)**.<br>2. Interaksi filter, pencarian, dan drag/pindah kuadran **`<= 100 ms`** tanpa *freeze* UI.<br>3. Render awal `/kalender` (`50` agenda + `100` tugas) **`<= 2000 ms` (`<= 2s`)** dan interaksi filter/navigasi **`<= 100 ms`**. |
| **Evidence** | Screenshot/ekspor metrik DevTools `Performance` (ms) untuk render `/matrix`, filter/drag, dan render/filter `/kalender` + spesifikasi perangkat uji. |
| **Cleanup** | Jalankan `node --env-file=.env.local "$env:TEMP\seed-f01-perf01.mjs" cleanup` dari direktori `web/` (autentikasi `Akun A`, hanya menghapus UUID deterministik `f01c0001-*`/`f01c0002-*` milik `user_id = Akun A` bermarker `[UJI-F01]` beserta `riwayat_aktivitas` terkait, memverifikasi `0` record uji tersisa melalui post-cleanup `SELECT`, dan menjalankan `signOut()` di `finally`), lalu hapus `$secPass`, env sementara, & berkas skrip lokal (§3). |
| **Status** | `NOT RUN` |

### `F01-PERF-02` — Validasi PDF Melebihi `5 MB`, Melebihi `20` Halaman, & PDF Hasil Scan (`TC-LIVE-08`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-PERF-02` *(Bagian dari `TC-LIVE-08`)* |
| **Requirement** | `FR-DOC-02`, `FR-DOC-03`, `FR-DOC-04`, `FR-DOC-05`, `NFR-SEC-07`, `NFR-REL-02` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi perilaku aktual aplikasi dan backend FastAPI (`api/services/pdf_service.py`) terhadap 3 kasus batas PDF: (A) `> 5 MB`, (B) `> 20` halaman, dan (C) PDF hasil scan (`< 100` karakter teks). |
| **Preconditions** | Login `Akun A` di `/ruang-paham`; FastAPI aktif; 3 berkas uji batas siap; DevTools `Network` terbuka. |
| **Test Account** | `Akun A` |
| **Test Data** | `[UJI-F01]-besar-6mb.pdf` (`> 5 MB`), `[UJI-F01]-panjang-25hlm.pdf` (`25` halaman, `<= 5 MB`), `[UJI-F01]-scan-gambar.pdf` (hasil scan tanpa teks). |
| **Procedure** | 1. **Subtes A (`> 5 MB`):** Pilih `[UJI-F01]-besar-6mb.pdf` di composer `/ruang-paham` dan coba kirim. Amati validasi klien (Zod `validatePdfFile`) dan pastikan tidak ada upload berhasil ke Storage (`bucket file_size_limit = 5242880`). *(Opsional uji batas server: jika diuji langsung ke `POST /storage/v1/object/dokumen-pdf/...`, Storage menolak dengan HTTP `413` Payload Too Large / `FILE_TOO_LARGE`).*<br>2. **Subtes B (`> 20` halaman):** Unggah `[UJI-F01]-panjang-25hlm.pdf` (`25` halaman, `<= 5 MB`) dan tunggu sampai selesai diproses. Cek `GET <SUPABASE_URL>/rest/v1/dokumen?select=status_proses,jumlah_halaman&dokumen_id=eq.<doc_25>` dan `GET <SUPABASE_URL>/rest/v1/potongan_dokumen?select=halaman&dokumen_id=eq.<doc_25>&order=halaman.desc&limit=5`.<br>3. **Subtes C (PDF Hasil Scan / `< 100` karakter):** Unggah `[UJI-F01]-scan-gambar.pdf` dan tunggu proses FastAPI selesai. Cek `GET <SUPABASE_URL>/rest/v1/dokumen?select=status_proses,kode_error&dokumen_id=eq.<doc_scan>` dan `GET <SUPABASE_URL>/rest/v1/potongan_dokumen?dokumen_id=eq.<doc_scan>`. |
| **Expected Result** | 1. **Subtes A (`> 5 MB` — `PDF-01`):** Ditolak klien sebelum unggah (`validatePdfFile`) dengan pesan ramah bahasa Indonesia (batas 5 MB) sehingga `0` baris `dokumen` dan `0` file Storage tersimpan; di lapisan Storage, bucket `file_size_limit = 5242880` menolak dengan HTTP `413`. **Jika jalur FastAPI (`prepare_processing()`) tercapai** (mis. uji API langsung), berbeda dari error PDF lain (`INVALID_PDF`/`ENCRYPTED`/`NO_TEXT` yang HTTP `400` `code: "INVALID_PDF"`), FastAPI mengembalikan HTTP **`413 Payload Too Large`** dengan JSON `code: "FILE_TOO_LARGE"`, menghapus objek Storage otomatis (`delete_storage_file`), dan memperbarui DB menjadi **`public.dokumen.status_proses = 'FAILED'`** serta **`public.dokumen.kode_error = 'FILE_TOO_LARGE'`**.<br>2. **Subtes B (`> 20` halaman):** Sesuai `pdf_service.py` (`limit_pages = min(total_pages, MAX_PAGES)` dengan `MAX_PAGES = 20`), validasi sinkron lolos → `POST /api/ai/process` mengembalikan HTTP **`202 Accepted`** (pemrosesan asinkron) → selesai dengan `status_proses = 'READY'`, **`jumlah_halaman = 20`** (terpotong maksimal 20 halaman pertama), dan seluruh `potongan_dokumen.halaman <= 20` (konten halaman `21..25` tidak diekstrak).<br>3. **Subtes C (PDF Scan / `< 100` karakter):** Validasi `validate_and_extract_pages()` berjalan **sinkron** (`total_chars < MIN_EXTRACTED_CHARS = 100`) sehingga **`POST /api/ai/process` langsung mengembalikan HTTP `400 Bad Request`** dengan JSON `code: "INVALID_PDF"` (**bukan** `202 Accepted`), objek Storage dihapus otomatis oleh server (`delete_storage_file`), DB mencatat `status_proses = 'FAILED'` dan **`kode_error = 'NO_TEXT'`**, **`0` chunk** yatim di `potongan_dokumen`, dan UI menampilkan pesan ramah + opsi unggah ulang valid. |
| **Evidence** | Screenshot pesan error `> 5 MB`, respons DB untuk `25` halaman (`jumlah_halaman: 20`, max `halaman: 20`), respons DB untuk PDF scan (`status_proses: FAILED`, `kode_error: NO_TEXT`, `potongan_dokumen: []`), dan screenshot banner UI. |
| **Cleanup** | Hapus `<doc_25>` dan `<doc_scan>` melalui `/ruang-paham` (§3). |
| **Status** | `NOT RUN` |

### `F01-PERF-03` — Retry, Error Handling, & Konflik Proses Dokumen (`TC-LIVE-08`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-PERF-03` *(Bagian dari `TC-LIVE-08`)* |
| **Requirement** | `FR-DOC-11`, `FR-DOC-17`, `FR-UI-02`, `NFR-REL-01`, `NFR-REL-04`, `NFR-NET-07..09` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi penanganan error sementara (provider AI/FastAPI tidak tersedia saat memproses), retry dokumen gagal sementara, penolakan proses paralel (`409`), dan bebas *stack trace*/host internal pada respons error. |
| **Preconditions** | Login `Akun A`; akses kontrol sementara untuk menghentikan/menyalakan layanan AI (`Ollama`/FastAPI) di staging lokal. |
| **Test Account** | `Akun A` |
| **Test Data** | `[UJI-F01]-retry-valid.pdf` (`<= 5 MB`, `<= 5` halaman). |
| **Procedure** | 1. Hentikan sementara layanan Ollama (atau putuskan akses provider AI) sambil FastAPI tetap menyala, lalu unggah `[UJI-F01]-retry-valid.pdf`.<br>2. Amati status dokumen yang gagal sementara (`FAILED` dengan kode error sementara mis. `AI_UNAVAILABLE`/`PROCESSING_ERROR`), periksa body respons API & toast Sonner.<br>3. Nyalakan kembali layanan AI.<br>4. Klik tombol **Coba Lagi** (`retryProcessDocument`, mengirim `POST /api/ai/process` dengan `reprocess: true`) dan pantau hingga `READY`.<br>5. *(Uji konflik paralel `409`)* Saat dokumen berstatus `READY` (atau `PROCESSING`), kirim `POST /api/ai/process` dengan `{"document_id":"<doc_id>","reprocess":false}` melalui *Copy as fetch* sesi `Akun A`. |
| **Expected Result** | 1. Kegagalan sementara tidak membuat aplikasi crash; toast & respons error berbahasa Indonesia non-teknis tanpa *stack trace* atau host internal.<br>2. Setelah layanan AI aktif dan tombol **Coba Lagi** ditekan, dokumen berhasil diproses menjadi **`READY`** dengan `kode_error = null` dan chunk lengkap.<br>3. Permintaan `/api/ai/process` ganda (`reprocess: false`) saat sudah `READY`/`PROCESSING` ditolak dengan HTTP **`409 Conflict`**. |
| **Evidence** | Screenshot error & toast ramah, log respons `409`, hasil DB `status_proses: FAILED` → `READY` setelah retry. |
| **Cleanup** | Hapus `[UJI-F01]-retry-valid.pdf` melalui `/ruang-paham` (§3). |
| **Status** | `NOT RUN` |

### `F01-PERF-04` — Rekomendasi Prioritas & Urutan AI (`FR-AI-02`, `TC-LIVE-08`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-PERF-04` *(Bagian dari `TC-LIVE-08`)* |
| **Requirement** | `FR-AI-02`, `BR-01`, `BR-08`, `BR-15`, `NFR-SEC-18`, `NFR-NET-08` |
| **Priority** | `P2` |
| **Objective** | Memverifikasi fitur rekomendasi prioritas AI (`POST /api/tasks/recommend` → FastAPI `POST /tasks/recommend`) pada `/matrix`: prinsip HITL (tidak memutasi DB sebelum pengguna klik Terapkan), fallback aman saat layanan AI tidak tersedia, dan rate limit `5/menit`. |
| **Preconditions** | Login `Akun A` di `/matrix` dengan `>= 4` tugas aktif `[UJI-F01]` bervariasi tenggat & `estimasi_menit`, plus `1` agenda ujian (`uts`) dekat; FastAPI + AI aktif. |
| **Test Account** | `Akun A` |
| **Test Data** | Payload otomatis dari `AiRecommendDialog` ke `POST /api/tasks/recommend` (`tasks` 1..50, `exams` 0..30, `today`, `timezone: "Asia/Jakarta"`). |
| **Procedure** | 1. Klik tombol **Rekomendasi AI** di `/matrix` untuk membuka `AiRecommendDialog` (`POST /api/tasks/recommend`).<br>2. Sebelum menekan tombol **Terapkan**, periksa `GET <SUPABASE_URL>/rest/v1/tugas?judul=ilike.*UJI-F01*` untuk memastikan belum ada perubahan kuadran di DB (HITL).<br>3. Pilih/terapkan 1 rekomendasi lalu tekan `F5` untuk memastikan perubahan kuadran tersimpan di DB.<br>4. Uji batas laju (`5/menit`): kirim `6` request berturut-turut dalam 1 menit ke `POST /api/tasks/recommend` dan amati respons ke-6.<br>5. *(Uji fallback `NFR-NET-08`)* Matikan provider AI sementara lalu buka kembali Rekomendasi AI; pastikan fallback lokal (`_local_fallback_recommendations` / pesan degradasi aman) berjalan tanpa crash. |
| **Expected Result** | 1. `POST /api/tasks/recommend` mengembalikan HTTP `200` berisi daftar rekomendasi beserta alasan; **`0` mutasi DB** terjadi sebelum tombol Terapkan diklik.<br>2. Setelah klik Terapkan & `F5`, perubahan kuadran tersimpan di `public.tugas`.<br>3. Request ke-6 dalam 1 menit ditolak dengan HTTP **`429 Too Many Requests`** (`NFR-SEC-18`).<br>4. Saat provider AI mati, sistem melakukan fallback deterministik tanpa crash atau stack trace. |
| **Evidence** | Screenshot `AiRecommendDialog`, log Network `POST /api/tasks/recommend` (`200` & `429`), query DB sebelum/sesudah Terapkan, dan bukti fallback. |
| **Cleanup** | Hapus tugas & agenda `[UJI-F01]` + bersihkan `riwayat_aktivitas` (§3). |
| **Status** | `NOT RUN` |

### `F01-PERF-05` — Korpus `5` PDF Nyata: Latensi & Akurasi Ekstraksi Tugas (`TC-LIVE-08`, `FR-AI-01`)

| Field | Isi |
|---|---|
| **Test Case ID** | `F01-PERF-05` *(Bagian dari `TC-LIVE-08`)* |
| **Requirement** | `FR-AI-01`, `NFR-PERF-07`, `NFR-REL-06`, `BR-15` |
| **Priority** | `P2` |
| **Objective** | Mengukur latensi (`median <= 15s`, `P95 <= 30s`) dan akurasi ekstraksi tugas/jadwal (`>= 80%`) terhadap *ground truth* pada korpus `5` PDF nyata, serta memastikan `persisted = false` sebelum HITL. |
| **Preconditions** | Login `Akun A`; FastAPI + provider AI aktif; korpus `5` PDF `[UJI-F01]-korpus-1..5.pdf` sudah diunggah & `READY`, lengkap dengan tabel *ground truth* jumlah dan judul/tenggat item pada tiap PDF. |
| **Test Account** | `Akun A` |
| **Test Data** | `5` PDF teranotasi (`[UJI-F01]-korpus-1..5.pdf`). |
| **Procedure** | 1. Untuk setiap PDF ke-`1..5`, klik aksi **Ekstrak Tugas** (`POST /api/ai/extract-tasks/<document_id>`).<br>2. Catat durasi request (detik) dari DevTools `Network` untuk masing-masing dari `5` PDF.<br>3. Periksa field respons JSON `persisted` dan pastikan `0` baris baru tertulis di `public.tugas` sebelum pengguna klik **Simpan semua**.<br>4. Bandingkan seluruh item yang diekstrak terhadap *ground truth*: hitung `True Positive` (item cocok judul/makna & tenggat bila ada), `False Negative` (terlewat), `False Positive` (halusinasi), lalu hitung persentase akurasi agregat (`TP / Total Ground Truth × 100%`).<br>5. Hitung `median` (nilai ke-3 dari 5 durasi terurut) dan `max`/`P95` (nilai ke-5 dari 5 durasi terurut). |
| **Expected Result** | 1. `persisted = false` pada seluruh 5 respons dan `0` tugas masuk DB sebelum konfirmasi HITL.<br>2. Latensi ekstraksi **`median <= 15s`** dan **`P95 <= 30s`**.<br>3. Akurasi ekstraksi terhadap *ground truth* **`>= 80%`** tanpa sitasi/halaman palsu. |
| **Evidence** | Lembar *ground truth* + tabel hasil ekstraksi 5 PDF + durasi mentah + perhitungan akurasi (`%`) + screenshot Network `POST /api/ai/extract-tasks/<id>`. |
| **Cleanup** | Klik **Batal** pada draft yang tidak disimpan; hapus 5 PDF korpus di `/ruang-paham` + bersihkan `riwayat_aktivitas` (§3). |
| **Status** | `NOT RUN` |

---

## 3. Prosedur Cleanup Pack C

1. Jalankan mode `cleanup` pada skrip seeding staging dari direktori `web/` (`node --env-file=.env.local "$env:TEMP\seed-f01-perf01.mjs" cleanup`, autentikasi `Akun A`, menghapus hanya UUID deterministik `[UJI-F01]` milik `Akun A` dan `riwayat_aktivitas`, memverifikasi `0` record uji tersisa via post-cleanup `SELECT`, serta menjalankan `signOut()`), lalu hapus variabel `$secPass`, env sementara, dan berkas skrip lokal.
2. Hapus seluruh PDF uji (`[UJI-F01]-*.pdf`) melalui `/ruang-paham` (menghapus objek Storage dulu sebelum baris DB).
3. Bersihkan seluruh log `[UJI-F01]` pada `public.riwayat_aktivitas` memakai sesi `Akun A` (`GET` lalu `DELETE` by `aktivitas_id`).
4. Verifikasi `/matrix`, `/kalender`, dan `/ruang-paham` bebas data `[UJI-F01]` setelah `F5`.
