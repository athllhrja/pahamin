import { redirect } from "next/navigation";
import { getAuthenticatedServerUser } from "@/lib/supabase/server";
import { fetchLandingContent } from "@/lib/api";
import { Navbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/sections/Hero";
import { HeroVisual } from "@/components/sections/HeroVisual";
import { FeatureCards } from "@/components/sections/FeatureCards";
import { FeatureShowcase } from "@/components/sections/FeatureShowcase";
import { CtaSection } from "@/components/sections/CtaSection";
import { LandingFooter } from "@/components/sections/LandingFooter";

export default async function Home() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const { user } = await getAuthenticatedServerUser();
    if (user) {
      redirect("/ruang-paham");
    }
  }

  const landingContent = await fetchLandingContent();

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-[#111827]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
        <Navbar content={landingContent.nav} />
        <main className="flex-1">
          <Hero content={landingContent.hero} />
          <HeroVisual content={landingContent.heroVisual} />
          <FeatureCards cards={landingContent.featureCards} />
          <FeatureShowcase content={landingContent.showcase} />
          <CtaSection content={landingContent.cta} />
        </main>
      </div>
      <LandingFooter />
    </div>
  );
}
