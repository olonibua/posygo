"use client";

import type { PublicStoreView } from "@/shared";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

import { basket } from "../basket-store";
import { rememberBrandReturn } from "../brand-return";

const MAX_PREFILL_LINES = 20;
const MAX_PREFILL_QUANTITY = 20;

function requestedLines(value: string | null): Array<{ productId: string; quantity: number }> {
  return (value ?? "")
    .split(",")
    .slice(0, MAX_PREFILL_LINES)
    .map((part) => part.split(":"))
    .map(([productId = "", quantity = "1"]) => ({ productId, quantity: Math.min(Math.max(Number.parseInt(quantity, 10) || 1, 1), MAX_PREFILL_QUANTITY) }));
}

export function useBasketPrefill(store: PublicStoreView | undefined, basketKey: string): void {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const applied = useRef(false);

  useEffect(() => {
    if (!store || applied.current || (!params.has("add") && !params.has("return"))) {
      return;
    }
    applied.current = true;
    rememberBrandReturn(store.slug, params.get("return"), store.brandSiteOrigins);
    for (const request of requestedLines(params.get("add"))) {
      const product = store.products.find((candidate) => candidate.id === request.productId && candidate.inStock);
      if (product) {
        basket.add(basketKey, { productId: product.id, name: product.name, priceMinor: product.priceMinor });
        basket.setQuantity(basketKey, product.id, request.quantity);
      }
    }
    const kept = new URLSearchParams(params.toString());
    kept.delete("add");
    kept.delete("return");
    router.replace(kept.size > 0 ? `${pathname}?${kept.toString()}` : pathname, { scroll: false });
  }, [store, basketKey, params, router, pathname]);
}
