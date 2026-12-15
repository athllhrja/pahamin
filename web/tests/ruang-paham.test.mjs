import assert from "node:assert/strict";
import test from "node:test";
import {
  mapDocumentErrorCode,
  normalizeDocumentStatus,
  parseSavedSummary,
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

test("chatRequestSchema validates UUID and trimmed question length", () => {
  const validId = "550e8400-e29b-41d4-a716-446655440000";
  const parsed = chatRequestSchema.safeParse({
    document_id: validId,
    question: "  Apa itu pgvector?  ",
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.question, "Apa itu pgvector?");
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
