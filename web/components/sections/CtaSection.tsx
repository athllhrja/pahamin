import { LANDING_CONTENT, type LandingCtaContent } from "@/content/landing";
import { Reveal } from "@/components/sections/Reveal";

interface CtaSectionProps {
  content?: LandingCtaContent;
}

export function CtaSection({
  content = LANDING_CONTENT.cta,
}: CtaSectionProps) {
  const { headingPrefix, headingGradient, headingSuffix, subtext } = content;

  return (
    <section
      id="faq"
      className="mt-20 w-full scroll-mt-20 px-6 pb-16 text-center md:px-10 md:pb-20 lg:px-14"
    >
      <Reveal>
        <h2 className="text-[32px] leading-tight font-bold tracking-tight text-balance text-black md:text-[48px]">
          {headingPrefix}
          <span className="bg-gradient-to-r from-[#2563EB] via-[#7C5CBF] to-[#E0B66A] bg-clip-text text-transparent">
            {headingGradient}
          </span>
          {headingSuffix}
        </h2>
        <p className="mx-auto mt-4 max-w-[900px] text-lg leading-relaxed text-pretty text-[#6B7280] md:text-xl">
          {subtext}
        </p>
      </Reveal>
    </section>
  );
}
