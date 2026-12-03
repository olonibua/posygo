import type { SupplierEntryType, SupplierPaymentRail, SupplierStatementStatus } from "@/shared";

import type { Tone } from "@/components/ui/tone";

export const STATEMENT_STATUS_DISPLAY: Record<SupplierStatementStatus, { label: string; tone: Tone }> = {
  DRAFT: { label: "To approve", tone: "yellow" },
  APPROVED: { label: "Approved", tone: "sky" },
  PAYING: { label: "Sending", tone: "orange" },
  PAID: { label: "Paid", tone: "lime" },
  VOID: { label: "Void", tone: "cocoa" },
};

export const ENTRY_LABELS: Record<SupplierEntryType, string> = {
  UNIT_SOLD: "Sold",
  RETURN_REVERSAL: "Returned by a customer",
  FAULTY_CHARGEBACK: "Faulty item",
  UNSOLD_BUYOUT: "Unsold stock we kept",
  PAYMENT: "Payment",
  ADJUSTMENT: "Adjustment",
};

export const RAIL_LABELS: Record<SupplierPaymentRail, string> = { BANK_TRANSFER: "Bank transfer", WISE: "Wise", WORLDFIRST: "WorldFirst", FLUTTERWAVE: "Flutterwave" };
