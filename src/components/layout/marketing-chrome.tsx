import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { AdTracking } from "@/features/marketing/ad-tracking";
import { WhatsAppTextLink } from "@/features/marketing/whatsapp-button";
import { BRAND } from "@/lib/brand";
import { FEATURES } from "@/lib/features";

import { type MarketingLink, MarketingNav } from "./marketing-nav";

const LINKS: MarketingLink[] = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/fulfilment", label: "Countries" },
  ...(FEATURES.marketplace ? [{ href: "/marketplace", label: "Shop" }] : []),
];

const FOOTER_LINKS = [
  ...LINKS,
  { href: "/guides", label: "Guides" },
  { href: "/track", label: "Track a parcel" },
  { href: "/partners", label: "Partners" },
  { href: "/contact", label: "Contact" },
  { href: "/legal/terms", label: "Terms" },
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/legal/terms-of-sale", label: "Terms of sale" },
];

export function MarketingHeader() {
  return (
    <div className="mx-auto max-w-container px-4 sm:px-8">
      <nav aria-label="Main" className="relative flex h-[84px] items-center justify-between gap-4">
        <Logo />
        <MarketingNav links={LINKS} />
      </nav>
      <AdTracking />
    </div>
  );
}

export function MarketingFooter() {
  return (
    <div className="mx-auto max-w-container px-4 sm:px-8">
      <footer className="flex flex-col gap-6 py-11 text-small text-ink-soft">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <Logo size="sm" />
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-3 gap-y-1">
            {FOOTER_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-ink-soft no-underline hover:underline">
                {link.label}
              </Link>
            ))}
            <WhatsAppTextLink className="text-ink-soft no-underline hover:underline">WhatsApp {BRAND.whatsapp.display}</WhatsAppTextLink>
          </nav>
          <span>
            © {new Date().getFullYear()} {BRAND.company.legalName}
          </span>
        </div>
        <p className="text-center text-meta md:text-left">
          {BRAND.company.legalName} is registered in {BRAND.company.jurisdiction}, company number {BRAND.company.number}. Registered office: {BRAND.company.registeredOffice}.
        </p>
      </footer>
    </div>
  );
}
