import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACKED_KEYS = 1000;

interface AttemptRecord {
  count: number;
  resetAt: number;
}

const globalLimiter = globalThis as unknown as {
  __pahaminAdminLoginAttempts?: Map<string, AttemptRecord>;
};

const attempts =
  globalLimiter.__pahaminAdminLoginAttempts ??
  (globalLimiter.__pahaminAdminLoginAttempts = new Map<string, AttemptRecord>());

function pruneExpired(now: number): void {
  for (const [key, record] of attempts.entries()) {
    if (record.resetAt <= now) {
      attempts.delete(key);
    }
  }
}

export function isAdminLoginRateLimited(clientKey: string): boolean {
  const now = Date.now();
  pruneExpired(now);
  const record = attempts.get(clientKey);
  if (!record || record.resetAt <= now) {
    return false;
  }
  return record.count >= MAX_FAILED_ATTEMPTS;
}

export function recordAdminLoginFailure(clientKey: string): void {
  const now = Date.now();
  pruneExpired(now);
  const existing = attempts.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    if (!existing && attempts.size >= MAX_TRACKED_KEYS) {
      const oldestKey = attempts.keys().next().value;
      if (oldestKey !== undefined) {
        attempts.delete(oldestKey);
      }
    }
    attempts.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  existing.count += 1;
}

export function clearAdminLoginFailures(clientKey: string): void {
  attempts.delete(clientKey);
}

export function timingSafeSecretEqual(input: string, expected: string): boolean {
  const left = createHash("sha256").update(input, "utf8").digest();
  const right = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(left, right);
}
