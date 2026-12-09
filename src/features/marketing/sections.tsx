import type { HubView } from "@/shared";
import Link from "next/link";
import type { ComponentProps } from "react";

import { ButtonLink } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { NotebookNote, Stamp, StepNumber, Sticker } from "@/components/ui/surfaces";
import type { Tone } from "@/components/ui/tone";
import { formatMoney, localeFor } from "@/lib/format";

import { countryPath } from "./markets";
import { WhatsAppButton } from "./whatsapp-button";

export interface TrustPoint {
  title: string;
  body: string;
  tone: Tone;
}

const TRUST_POINTS: readonly TrustPoint[] = [
  { title: "Delivered locally", body: "Orders go out from the country your customer is in.", tone: "sky" },
  { title: "Real-time tracking", body: "Every box, unit and parcel is logged as it moves.", tone: "lime" },
  { title: "Photo proof on every order", body: "A photo of each sealed parcel before it's sent.", tone: "yellow" },
  { title: "Claims credited fast", body: "Lost or damaged stock is credited to your wallet.", tone: "pink" },
];

type NoteProps = ComponentProps<typeof NotebookNote>;

export interface HowItWorksStep {
  title: string;
  body: string;
  tone: NonNullable<NoteProps["tone"]>;
  tilt: NonNullable<NoteProps["tilt"]>;
}

const STEPS: readonly HowItWorksStep[] = [
  { title: "Choose your countries.", body: "Pick the countries your customers are in. We store your stock there, close to them.", tone: "yellow", tilt: "left" },
  { title: "Send your stock.", body: "Declare the shipment and send it in. Every box is counted and photographed when it arrives.", tone: "lime", tilt: "right" },
  { title: "Sell as usual.", body: "Orders come in from your shop or a spreadsheet. We pick, pack and photograph each parcel.", tone: "sky", tilt: "slight" },
  { title: "Customers get it from close by.", body: "Parcels go out with tracking from inside their country, so delivery is quick and you can see every step.", tone: "pink", tilt: "left" },
];

const SAFEGUARDS: ReadonlyArray<{ label: string; tone: Tone }> = [
  { label: "Counted on arrival", tone: "sky" },
  { label: "Photo of every parcel", tone: "lime" },
  { label: "Claims credited to your wallet", tone: "blue" },
  { label: "Surprise stock counts", tone: "orange" },
  { label: "Tracking on every order", tone: "yellow" },
  { label: "See your stock any time", tone: "pink" },
];

