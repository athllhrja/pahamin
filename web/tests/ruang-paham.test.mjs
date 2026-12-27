import assert from "node:assert/strict";
import test from "node:test";
import {
  mapDocumentErrorCode,
  normalizeDocumentStatus,
  parseSavedSummary,
  sendChatQuestion,
} from "../lib/ai/client.ts";
import {
  resolveExpectedOrigin,
  validateCsrfRequestHeaders,
} from "../lib/ai/csrf.ts";
import {
  chatRequestSchema,
  processDocumentSchema,
  summaryRequestSchema,
} from "../lib/schemas/ruang-paham.ts";
import {
  POST_LOGIN_NEW_SESSION_PATH,
  buildOAuthCallbackUrl,
  deleteAccountSchema,
  loginSchema,
  registerSchema,
  resolvePostAuthDestination,
  resolveSafeRedirectPath,
} from "../lib/schemas/auth.ts";
import {
  computeNextRecurrenceDeadline,
  getNormalizedTaskStatus,
  hasUnmetPrerequisite,
  isValidEstimasiMenit,
  moveTaskInList,
  taskFormSchema,
  wouldCreateDependencyCycle,
} from "../lib/schemas/matrix.ts";
import {
  agendaSchema,
  computeWeeklyWorkload,
  detectCalendarWorkloadWarnings,
} from "../lib/schemas/calendar.ts";
import {
  buildPortableCsvExport,
  buildPortableJsonExport,
} from "../lib/activity/export-user-data.ts";
import { courseSchema, semesterSchema } from "../lib/schemas/academic.ts";
import { profileSchema } from "../lib/schemas/profile.ts";
import {
  DEFAULT_PREFERENCES,
  feedbackSchema,
  parseUserPreferences,
} from "../lib/schemas/settings.ts";

test("chatRequestSchema validates UUID and trimmed question length", () => {
  const validId = "550e8400-e29b-41d4-a716-446655440000";
  const parsed = chatRequestSchema.safeParse({
    document_id: validId,
    question: "  Apa itu pgvector?  ",
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.question, "Apa itu pgvector?");
    assert.equal(parsed.data.style, "santai");
  }

  assert.equal(
    chatRequestSchema.safeParse({ document_id: "bukan-uuid", question: "Hai" })
      .success,
    false
  );
  assert.equal(
    chatRequestSchema.safeParse({ document_id: validId, question: "   " })
      .success,
    false
  );
  assert.equal(
    chatRequestSchema.safeParse({
      document_id: validId,
      question: "a".repeat(1001),
    }).success,
    false
  );
  assert.equal(chatRequestSchema.safeParse({
    document_id: validId, question: "Hai", style: "invalid",
  }).success, false);
});

test("sendChatQuestion forwards all three explanation styles", async (t) => {
  const documentId = "550e8400-e29b-41d4-a716-446655440000";
  const fetchMock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ status: "success", answer: "Jawaban", sources: [] })
  );
  for (const style of ["santai", "analogi", "step-by-step"]) {
    await sendChatQuestion(documentId, "Apa itu RPC?", style);
    const [path, options] = fetchMock.mock.calls.at(-1).arguments;
    assert.equal(path, "/api/ai/chat");
    assert.deepEqual(JSON.parse(options.body), {
      document_id: documentId, question: "Apa itu RPC?", style,
    });
    assert.equal(chatRequestSchema.parse(JSON.parse(options.body)).style, style);
  }
});

test("processDocumentSchema and summaryRequestSchema enforce strict contracts", () => {
  const validId = "550e8400-e29b-41d4-a716-446655440000";
  assert.equal(
    processDocumentSchema.safeParse({ document_id: validId }).success,
    true
  );
  assert.equal(
    processDocumentSchema.safeParse({ document_id: "123" }).success,
    false
  );

  const emptySummary = summaryRequestSchema.safeParse({});
  assert.equal(emptySummary.success, true);
  if (emptySummary.success) {
    assert.equal(emptySummary.data.regenerate, false);
  }
});

