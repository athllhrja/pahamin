export interface PasswordRuleCheck {
  id: "minLength" | "uppercase" | "lowercase" | "number";
  label: string;
  passed: boolean;
}

export type PasswordStrengthLevel = "lemah" | "sedang" | "kuat";

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  label: string;
  score: number;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return "Email wajib diisi.";
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return "Format email tidak valid.";
  }
  return null;
}

export function validateFullName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return "Nama lengkap wajib diisi.";
  }
  if (trimmed.length < 2) {
    return "Nama lengkap minimal 2 karakter.";
  }
  if (trimmed.length > 100) {
    return "Nama lengkap maksimal 100 karakter.";
  }
  return null;
}

export function validateRequiredPassword(password: string): string | null {
  if (!password) {
    return "Password wajib diisi.";
  }
  return null;
}

export function evaluatePasswordRules(password: string): PasswordRuleCheck[] {
  return [
    {
      id: "minLength",
      label: "Minimal 8 karakter",
      passed: password.length >= 8,
    },
    {
      id: "uppercase",
      label: "Mengandung huruf besar (A-Z)",
      passed: /[A-Z]/.test(password),
    },
    {
      id: "lowercase",
      label: "Mengandung huruf kecil (a-z)",
      passed: /[a-z]/.test(password),
    },
    {
      id: "number",
      label: "Mengandung angka (0-9)",
      passed: /[0-9]/.test(password),
    },
  ];
}

export function isPasswordValid(password: string): boolean {
  return evaluatePasswordRules(password).every((rule) => rule.passed);
}

export function getPasswordStrength(password: string): PasswordStrengthResult {
  const rules = evaluatePasswordRules(password);
  const passedCount = rules.filter((rule) => rule.passed).length;

  if (passedCount <= 1 || password.length < 6) {
    return { level: "lemah", label: "Lemah", score: passedCount };
  }
  if (passedCount <= 3) {
    return { level: "sedang", label: "Sedang", score: passedCount };
  }
  return { level: "kuat", label: "Kuat", score: passedCount };
}

export function validatePasswordMatch(
  password: string,
  confirmPassword: string
): string | null {
  if (!confirmPassword) {
    return "Konfirmasi password wajib diisi.";
  }
  if (password !== confirmPassword) {
    return "Password tidak sama";
  }
  return null;
}
