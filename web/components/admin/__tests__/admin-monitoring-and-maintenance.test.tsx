import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdminMonitoringSection } from "@/components/admin/AdminMonitoring";
import { MaintenancePanel } from "@/components/admin/MaintenancePanel";

describe("Admin monitoring & maintenance UI", () => {
  it("merender metrik monitoring AI, RAG, dan kegagalan PDF secara lengkap", async () => {
    const htmlWithData = renderToStaticMarkup(
      await AdminMonitoringSection({
        monitoring: {
          pdfErrors: [{ kode: "NO_TEXT", jumlah: 2 }],
          totalChat: 20,
          insufficientChat: 4,
          totalUkuranPdf: 2_097_152,
          totalPotongan: 35,
        },
        isDemo: true,
      })
    );

    expect(htmlWithData).toContain("Layanan AI");
    expect(htmlWithData).toContain("20%");
    expect(htmlWithData).toContain("NO_TEXT");
    expect(htmlWithData).toContain("2.00 MB");
    expect(htmlWithData).not.toContain("Layanan AI (Ollama)");

    const htmlEmpty = renderToStaticMarkup(
      await AdminMonitoringSection({ monitoring: null, isDemo: true })
    );
    expect(htmlEmpty).toContain("Data monitoring belum tersedia");
  });

  it("merender panel pemeliharaan beserta pratinjau pesan dan switch status", () => {
    const html = renderToStaticMarkup(
      <MaintenancePanel
        initial={{
          aktif: true,
          pesan: "Pemeliharaan basis data sedang berlangsung.",
        }}
      />
    );

    expect(html).toContain('aria-checked="true"');
    expect(html).toContain("Aktif");
    expect(html).toContain("Pemeliharaan basis data sedang berlangsung.");
  });
});