test("CSRF validation enforces same-origin and JSON content type", () => {
  const expectedOrigin = resolveExpectedOrigin({
    host: "127.0.0.1:3000",
    fallbackOrigin: "http://127.0.0.1:3000",
    fallbackProtocol: "http:",
  });
  assert.equal(expectedOrigin, "http://127.0.0.1:3000");

  assert.equal(
    validateCsrfRequestHeaders({
      contentType: "application/json",
      origin: "http://127.0.0.1:3000",
      expectedOrigin,
    }),
    true
  );
  assert.equal(
    validateCsrfRequestHeaders({
      contentType: "text/plain",
      origin: "http://127.0.0.1:3000",
      expectedOrigin,
    }),
    false
  );
  assert.equal(
    validateCsrfRequestHeaders({
      contentType: "application/json",
      origin: "http://evil.example",
      expectedOrigin,
    }),
    false
  );
  assert.equal(
    validateCsrfRequestHeaders({
      contentType: "application/json",
      origin: null,
      expectedOrigin,
    }),
    false
  );
});

test("client helpers parse saved summary and map status/error codes", () => {
  assert.equal(normalizeDocumentStatus("READY"), "READY");
  assert.equal(normalizeDocumentStatus("UNKNOWN"), "PENDING");
  assert.match(mapDocumentErrorCode("NO_TEXT"), /hasil pindai/i);
  assert.match(mapDocumentErrorCode("INVALID_PDF"), /rusak/i);
  assert.match(mapDocumentErrorCode("FILE_REUPLOAD_REQUIRED"), /unggah ulang/i);
  assert.match(mapDocumentErrorCode("EMBED_PROVIDER_MISMATCH"), /indeks ulang/i);

  const summary = parseSavedSummary(
    JSON.stringify({ summary: "Ringkasan", key_points: ["Satu", "Dua"] }),
    "2026-12-10T10:00:00Z"
  );
  assert.deepEqual(summary, {
    summary: "Ringkasan",
    key_points: ["Satu", "Dua"],
    generated_at: "2026-12-10T10:00:00Z",
    cached: true,
  });
  assert.equal(parseSavedSummary("{invalid"), null);
});

test("auth schema enforces 8-char password and safe redirect path", () => {
  assert.equal(
    loginSchema.safeParse({ email: "a@b.id", password: "1234567" }).success,
    false
  );
  assert.equal(
    loginSchema.safeParse({ email: "a@b.id", password: "12345678" }).success,
    true
  );
  assert.equal(
    registerSchema.safeParse({
      fullName: "Mahasiswa Uji",
      email: "a@b.id",
      password: "password1",
    }).success,
    false
  );
  assert.equal(
    registerSchema.safeParse({
      fullName: "Mahasiswa Uji",
      email: "a@b.id",
      password: "Password1",
    }).success,
    true
  );
  assert.equal(deleteAccountSchema.safeParse({ confirmation: "hapus akun" }).success, false);
  assert.equal(deleteAccountSchema.safeParse({ confirmation: "HAPUS AKUN" }).success, true);

  assert.equal(resolveSafeRedirectPath("/matrix"), "/matrix");
  assert.equal(resolveSafeRedirectPath("//evil.example"), "/ruang-paham");
  assert.equal(resolveSafeRedirectPath("/\\evil.example"), "/ruang-paham");
  assert.equal(resolveSafeRedirectPath("https://evil.example"), "/ruang-paham");
  assert.equal(resolveSafeRedirectPath(null), "/ruang-paham");
  assert.equal(resolvePostAuthDestination(null), POST_LOGIN_NEW_SESSION_PATH);
  assert.equal(resolvePostAuthDestination("/ruang-paham"), POST_LOGIN_NEW_SESSION_PATH);
  assert.equal(
    resolvePostAuthDestination("/ruang-paham?doc=abc"),
    "/ruang-paham?doc=abc"
  );
  assert.equal(resolvePostAuthDestination("/matrix"), "/matrix");
  assert.equal(
    resolvePostAuthDestination("//evil.example"),
    POST_LOGIN_NEW_SESSION_PATH
  );
  assert.equal(
    buildOAuthCallbackUrl("http://127.0.0.1:3000", null),
    "http://127.0.0.1:3000/auth/callback"
  );
  assert.equal(
    buildOAuthCallbackUrl("http://127.0.0.1:3000", "/matrix"),
    "http://127.0.0.1:3000/auth/callback?next=%2Fmatrix"
  );
  assert.equal(
    buildOAuthCallbackUrl("http://127.0.0.1:3000", "//evil.example"),
    "http://127.0.0.1:3000/auth/callback"
  );
});

