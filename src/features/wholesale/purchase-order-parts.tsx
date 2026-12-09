import type { PurchaseOrderDetailView, PurchaseOrderStatus } from "@/shared";

import { StatusPill } from "@/components/ui/chip";
import { type Column, DataTable } from "@/components/ui/data-table";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { formatDate, formatMoney } from "@/lib/format";

import { ADMIN_PURCHASE_ORDER_STATUS_LABELS, PURCHASE_ORDER_STATUS_DISPLAY } from "./wholesale-display";

type Line = PurchaseOrderDetailView["lines"][number];

export function PurchaseOrderStatusPill({ status, audience = "seller" }: { status: PurchaseOrderStatus; audience?: "seller" | "admin" }) {
  const display = PURCHASE_ORDER_STATUS_DISPLAY[status];
  const label = audience === "admin" ? ADMIN_PURCHASE_ORDER_STATUS_LABELS[status] : display.label;
  return <StatusPill tone={display.tone}>{label}</StatusPill>;
}

export function PurchaseOrderLinesTable({ order, locale }: { order: PurchaseOrderDetailView; locale: string }) {
  const columns: readonly Column<Line>[] = [
    {
      key: "product",
      header: "Product",
      render: (line) => (
        <span className="flex flex-col">
          <span className="font-medium">{line.productName}</span>
          <span className="font-mono text-[13px] text-ink-soft">{line.productCode}</span>
        </span>
      ),
    },
    { key: "quantity", header: "Units", align: "right", render: (line) => <span className="tabular-nums">{line.quantity}</span> },
    { key: "received", header: "Received", align: "right", render: (line) => <span className="tabular-nums">{line.receivedQuantity}</span> },
    { key: "price", header: "Unit price", align: "right", render: (line) => <span className="tabular-nums">{formatMoney(line.unitCostMinor, order.currency, locale)}</span> },
    { key: "total", header: "Line total", align: "right", render: (line) => <span className="tabular-nums font-medium">{formatMoney(line.lineTotalMinor, order.currency, locale)}</span> },
  ];
  return <DataTable caption="Products on this purchase order" columns={columns} rows={order.lines} rowKey={(line) => line.productId} empty="No products" />;
}

export function PurchaseOrderFacts({ order, locale }: { order: PurchaseOrderDetailView; locale: string }) {
  const rows: Array<[string, string]> = [
    ["Total", formatMoney(order.totalMinor, order.currency, locale)],
    ["Units", String(order.units)],
    ["Sent", order.sentAt ? formatDate(order.sentAt, locale) : "—"],
    ["Answered", order.respondedAt ? formatDate(order.respondedAt, locale) : "—"],
    ["Received", order.receivedAt ? formatDate(order.receivedAt, locale) : "—"],
  ];
  return (
    <Paper className="px-6 py-4">
      <Stamp>Purchase order</Stamp>
      <dl className="mt-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 border-t border-line py-2.5 text-small first:border-t-0">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="text-right tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {order.deliverTo ? (
        <div className="mt-3 border-t border-line pt-3 text-small">
          <p className="text-ink-soft">Deliver to</p>
          <address className="not-italic">
            <b className="font-medium">{order.deliverTo.name}</b>
            {[...order.deliverTo.addressLines, order.deliverTo.city, order.deliverTo.postalCode].map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
      ) : null}
      {order.note ? <p className="mt-3 border-t border-line pt-3 text-small text-ink-soft">{order.note}</p> : null}
    </Paper>
  );
}
