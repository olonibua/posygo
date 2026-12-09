"use client";

import { PURCHASE_ORDER_STATUSES, type PurchaseOrderStatus, type PurchaseOrderSummaryView } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { type Column, DataTable } from "@/components/ui/data-table";
import { EmptyState, FilterTabs, OpenLink } from "@/components/ui/navigation-controls";
import { apiRequest } from "@/lib/api/client";
import { formatDate, formatMoney } from "@/lib/format";

import { PurchaseOrderStatusPill } from "./purchase-order-parts";
import { ADMIN_PURCHASE_ORDER_STATUS_LABELS, WHOLESALE_KEY } from "./wholesale-display";

const LOCALE = "en-GB";

const COLUMNS: readonly Column<PurchaseOrderSummaryView>[] = [
  { key: "reference", header: "Reference", render: (row) => <span className="font-mono text-[15px] font-medium">{row.reference}</span> },
  { key: "seller", header: "Seller", render: (row) => row.vendorName },
  { key: "status", header: "Status", render: (row) => <PurchaseOrderStatusPill status={row.status} audience="admin" /> },
  { key: "created", header: "Created", render: (row) => <span className="text-ink-soft">{formatDate(row.createdAt, LOCALE)}</span> },
  { key: "units", header: "Units", align: "right", render: (row) => <span className="tabular-nums">{row.units}</span> },
  { key: "total", header: "Total", align: "right", render: (row) => <span className="tabular-nums">{formatMoney(row.totalMinor, row.currency, LOCALE)}</span> },
  { key: "open", header: "", align: "right", render: (row) => <OpenLink href={`/admin/wholesale/purchase-orders/${row.id}`} /> },
];

export function AdminPurchaseOrdersPanel() {
  const [status, setStatus] = useState<PurchaseOrderStatus>("SENT");
  const orders = useQuery({
    queryKey: [...WHOLESALE_KEY, "admin", "purchase-orders", status],
    queryFn: () => apiRequest<PurchaseOrderSummaryView[]>(`/v1/admin/wholesale/purchase-orders?status=${status}`),
  });
  return (
    <div className="flex flex-col gap-4">
      <FilterTabs label="Filter purchase orders" value={status} onChange={setStatus} options={PURCHASE_ORDER_STATUSES.map((value) => ({ value, label: ADMIN_PURCHASE_ORDER_STATUS_LABELS[value] }))} />
      <DataTable
        caption="Purchase orders"
        columns={COLUMNS}
        rows={orders.data ?? []}
        rowKey={(row) => row.id}
        empty={orders.isLoading ? "Loading purchase orders…" : <EmptyState title="Nothing here" body="Purchase orders you create for sellers appear here." />}
      />
    </div>
  );
}
