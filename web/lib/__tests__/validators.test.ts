import { describe, expect, it } from "vitest";
import {
  evaluatePasswordRules,
  getPasswordStrength,
  isPasswordValid,
  validateEmail,
  validateFullName,
  validatePasswordMatch,
  validateRequiredPassword,
} from "@/lib/validators";

describe("auth validators", () => {
  it("memvalidasi format email", () => {
    expect(validateEmail("")).toBe("Email wajib diisi.");
    expect(validateEmail("tidak-valid")).toBe("Format email tidak valid.");
    expect(validateEmail("mahasiswa@kampus.ac.id")).toBeNull();
  });

  it("memvalidasi nama lengkap", () => {
    expect(validateFullName("")).toBe("Nama lengkap wajib diisi.");
    expect(validateFullName("A")).toBe("Nama lengkap minimal 2 karakter.");
    expect(validateFullName("Budi Santoso")).toBeNull();
  });

  it("memvalidasi password wajib diisi", () => {
    expect(validateRequiredPassword("")).toBe("Password wajib diisi.");
    expect(validateRequiredPassword("rahasia")).toBeNull();
  });

  it("mengevaluasi 4 aturan kekuatan password secara akurat", () => {
    const weakRules = evaluatePasswordRules("abc");
    expect(weakRules.filter((rule) => rule.passed)).toHaveLength(1);
    expect(isPasswordValid("abc")).toBe(false);
    expect(getPasswordStrength("abc").level).toBe("lemah");

    expect(isPasswordValid("Password1")).toBe(true);
    expect(getPasswordStrength("Password1").level).toBe("kuat");
  });

  it("memvalidasi kesesuaian konfirmasi password", () => {
    expect(validatePasswordMatch("Password1", "")).toBe(
      "Konfirmasi password wajib diisi."
    );
    expect(validatePasswordMatch("Password1", "Password2")).toBe(
      "Password tidak sama"
    );
    expect(validatePasswordMatch("Password1", "Password1")).toBeNull();
  });
});
