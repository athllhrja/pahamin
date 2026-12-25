import {
  LANDING_CONTENT,
  type LandingFeatureCardItem,
} from "@/content/landing";
import { FeatureCard } from "@/components/sections/FeatureCard";
import { Reveal } from "@/components/sections/Reveal";

interface FeatureCardsProps {
  cards?: LandingFeatureCardItem[];
}

export function FeatureCards({
  cards = LANDING_CONTENT.featureCards,
}: FeatureCardsProps) {
  return (
    <section
      id="ringkasan"
      className="mt-14 w-full scroll-mt-20 px-6 pb-20 md:mt-20 md:px-10 lg:px-14"
    >
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        {cards.map((card, index) => (
          <Reveal key={card.id} delayMs={index % 2 === 0 ? 0 : 100}>
            <FeatureCard
              title={card.title}
              description={card.description}
              shadowVariant={card.shadowVariant}
            />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