test("profileSchema enforces bounds and phone format", () => {
  const valid = profileSchema.safeParse({
    fullName: "Andi Tester",
    username: "andi_t",
    phone: "+62 812-3456-7890",
    bio: "Mahasiswa Informatika.",
    institution: "Telkom University",
    major: "Informatika",
    semester: "Semester 5",
    city: "Surabaya",
  });
  assert.equal(valid.success, true);

  assert.equal(
    profileSchema.safeParse({
      fullName: "Andi",
      username: "andi",
      phone: "abc!@#",
      bio: "",
      institution: "",
      major: "",
      semester: "",
      city: "",
    }).success,
    false
  );
  assert.equal(
    profileSchema.safeParse({
      fullName: "Andi",
      username: "andi",
      phone: "",
      bio: "x".repeat(121),
      institution: "",
      major: "",
      semester: "",
      city: "",
    }).success,
    false
  );
});

test("matrix task schema and BR-01 move helper enforce limits and alignment", () => {
  assert.equal(
    taskFormSchema.safeParse({ judul: "   ", mendesak: true, penting: true })
      .success,
    false
  );
  assert.equal(
    taskFormSchema.safeParse({
      judul: "x".repeat(151),
      mendesak: true,
      penting: true,
    }).success,
    false
  );
  const validTask = taskFormSchema.safeParse({
    judul: "  Kerjakan laporan  ",
    mendesak: false,
    penting: true,
  });
  assert.equal(validTask.success, true);
  if (validTask.success) {
    assert.equal(validTask.data.judul, "Kerjakan laporan");
  }

  const initial = [
    { id: "t1", judul: "Tugas 1", mendesak: true, penting: true, selesai: false, posisi: 0 },
    { id: "t2", judul: "Tugas 2", mendesak: false, penting: true, selesai: false, posisi: 0 },
  ];
  const moved = moveTaskInList(initial, "t1", "DECIDE", 1);
  assert.ok(moved);
  assert.equal(moved.movedTask.mendesak, false);
  assert.equal(moved.movedTask.penting, true);
  assert.equal(moved.movedTask.posisi, 1);
  assert.deepEqual(
    moved.reorderedQuadrantUpdates.map((u) => u.tugas_id),
    ["t2", "t1"]
  );
});

