import type { ProductCountryPriceView, ProductPriceStatus, PurchaseOrderAction, PurchaseOrderStatus, ReturnWindowDays, ShipReadiness, VatRegistrationStatus } from "@/shared";

import type { Tone } from "@/components/ui/tone";

export const WHOLESALE_KEY = ["wholesale"] as const;

export const PURCHASE_ORDER_STATUS_DISPLAY: Record<PurchaseOrderStatus, { label: string; tone: Tone }> = {
  DRAFT: { label: "Draft", tone: "cocoa" },
  SENT: { label: "Waiting for you", tone: "yellow" },
  ACCEPTED: { label: "Accepted", tone: "sky" },
  REJECTED: { label: "Declined", tone: "pink" },
  RECEIVED: { label: "Received", tone: "lime" },
  CANCELLED: { label: "Cancelled", tone: "cocoa" },
};

export const ADMIN_PURCHASE_ORDER_STATUS_LABELS: Record<PurchaseOrderStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent to seller",
  ACCEPTED: "Accepted",
  REJECTED: "Declined",
  RECEIVED: "Received",
  CANCELLED: "Cancelled",
};

export const PURCHASE_ORDER_ACTION_LABELS: Record<PurchaseOrderAction, string> = { SEND: "Send to seller", ACCEPT: "Accept order", REJECT: "Decline", CANCEL: "Cancel order" };

export const PRICE_STATUS_DISPLAY: Record<ProductPriceStatus, { label: string; tone: Tone }> = {
  PENDING: { label: "In review", tone: "yellow" },
  APPROVED: { label: "Approved", tone: "lime" },
  REJECTED: { label: "Needs changes", tone: "pink" },
};

export function describeOffer(offer: Pick<ProductCountryPriceView, "unitsAvailable" | "minimumOrderUnits" | "shipReadiness">): string {
  const minimum = offer.minimumOrderUnits ? ` · minimum ${offer.minimumOrderUnits}` : "";
  return `${offer.unitsAvailable} available${minimum} · ${SHIP_READINESS_LABELS[offer.shipReadiness].toLowerCase()}`;
}

export const SHIP_READINESS_LABELS: Record<ShipReadiness, string> = { READY_NOW: "Ready now", WITHIN_A_WEEK: "Within a week", WITHIN_A_MONTH: "Within a month", OVER_A_MONTH: "More than a month" };

export const RETURN_WINDOW_LABELS: Record<ReturnWindowDays, string> = { 14: "14 days (the minimum)", 30: "30 days", 60: "60 days" };

export function describeReturns(terms: Pick<ProductCountryPriceView, "returnWindowDays" | "hygieneSealed">): string {
  return `${terms.returnWindowDays}-day returns${terms.hygieneSealed ? " · hygiene sealed" : ""}`;
}

export const VAT_REGISTRATION_DISPLAY: Record<VatRegistrationStatus, { label: string; tone: Tone }> = {
  NONE: { label: "Not sent", tone: "cocoa" },
  PENDING: { label: "To check", tone: "yellow" },
  VERIFIED: { label: "Verified", tone: "lime" },
  REJECTED: { label: "Rejected", tone: "pink" },
};

export const HMRC_VAT_CHECKER_URL = "https://www.tax.service.gov.uk/check-vat-number/enter-vat-details";
