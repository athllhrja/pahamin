import Link from "next/link";
import { LANDING_CONTENT, type LandingHeroContent } from "@/content/landing";
import { Button } from "@/components/ui/button";

interface HeroProps {
  content?: LandingHeroContent;
}

export function Hero({ content = LANDING_CONTENT.hero }: HeroProps) {
  const {
    headingLineOne,
    headingLineTwo,
    headingLineThreePrefix,
    headingLineThreeAccent,
    subtext,
    cta,
  } = content;

  return (
    <section
      id="halaman"
      className="flex w-full scroll-mt-20 flex-col items-center px-6 pt-16 pb-20 text-center md:px-10 md:pb-32 lg:px-14 lg:pb-36"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <h1 className="landing-enter mx-auto text-center text-[38px] leading-[1.1] font-bold tracking-tight text-balance md:text-[60px] md:leading-[1.08]">
          <span className="block">
            <span className="inline-block bg-gradient-to-r from-[#E0B66A] to-[#1D4ED8] bg-clip-text text-transparent">
              {headingLineOne}
            </span>
          </span>
          <span className="block text-black">{headingLineTwo}</span>
          <span className="block text-black">
            {headingLineThreePrefix}
            <span className="text-[#2563EB]">{headingLineThreeAccent}</span>
          </span>
        </h1>

        <p className="landing-enter landing-delay-1 mx-auto mt-4 max-w-[650px] text-center text-lg leading-relaxed text-pretty text-[#6B7280] whitespace-pre-wrap">
          {subtext}
        </p>

        <div className="landing-enter landing-delay-2 mx-auto mt-8">
          <Button
            nativeButton={false}
            render={<Link href={cta.href} />}
            className="mx-auto h-auto rounded-md bg-[#2563EB] px-10 py-3 text-base font-semibold text-white shadow-[0_8px_24px_rgba(37,99,235,0.35)] transition-[transform,background-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-[0_12px_28px_rgba(37,99,235,0.42)] focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            {cta.label}
          </Button>
        </div>
      </div>
    </section>
  );
}
