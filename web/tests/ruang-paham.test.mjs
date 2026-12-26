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
  buildOAuthCallbackUrl,
  deleteAccountSchema,
  loginSchema,
  registerSchema,
  resolveSafeRedirectPath,
} from "../lib/schemas/auth.ts";
import {
  getNormalizedTaskStatus,
  moveTaskInList,
  taskFormSchema,
} from "../lib/schemas/matrix.ts";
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
