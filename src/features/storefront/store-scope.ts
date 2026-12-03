"use client";

import { useSearchParams } from "next/navigation";

export interface StoreScope {
  slug: string;
  market: string | null;
}

export function basketKey(scope: StoreScope): string {
  return scope.market ? `${scope.slug}@${scope.market}` : scope.slug;
}

export function storeHref(scope: StoreScope, path = ""): string {
  return `/store/${scope.slug}${path}${scope.market ? `?market=${scope.market}` : ""}`;
}

export function useStoreMarket(): string | null {
  const market = useSearchParams().get("market")?.toUpperCase() ?? null;
  return market && /^[A-Z]{2}$/.test(market) ? market : null;
}
