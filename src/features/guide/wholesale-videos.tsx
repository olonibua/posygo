"use client";

import type { PublicCountry } from "@/shared";
import { useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";

import { ExplainerVideo } from "./explainer-video";

const BRANDS = {
  src: "/videos/uk-wholesale-for-brands.mp4",
  poster: "/videos/uk-wholesale-for-brands.jpg",
  label: "How wholesale works for brands, a two-minute video",
  stamp: "How wholesale works · 2 min",
};
const TEAM = {
  src: "/videos/uk-wholesale-for-the-team.mp4",
  poster: "/videos/uk-wholesale-for-the-team.jpg",
  label: "Running wholesale, a three-minute video for the team",
  stamp: "Running wholesale · 3 min",
};
const SHOPPERS = { src: "/videos/uk-shopping.mp4", poster: "/videos/uk-shopping.jpg", label: "How shopping on Posygo works, a short video", stamp: "How shopping works · 45 sec" };

export function useWholesaleCountries(): readonly PublicCountry[] {
  const countries = useQuery({ queryKey: ["countries", "public"], queryFn: () => apiRequest<PublicCountry[]>("/v1/countries", { authenticated: false }), staleTime: 5 * 60 * 1000 });
  return (countries.data ?? []).filter((country) => country.commercialModel === "WHOLESALE");
}

export function useIsWholesale(countryCode: string | null | undefined): boolean {
  const wholesale = useWholesaleCountries();
  return Boolean(countryCode) && wholesale.some((country) => country.code === countryCode);
}

export function WholesaleBrandVideo({ countryName }: { countryName: string }) {
  return (
    <ExplainerVideo
      video={BRANDS}
      title={`How selling in ${countryName} works`}
      body="Send your wholesale price, sign the supply agreement, accept our purchase order and send your stock. We sell it and pay you for each unit once its return period ends."
    />
  );
}

export function WholesaleTeamVideo() {
  return <ExplainerVideo video={TEAM} title="Running wholesale" body="Approving prices, sending purchase orders, receiving and shelving stock, packing orders and refunds, step by step." />;
}

export function ShoppingVideo() {
  return (
    <ExplainerVideo video={SHOPPERS} title="How shopping here works" body="Find a brand, add to your basket and pay on a secure card page. Every order is sold and shipped by Posygo, with tracking." />
  );
}
