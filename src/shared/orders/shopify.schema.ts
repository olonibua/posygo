import { z } from "zod";

import { isoCountryCode } from "../country/country.schema";

const apiKeyField = z.string().trim().min(20, "Paste the whole API key").max(120);

export const shopifyPreviewSchema = z.object({ apiKey: apiKeyField });
export type ShopifyPreviewInput = z.infer<typeof shopifyPreviewSchema>;

export const shopifyConnectSchema = z.object({ apiKey: apiKeyField, country: isoCountryCode });
export type ShopifyConnectInput = z.infer<typeof shopifyConnectSchema>;

export type ShopifyRequestOutcome = "ACCEPTED" | "REJECTED" | "FULFILLED" | "CLOSED" | "CANCELLED";

export interface ShopifyRequestView {
  orderName: string;
  outcome: ShopifyRequestOutcome;
  message: string;
  orderReference: string | null;
  createdAt: string;
}

export interface ShopifyWaitingOrderView {
  orderName: string;
  orderId: string;
}

export interface ShopifyShopView {
  shopDomain: string;
  connected: boolean;
  businessName: string | null;
  country: string | null;
  locationName: string | null;
  recent: ShopifyRequestView[];
  waiting: ShopifyWaitingOrderView[];
}

export const SHOPIFY_STOCK_STATES = ["NOT_IN_SHOP", "NOT_STOCKED", "STOCKED"] as const;
export type ShopifyStockState = (typeof SHOPIFY_STOCK_STATES)[number];

export interface ShopifyStockItemView {
  productCode: string;
  name: string;
  hubAvailable: number;
  state: ShopifyStockState;
  shopifyTitle: string | null;
  shopifyAvailable: number | null;
}

export interface ShopifyInventoryView {
  country: string;
  items: ShopifyStockItemView[];
}

export const shopifyStockItemSchema = z.object({ productCode: z.string().trim().min(1).max(40) });
export type ShopifyStockItemInput = z.infer<typeof shopifyStockItemSchema>;
