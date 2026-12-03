import type { Metadata } from "next";

import { NewInboundPage } from "@/features/inbound/inbound-editor-page";

export const metadata: Metadata = { title: "Send stock in" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export default async function Page({ searchParams }: { searchParams: Promise<{ purchaseOrder?: string }> }) {
  const { purchaseOrder } = await searchParams;
  return <NewInboundPage purchaseOrderId={purchaseOrder && UUID.test(purchaseOrder) ? purchaseOrder : undefined} />;
}
