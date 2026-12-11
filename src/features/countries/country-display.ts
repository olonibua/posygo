import type { CommercialModel, CountryStatus, TaxRules } from "@/shared";

import type { Tone } from "@/components/ui/tone";

export const COUNTRY_STATUS_DISPLAY: Record<CountryStatus, { label: string; tone: Tone }> = {
  PROSPECTIVE: { label: "Prospective", tone: "yellow" },
  ONBOARDING: { label: "Onboarding", tone: "sky" },
  LIVE: { label: "Live", tone: "lime" },
  SUSPENDED: { label: "Suspended", tone: "pink" },
  CLOSED: { label: "Closed", tone: "cocoa" },
};

const TAX_LABEL: Record<TaxRules["model"], string> = { VAT: "VAT", GST: "GST", SALES_TAX: "Sales tax", NONE: "No tax" };

export function describeTax(tax: TaxRules): string {
  if (tax.model === "SALES_TAX" || tax.model === "NONE") {
    return TAX_LABEL[tax.model];
  }
  return `${TAX_LABEL[tax.model]} ${tax.standardRateBps / 100}%${tax.pricesIncludeTax ? " incl." : ""}`;
}

export interface AdminCountry {
  code: string;
  name: string;
  currency: string;
  status: CountryStatus;
  commercialModel: CommercialModel;
  config: { tax: TaxRules; locale: string; partners?: unknown; wholesale?: unknown };
  updatedAt: string;
}

export const COMMERCIAL_MODEL_DISPLAY: Record<CommercialModel, { label: string; tone: Tone; description: string }> = {
  FULFILMENT: { label: "Fulfilment", tone: "sky", description: "Sellers keep ownership of their stock, pay storage and packing fees, and sell to customers themselves." },
  WHOLESALE: {
    label: "Wholesale",
    tone: "orange",
    description: "Posygo buys sellers' stock on deferred payment and sells it to customers as the retailer. Sellers are paid for each unit once its return period endss.",
  },
};
