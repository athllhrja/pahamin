import { AppError, ERROR_MESSAGES, type ErrorCode } from "@backend/errors";
import type { AuthInput, TaskInput } from "@backend/schemas";
import type { DocumentRow, TaskRow } from "@backend/types/database";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, { ...options, credentials: "same-origin", cache: "no-store" });
  const body = await response.json();
  if (!response.ok) {
    const code: ErrorCode = typeof body.code === "string" && Object.hasOwn(ERROR_MESSAGES, body.code)
      ? body.code : "UPSTREAM_UNAVAILABLE";
    throw new AppError(code, response.status);
  }
  return body.data as T;
}

function jsonBody(input: unknown): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) };
}

export function login(input: AuthInput) {
  return request<{ id: string; email: string }>("/api/auth/login", jsonBody(input));
}

export function logout() {
  return request<null>("/api/auth/logout", { method: "POST" });
}

export function listTasks() {
  return request<TaskRow[]>("/api/tasks");
}

export function createTask(input: TaskInput) {
  return request<TaskRow>("/api/tasks", jsonBody(input));
}

export function listDocuments() {
  return request<DocumentRow[]>("/api/documents");
}

export function uploadDocument(file: File) {
  const body = new FormData();
  body.append("file", file);
  return request<DocumentRow>("/api/documents", { method: "POST", body });
}
