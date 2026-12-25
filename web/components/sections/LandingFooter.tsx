import { Reveal } from "@/components/sections/Reveal";

export function LandingFooter() {
  return (
    <footer className="w-full border-t border-[#E5E7EB]/80 bg-white px-6 py-10 text-center md:px-10 lg:px-14">
      <Reveal>
        <div className="mx-auto max-w-[1440px]">
          <p className="text-base text-[#6B7280] md:text-lg">
            Karya oleh Tim{" "}
            <span className="font-semibold text-[#2563EB]">Intercorp</span>
          </p>
        </div>
      </Reveal>
    </footer>
  );
}
