import type { Metadata } from "next";

import { NewPurchaseOrderPage } from "@/features/wholesale/new-purchase-order-page";

export const metadata: Metadata = { title: "New purchase order" };

export default function Page() {
  return <NewPurchaseOrderPage />;
}
