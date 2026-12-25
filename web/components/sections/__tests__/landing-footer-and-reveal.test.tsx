import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CtaSection } from "@/components/sections/CtaSection";
import { FeatureCards } from "@/components/sections/FeatureCards";
import { FeatureShowcase } from "@/components/sections/FeatureShowcase";
import { Hero } from "@/components/sections/Hero";
import { HeroVisual } from "@/components/sections/HeroVisual";
import { LandingFooter } from "@/components/sections/LandingFooter";

describe("Landing page sections and footer", () => {
  it("merender footer hanya dengan kredit Karya oleh Tim Intercorp tanpa nama anggota", () => {
    const html = renderToStaticMarkup(<LandingFooter />);

    expect(html).toContain("Karya oleh Tim");
    expect(html).toContain("Intercorp");
    expect(html).not.toContain("1030724");
    expect(html).not.toContain("Calvin");
    expect(html).not.toContain("Krisna");
    expect(html).not.toContain("Ibrahimovich");
    expect(html).not.toContain("Athallah");
  });

  it("merender animasi masuk dan scroll reveal serta bayangan kartu sesuai referensi", () => {
    const html = renderToStaticMarkup(
      <>
        <Hero />
        <HeroVisual />
        <FeatureCards />
        <FeatureShowcase />
        <CtaSection />
      </>
    );

    expect(html).toContain("landing-enter");
    expect(html).toContain("landing-reveal");
    expect(html).toContain("hero-visual-gradient");
    expect(html).toContain("shadow-card-warm");
    expect(html).toContain("shadow-card-cool");
    expect(html).toContain("animate-float");
  });
});
