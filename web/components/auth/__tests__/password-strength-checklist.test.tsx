import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PasswordStrengthChecklist } from "@/components/auth/PasswordStrengthChecklist";

describe("PasswordStrengthChecklist", () => {
  it("tidak merender indikator kekuatan saat password masih kosong", () => {
    const html = renderToStaticMarkup(<PasswordStrengthChecklist password="" />);
    expect(html).toBe("");
  });

  it("merender indikator kekuatan dan checklist setelah password mulai diisi", () => {
    const html = renderToStaticMarkup(<PasswordStrengthChecklist password="a" />);
    expect(html).toContain("Kekuatan password");
    expect(html).toContain("Lemah");
    expect(html).toContain("Minimal 8 karakter");
  });
});