export function TrustStrip({ points = TRUST_POINTS }: { points?: readonly TrustPoint[] }) {
  return (
    <section aria-label="Why vendors trust us" className="pt-10 sm:pt-14">
      <ul className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {points.map((point) => (
          <li key={point.title} className="motion-rise motion-lift rounded-card bg-paper px-5 py-4 shadow-[inset_0_0_0_1.5px_var(--line)]">
            <Chip tone={point.tone}>{point.title}</Chip>
            <p className="mt-2.5 text-small text-ink-soft">{point.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HowItWorks({ steps = STEPS, heading = "From your supplier to your customer's door." }: { steps?: readonly HowItWorksStep[]; heading?: string }) {
  return (
    <section id="how-it-works" className="pt-24 sm:pt-[120px]">
      <Stamp>How it works</Stamp>
      <h2 className="mt-3.5 max-w-[820px] text-[44px] font-medium leading-[46px] tracking-[-1.8px] md:text-display">{heading}</h2>
      <div className="mt-14 grid gap-[28px] md:grid-cols-2 xl:grid-cols-4">
        {steps.map((step, index) => (
          <NotebookNote key={step.title} tone={step.tone} tilt={step.tilt} className={index % 2 === 1 ? "min-h-[260px] pt-[26px] xl:mt-[26px]" : "min-h-[260px] pt-[26px]"}>
            <StepNumber value={index + 1} />
            <h3 className="mb-2.5 mt-[18px] text-[26px] font-medium leading-[28px] tracking-[-0.9px]">{step.title}</h3>
            <p className="text-[15px] leading-[22px]">{step.body}</p>
          </NotebookNote>
        ))}
      </div>
    </section>
  );
}

export function TrustBand() {
  return (
    <section id="trust" className="pt-24 sm:pt-[120px]">
      <div className="grain relative grid items-end gap-10 overflow-hidden rounded-band bg-cocoa px-6 py-12 text-on-ink md:grid-cols-[1.2fr_1fr] md:gap-[60px] md:px-16 md:py-[70px]">
        <Sticker src="/brand/badge-scallop-orange.svg" className="motion-wobble pointer-events-auto -left-6 -top-8 hidden w-[150px] -rotate-[8deg] md:block" />
        <Sticker src="/brand/sticker-flower-pink.svg" className="right-10 top-8 w-[86px] rotate-[10deg]" />
        <h2 className="relative text-[40px] font-medium leading-[42px] tracking-[-1.6px] text-on-ink md:mt-16 md:text-[58px] md:leading-[58px] md:tracking-[-2.4px]">
          How safe is your stock with us?
        </h2>
        <div className="relative">
          <p className="mb-[22px] text-[17px] leading-[26px] text-on-ink-soft">
            Every unit is counted when it arrives and checked again with surprise stock counts. Every parcel is photographed before it goes, and if anything is lost or damaged, approved claims are
            credited to your wallet.
          </p>
          <div className="stagger flex flex-wrap gap-2.5">
            {SAFEGUARDS.map((item) => (
              <span key={item.label} className="motion-pop">
                <Chip tone={item.tone} size="lg">
                  {item.label}
                </Chip>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CountriesBand({ hubs }: { hubs: readonly HubView[] }) {
  return (
    <section id="countries" className="pt-24 sm:pt-[120px]">
      <div className="relative grid gap-10 overflow-hidden rounded-band bg-blue px-6 py-12 text-white md:grid-cols-[1fr_1.1fr] md:px-16 md:py-[70px]">
        <div>
          <span className="text-stamp uppercase text-white/80">Countries</span>
          <h2 className="mt-3.5 text-[44px] font-medium leading-[46px] tracking-[-1.8px] text-white md:text-[58px] md:leading-[58px]">Where your customers can get orders from close by</h2>
          <p className="mt-5 max-w-[420px] text-lead text-white/90">Store your stock in any of these countries. More are on the way.</p>
        </div>
        <div className="flex flex-col gap-[22px]">
          {hubs.length === 0 ? (
            <NotebookNote tone="yellow">
              <h3 className="mb-1.5 mt-2.5 text-[24px] font-medium tracking-[-0.6px]">Opening soon</h3>
              <p className="text-small">Our first countries open soon.</p>
            </NotebookNote>
          ) : (
            hubs.map((hub, index) => (
              <NotebookNote
                key={hub.countryCode}
                tone={index % 2 === 0 ? "yellow" : "lime"}
                tilt={index % 2 === 0 ? "left" : "right"}
                className="relative w-full max-w-[420px] md:odd:ml-0 md:even:ml-[90px]"
              >
                {index === 0 ? <Sticker src="/brand/sticker-flower-cream.svg" className="-right-7 -top-8 w-[100px]" /> : null}
                <StepNumber value={index + 1} />
                <h3 className="mb-1.5 mt-2.5 text-[24px] font-medium tracking-[-0.6px]">
                  <Link href={countryPath({ name: hub.countryName })} className="text-ink">
                    {hub.countryName}
                  </Link>
                </h3>
                <p className="text-small">
                  Billed in {hub.currency}
                  {hub.insuredCoverMinor > 0 ? ` · stock insured up to ${formatMoney(hub.insuredCoverMinor, hub.currency, localeFor(hub.countryCode))}` : null}
                </p>
              </NotebookNote>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

export function ClosingBand() {
  return (
    <div className="grain relative mx-2 mt-24 overflow-hidden rounded-band bg-lime px-4 py-20 text-center text-cocoa sm:mx-5 sm:mt-[120px] sm:py-[90px]">
      <Sticker src="/brand/sticker-flower-pink.svg" className="left-20 top-[60px] hidden w-[150px] -rotate-12 md:block" />
      <Sticker src="/brand/badge-scallop-sky.svg" className="right-[90px] top-[50px] hidden w-[170px] rotate-[10deg] md:block" />
      <Sticker src="/brand/sticker-clover.svg" className="bottom-10 left-[150px] hidden w-[130px] rotate-[8deg] md:block" />
      <Sticker src="/brand/sticker-flower-blue.svg" className="bottom-[30px] right-[170px] hidden w-[130px] md:block" />
      <h2 className="mx-auto max-w-[760px] text-[44px] font-medium leading-[46px] tracking-[-1.8px] md:text-display">Make room for your next market.</h2>
      <p className="mb-[30px] mt-5 text-lead text-ink-soft">Start with one shipment. See where it takes you.</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href="/signup" variant="primary" size="lg">
          Create your account ↗
        </ButtonLink>
        <WhatsAppButton>Ask us on WhatsApp</WhatsAppButton>
      </div>
    </div>
  );
}
