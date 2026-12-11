import type { PublicCountry } from "@/shared";

import type { FaqItem } from "./faq";
import { capitalised, countryPhrase, fulfilmentWord, isWholesale, shortName } from "./markets";
import type { HowItWorksStep, TrustPoint } from "./sections";

export function wholesaleTitle(country: PublicCountry): string {
  const short = shortName(country.code);
  return `Sell in ${countryPhrase(country)}${short ? ` (${short})` : ""} without a company there`;
}

export function wholesaleDescription(country: PublicCountry): string {
  const place = countryPhrase(country);
  return `Sell your brand to customers in ${place}. We buy your stock at the wholesale price you agree, sell it in ${country.currency} and deliver every order locally. You're paid for each unit sold once its return period ends.`;
}

export function wholesaleSteps(country: PublicCountry): HowItWorksStep[] {
  const place = countryPhrase(country);
  return [
    { title: "Agree your prices.", body: "Tell us your wholesale price and recommended retail price for each product. We check them and send you a purchase order.", tone: "yellow", tilt: "left" },
    { title: "Send your stock.", body: `Ship the order to our hub in ${place}. Every box is counted and photographed when it arrives.`, tone: "lime", tilt: "right" },
    {
      title: "We sell it.",
      body: `Your products are on your Posygo store and your own website, priced in ${country.currency}. We take payment, pack each order and deliver it with tracking.`,
      tone: "sky",
      tilt: "slight",
    },
    { title: "You're paid after the return period.", body: "Once a unit's return period ends, you get a statement for it and we pay you.", tone: "pink", tilt: "left" },
  ];
}

export function wholesaleBenefits(country: PublicCountry): string[] {
  const place = countryPhrase(country);
  return [
    `No company, VAT number or bank account needed in ${place}`,
    "No storage, packing or delivery fees",
    `We handle payments, VAT, returns and customer service in ${place}`,
    "Your products on your own website, your Posygo store and the marketplace",
    "Paid for each unit once its return period ends",
    "Anything unsold by the date in your agreement, we pay for or send back at our cost",
  ];
}

export function wholesaleFaq(country: PublicCountry): FaqItem[] {
  const place = countryPhrase(country);
  return [
    {
      question: `Do I need a company or VAT number in ${place}?`,
      answer: `No. We buy your products and sell them to customers in ${place} ourselves, so we look after VAT, consumer rights and returns there.`,
    },
    {
      question: "What does it cost me?",
      answer: "Nothing to us. There are no storage, packing or delivery fees. You pay to send your stock to our hub, and we pay you the wholesale price for every unit sold.",
    },
    {
      question: "When do I get paid?",
      answer:
        "For each unit sold, once the customer's return period has ended, to the bank account you register with us. You see each sale and return on your statement first. Bank details are checked before any payment goes to a new account.",
    },
    { question: "What happens to stock that doesn't sell?", answer: "By the date in your supply agreement, we either pay for anything still unsold or send it back to you at our cost." },
    {
      question: "Can customers buy from my own website?",
      answer:
        "Yes. Add the Posygo button to your Shopify, WooCommerce or other website, and customers there see the price in their currency and check out with us. You can also sell on your Posygo store and the marketplace.",
    },
    {
      question: "Which products can I sell this way?",
      answer:
        "Fashion, shoes, bags, jewellery, homeware, art and most other finished goods. We don't take products that need extra safety checks, such as cosmetics, food, supplements, electricals and toys, through this route.",
    },
  ];
}

export function marketHeadline(country: PublicCountry): string {
  const place = countryPhrase(country);
  return isWholesale(country) ? `Selling in ${place}` : `${capitalised(fulfilmentWord(country.code))} in ${place}`;
}

export const WHOLESALE_TRUST_POINTS: readonly TrustPoint[] = [
  { title: "No fees", body: "No storage, packing or delivery fees. You're paid the price you agreed.", tone: "sky" },
  { title: "Paid after each return period", body: "A statement and a payment for every unit once its return period ends.", tone: "lime" },
  { title: "Counted on arrival", body: "Every box is counted and photographed when it reaches our hub.", tone: "yellow" },
  { title: "Nothing left unpaid", body: "Unsold stock is paid for or sent back by the date in your agreement.", tone: "pink" },
];