test("settings preference parser and feedback schema enforce contracts", () => {
  assert.deepEqual(parseUserPreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(parseUserPreferences({ theme: "dark", textSize: "large" }), {
    theme: "dark",
    textSize: "large",
    language: "id",
    taskReminder: true,
    streakNotification: true,
  });

  assert.equal(
    feedbackSchema.safeParse({ jenis: "bug", isi: "Tombol simpan tidak aktif saat koneksi lambat" }).success,
    true
  );
  assert.equal(
    feedbackSchema.safeParse({ jenis: "feedback", isi: "abc" }).success,
    false
  );
  assert.equal(
    feedbackSchema.safeParse({ jenis: "bug", isi: "a".repeat(2001) }).success,
    false
  );
});

test("academic schemas enforce BR-05 inverted date guard and course validation", () => {
  const inverted = semesterSchema.safeParse({
    nama: "Semester Ganjil 2026",
    tanggalMulai: "2026-09-01",
    tanggalSelesai: "2026-08-15",
    aktif: true,
  });
  assert.equal(inverted.success, false);

  const sameDay = semesterSchema.safeParse({
    nama: "Semester Ganjil 2026",
    tanggalMulai: "2026-09-01",
    tanggalSelesai: "2026-09-01",
    aktif: true,
  });
  assert.equal(sameDay.success, false);

  const validSem = semesterSchema.safeParse({
    nama: "  Ganjil 2026/2027  ",
    tanggalMulai: "2026-09-01",
    tanggalSelesai: "2027-01-30",
    aktif: true,
  });
  assert.equal(validSem.success, true);

  assert.equal(
    courseSchema.safeParse({
      nama: "Basis Data Lanjut",
      kode: "IF301",
      semesterId: "550e8400-e29b-41d4-a716-446655440000",
      warna: "#2563EB",
      ikon: "code",
    }).success,
    true
  );
  const withoutSemester = courseSchema.safeParse({
    nama: "impal",
    kode: "IF-0403",
    semesterId: null,
    warna: "#2563EB",
    ikon: "code",
  });
  assert.equal(withoutSemester.success, true);
  if (withoutSemester.success) {
    assert.equal(withoutSemester.data.semesterId, null);
    assert.equal(withoutSemester.data.kode, "IF-0403");
  }

  const allNullableCourse = courseSchema.safeParse({
    nama: "impal",
    kode: null,
    semesterId: null,
    warna: "#2563EB",
    ikon: "book",
  });
  assert.equal(allNullableCourse.success, true);
  if (allNullableCourse.success) {
    assert.equal(allNullableCourse.data.kode, null);
    assert.equal(allNullableCourse.data.semesterId, null);
  }

  const emptyCourseFields = courseSchema.safeParse({
    nama: "impal",
    kode: "",
    semesterId: "",
    warna: "#059669",
    ikon: "book",
  });
  assert.equal(emptyCourseFields.success, true);
  if (emptyCourseFields.success) {
    assert.equal(emptyCourseFields.data.kode, null);
    assert.equal(emptyCourseFields.data.semesterId, null);
  }

  assert.equal(
    courseSchema.safeParse({
      nama: "Basis Data Lanjut",
      kode: "",
      semesterId: "bukan-uuid",
      warna: "#2563EB",
      ikon: "code",
    }).success,
    false
  );
});

test("task lifecycle normalization and NFR-PERF-06 100-task scale stay under 100ms", () => {
  assert.equal(
    getNormalizedTaskStatus({
      id: "1",
      judul: "A",
      mendesak: true,
      penting: true,
      selesai: true,
      posisi: 0,
    }),
    "DONE"
  );
  assert.equal(
    getNormalizedTaskStatus({
      id: "2",
      judul: "B",
      mendesak: true,
      penting: true,
      selesai: false,
      status: "ARCHIVED",
      posisi: 0,
    }),
    "ARCHIVED"
  );

  const scaleTasks = Array.from({ length: 100 }, (_, i) => ({
    id: `task-${i}`,
    judul: `Tugas Akademik ${i}`,
    mendesak: i % 2 === 0,
    penting: i % 4 < 2,
    selesai: false,
    status: i % 5 === 0 ? "IN_PROGRESS" : "TODO",
    posisi: i,
  }));

  const start = performance.now();
  const moved = moveTaskInList(scaleTasks, "task-0", "DECIDE", 5);
  const elapsedMs = performance.now() - start;

  assert.ok(moved);
  assert.equal(moved.nextTasks.length, 100);
  assert.ok(elapsedMs < 100, `Expected <100ms for 100 tasks, got ${elapsedMs.toFixed(2)}ms`);
});

test("P2 task dependency cycle guard, recurrence dates, and estimasi BVA (FR-TASK-19/20)", () => {
  const tasks = [
    { id: "a", judul: "A", mendesak: true, penting: true, selesai: false, posisi: 0, prasyaratTugasId: null },
    { id: "b", judul: "B", mendesak: true, penting: true, selesai: false, posisi: 1, prasyaratTugasId: "a" },
    { id: "c", judul: "C", mendesak: true, penting: true, selesai: false, posisi: 2, prasyaratTugasId: "b" },
  ];
  assert.equal(wouldCreateDependencyCycle(tasks, "a", "a"), true);
  assert.equal(wouldCreateDependencyCycle(tasks, "a", "b"), true);
  assert.equal(wouldCreateDependencyCycle(tasks, "a", "c"), true);
  assert.equal(wouldCreateDependencyCycle(tasks, "c", "a"), false);

  assert.equal(hasUnmetPrerequisite(tasks, "b").blocked, true);
  assert.equal(hasUnmetPrerequisite(tasks, "a").blocked, false);

  assert.equal(computeNextRecurrenceDeadline("2026-10-12", { frekuensi: "mingguan", interval: 1 }, "2026-10-12"), "2026-10-19");
  assert.equal(computeNextRecurrenceDeadline("2026-01-31", { frekuensi: "bulanan", interval: 1 }, "2026-01-31"), "2026-02-28");
  assert.equal(computeNextRecurrenceDeadline("2024-01-31", { frekuensi: "bulanan", interval: 1 }, "2024-01-31"), "2024-02-29");

  assert.equal(isValidEstimasiMenit(null), true);
  assert.equal(isValidEstimasiMenit(4), false);
  assert.equal(isValidEstimasiMenit(5), true);
  assert.equal(isValidEstimasiMenit(1440), true);
  assert.equal(isValidEstimasiMenit(1441), false);
});

test("P2 academic calendar DT-06 workload warnings & NFR-PERF-06 100-task scale (<100ms)", () => {
  assert.equal(
    agendaSchema.safeParse({
      judul: "UTS Aljabar",
      jenis: "uts",
      matkulId: "",
      mulaiPada: "2026-10-15T10:00:00+07:00",
      selesaiPada: "2026-10-15T09:00:00+07:00",
    }).success,
    false
  );

  const scaleTasks = Array.from({ length: 100 }, (_, i) => ({
    id: `t-${i}`,
    judul: `Tugas ${i}`,
    mendesak: i % 2 === 0,
    penting: true,
    selesai: false,
    status: "TODO",
    posisi: i,
    tenggat: i < 3 ? "2026-10-14" : `2026-11-${String((i % 25) + 1).padStart(2, "0")}`,
    estimasiMenit: 60,
  }));
  const scaleAgendas = Array.from({ length: 50 }, (_, i) => ({
    id: `ag-${i}`,
    matkulId: null,
    judul: i === 0 ? "UTS Basis Data" : `Kuliah ${i}`,
    jenis: i === 0 ? "uts" : "kuliah",
    mulaiPada: i === 0 ? "2026-10-15T09:00:00+07:00" : `2026-11-${String((i % 25) + 1).padStart(2, "0")}T08:00:00+07:00`,
    selesaiPada: i === 0 ? "2026-10-15T11:00:00+07:00" : `2026-11-${String((i % 25) + 1).padStart(2, "0")}T10:00:00+07:00`,
  }));

  const start = performance.now();
  const warnings = detectCalendarWorkloadWarnings({ tasks: scaleTasks, agendas: scaleAgendas });
  const elapsedMs = performance.now() - start;

  const warning = warnings.get("2026-10-14");
  assert.ok(warning);
  assert.equal(warning.dense, true);
  assert.equal(warning.examConflict, true);
  assert.equal(warning.label, "Padat & Dekat Ujian (3 tugas)");
  assert.ok(elapsedMs < 100, `Expected <100ms, got ${elapsedMs.toFixed(2)}ms`);

  const weekly = computeWeeklyWorkload({
    tasks: scaleTasks,
    agendas: scaleAgendas,
    now: new Date("2026-10-12T08:00:00+07:00"),
  });
  assert.equal(weekly.activeTasksInWindow, 3);
  assert.equal(weekly.nearExamWarning, true);
  assert.equal(weekly.overloadWarning, true);
});

test("P2 portable export JSON & CSV exclude embeddings/tokens and complete under 5s (NFR-PRV-05)", () => {
  const bundle = {
    exportedAt: "2026-10-12T08:00:00.000Z",
    app: "PahaMIn",
    user: { email: "mhs@pahamin.id", displayName: "Budi" },
    semesters: [{ id: "s1", nama: "Ganjil 2026", tanggalMulai: "2026-09-01", tanggalSelesai: "2027-01-30", aktif: true }],
    courses: [{ id: "c1", semesterId: "s1", kode: "IF301", nama: "Basis Data" }],
    tasks: Array.from({ length: 100 }, (_, i) => ({
      id: `task-${i}`,
      judul: `Tugas "${i}", Bab 1`,
      kuadran: "DO",
      status: "TODO",
      selesai: false,
      tenggat: "2026-10-15",
      estimasiMenit: 45,
      aturanUlang: null,
      prasyaratTugasId: null,
      matkulId: "c1",
    })),
    agendas: [{ id: "a1", matkulId: "c1", judul: "UTS Basis Data", jenis: "uts", mulaiPada: "2026-10-16T08:00:00+07:00", selesaiPada: "2026-10-16T10:00:00+07:00" }],
    documents: Array.from({ length: 10 }, (_, i) => ({
      id: `d-${i}`,
      namaFile: `modul-${i}.pdf`,
      kategori: "materi",
      statusProses: "READY",
      jumlahHalaman: 10,
      versi: 1,
      ringkasan: "Ringkasan materi",
      diarsipkan: false,
      dibuatPada: "2026-10-01T08:00:00.000Z",
    })),
    activities: [{ id: "act-1", aksi: "buat_tugas", entitasJenis: "tugas", entitasId: "task-0", ringkasan: "Menambah tugas", dibuatPada: "2026-10-12T08:00:00.000Z" }],
  };

  const start = performance.now();
  const jsonText = buildPortableJsonExport(bundle);
  const csvText = buildPortableCsvExport(bundle);
  const elapsedMs = performance.now() - start;

  assert.ok(elapsedMs < 5000, `Expected <5000ms export, got ${elapsedMs.toFixed(2)}ms`);
  assert.ok(jsonText.includes('"namaFile": "modul-0.pdf"'));
  assert.ok(csvText.includes('"Tugas ""0"", Bab 1"'));
  assert.equal(jsonText.includes("potongan_dokumen"), false);
  assert.equal(jsonText.includes("embedding"), false);
  assert.equal(jsonText.includes("access_token"), false);
});
