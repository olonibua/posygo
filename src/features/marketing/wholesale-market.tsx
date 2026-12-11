import type { PublicCountry } from "@/shared";

import { ButtonLink } from "@/components/ui/button";
import { NotebookNote, Stamp } from "@/components/ui/surfaces";

import { FaqSection } from "./faq";
import { countryPhrase } from "./markets";
import { PageIntro, PageSection } from "./page-intro";
import { HowItWorks, TrustStrip } from "./sections";
import { WHOLESALE_TRUST_POINTS, wholesaleBenefits, wholesaleFaq, wholesaleSteps, wholesaleTitle } from "./wholesale-copy";

export function WholesaleMarket({ country }: { country: PublicCountry }) {
  const place = countryPhrase(country);
  return (
    <>
      <PageIntro stamp={country.name} title={wholesaleTitle(country)}>
        <p>
          Your customers are in {place} and your brand is in Africa. Send us your products in bulk. We buy them at the wholesale price we agree with you, sell them in {country.currency} and deliver
          every order locally. You&apos;re paid for each unit sold once its return period ends.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/signup">Start selling in {place} →</ButtonLink>
          <ButtonLink href="/contact" variant="ghost">
            Talk to us
          </ButtonLink>
        </div>
      </PageIntro>
      <TrustStrip points={WHOLESALE_TRUST_POINTS} />
      <HowItWorks steps={wholesaleSteps(country)} heading={`From your workshop to customers in ${place}.`} />
      <PageSection title="What you get">
        <NotebookNote tone="lime" tilt="none" className="max-w-[760px]">
          <Stamp className="text-cocoa">Selling in {place} with Posygo</Stamp>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[17px]">
            {wholesaleBenefits(country).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </NotebookNote>
      </PageSection>
      <FaqSection items={wholesaleFaq(country)} heading={`Selling in ${place}: questions brands ask`} />
      <p className="mt-10 text-small text-ink-soft">Selling on Shopify, WooCommerce or your own website? Once you&apos;re set up, you add the Posygo button to your product pages in a few minutes.</p>
    </>
  );
}
