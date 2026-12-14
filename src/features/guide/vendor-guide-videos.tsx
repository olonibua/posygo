"use client";

import { useSelectedCountry } from "@/features/seller-countries/selected-country";

import { HowItWorksVideo } from "./how-it-works-video";
import { WholesaleBrandVideo } from "./wholesale-videos";

export function VendorGuideVideos({ title, body }: { title: string; body: string }) {
  const { countries } = useSelectedCountry();
  const wholesaleMarkets = countries.filter((country) => country.sellingModel === "WHOLESALE");
  const onlyWholesale = countries.length > 0 && wholesaleMarkets.length === countries.length;
  return (
    <>
      {wholesaleMarkets.map((market) => (
        <WholesaleBrandVideo key={market.code} countryName={market.name} />
      ))}
      {onlyWholesale ? null : <HowItWorksVideo title={title} body={body} />}
    </>
  );
}
