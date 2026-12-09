import type { PublicCountry, PublicStoreListing } from "@/shared";

import { fetchPublic } from "@/lib/api/public-server";

import { africanBrandsDescription, africanBrandsPath, africanBrandsTitle } from "./african-brands-copy";
import { GUIDES } from "./guides";
import { STORE_PLATFORMS, storePlatformPath } from "./store-platforms";
import { countryPath, countryPhrase, fulfilmentWord, isWholesale } from "./markets";
import { marketHeadline, wholesaleDescription } from "./wholesale-copy";
import { FEATURES } from "@/lib/features";

export interface SitePage {
  path: string;
  title: string;
  summary: string;
  updated?: string;
  priority: number;
}

const CORE_PAGES: readonly SitePage[] = [
  { path: "/", title: "Posygo", summary: "Ecommerce fulfilment that gets your products closer to your customers.", priority: 1 },
  { path: "/how-it-works", title: "How it works", summary: "How your stock gets closer to your customers and every order reaches them from close by.", priority: 0.9 },
  { path: "/pricing", title: "Pricing", summary: "Current prices per box, per order and for shipping in each country.", priority: 0.9 },
  { path: "/fulfilment", title: "Where we deliver", summary: "The countries where we store your stock and deliver your orders.", priority: 0.9 },
  { path: "/signup", title: "Sign up", summary: "Create a seller account.", priority: 0.8 },
  { path: "/partners", title: "Partners", summary: "Work with Posygo.", priority: 0.3 },
  { path: "/partners/earnings", title: "Partner earnings", summary: "What partners earn.", priority: 0.2 },
  { path: "/guides", title: "Guides", summary: "Guides to selling abroad and getting orders to customers fast.", priority: 0.6 },
  { path: "/track", title: "Track a parcel", summary: "Track an order sent by Posygo.", priority: 0.4 },
  { path: "/contact", title: "Contact", summary: "How to reach the Posygo team.", priority: 0.4 },
  { path: "/legal/terms", title: "Terms of service", summary: "Terms of service.", priority: 0.2 },
  { path: "/legal/privacy", title: "Privacy policy", summary: "Privacy policy.", priority: 0.2 },
];

const MARKETPLACE: SitePage = { path: "/marketplace", title: "Marketplace", summary: "Products from independent sellers, delivered from close by.", priority: 0.7 };

export async function sitePages(): Promise<SitePage[]> {
  const [countries, stores] = await Promise.all([fetchPublic<PublicCountry[]>("/v1/countries"), FEATURES.marketplace ? fetchPublic<PublicStoreListing[]>("/v1/public/stores") : null]);
  const markets = (countries ?? []).map((country) => ({
    path: countryPath(country),
    title: marketHeadline(country),
    summary: isWholesale(country) ? wholesaleDescription(country) : `Prices and how ${fulfilmentWord(country.code)} works in ${countryPhrase(country)}.`,
    priority: 0.9,
  }));
  const africanBrands = (countries ?? [])
    .filter((country) => !isWholesale(country))
    .map((country) => ({ path: africanBrandsPath(country), title: africanBrandsTitle(country), summary: africanBrandsDescription(country), priority: 0.9 }));
  const platforms = Object.values(STORE_PLATFORMS).map((platform) => ({ path: storePlatformPath(platform.slug), title: platform.title, summary: platform.description, priority: 0.9 }));
  const guides = GUIDES.map((guide) => ({ path: `/guides/${guide.slug}`, title: guide.title, summary: guide.description, updated: guide.updated, priority: 0.6 }));
  const shops = (stores ?? []).map((store) => ({ path: `/store/${store.slug}`, title: store.displayName, summary: `An independent shop on Posygo.`, updated: store.updatedAt, priority: 0.5 }));
  return [...CORE_PAGES, ...(FEATURES.marketplace ? [MARKETPLACE] : []), ...markets, ...africanBrands, ...platforms, ...guides, ...shops];
}
