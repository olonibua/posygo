"use client";

import { hasPermission, type SettlementLotView, type SupplierSettlementView, type SupplierStatementSummaryView } from "@/shared";
import { useQuery } from "@tanstack/react-query";

import { type Column, DataTable } from "@/components/ui/data-table";
import { EmptyState, OpenLink } from "@/components/ui/navigation-controls";
import { StatTile, StatTileGrid } from "@/components/ui/stat-tile";
import { useCountryScope } from "@/features/seller-countries/selected-country";
import { apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatDate, formatMoney } from "@/lib/format";

import { PayoutAccountCard } from "./payout-account-card";
import { PayoutMethodCard } from "./payout-method-card";
import { StatementStatusPill } from "./statement-parts";
import { WHOLESALE_KEY } from "./wholesale-display";

export function SupplierPaymentsPanel({ locale }: { locale: string }) {
  const user = useCurrentUser();
  const { code, ready, path } = useCountryScope();
  const settlement = useQuery({ queryKey: [...WHOLESALE_KEY, "settlement", code], queryFn: () => apiRequest<SupplierSettlementView>(path("/v1/vendor/wholesale/settlement")), enabled: ready });
  const data = settlement.data;
  if (!data) {
    return settlement.isError ? <p className="text-ink-soft">{"Payments aren't available right now."}</p> : null;
  }

  const statementColumns: readonly Column<SupplierStatementSummaryView>[] = [
    { key: "reference", header: "Statement", render: (row) => <span className="font-mono text-[15px] font-medium">{row.reference}</span> },
    { key: "status", header: "Status", render: (row) => <StatementStatusPill status={row.status} /> },
    { key: "paid", header: "Paid", render: (row) => <span className="text-ink-soft">{row.paidAt ? formatDate(row.paidAt, locale) : "—"}</span> },
    { key: "total", header: "Total", align: "right", render: (row) => <span className="tabular-nums">{formatMoney(row.totalMinor, row.currency, locale)}</span> },
    { key: "open", header: "", align: "right", render: (row) => <OpenLink href={`/purchase-orders/statements/${row.id}`} /> },
  ];
  const lotColumns: readonly Column<SettlementLotView>[] = [
    { key: "product", header: "Product", render: (row) => <span className="font-medium">{row.productName}</span> },
    { key: "unsold", header: "Unsold", align: "right", render: (row) => <span className="tabular-nums">{row.unsold}</span> },
    { key: "settle", header: "Settled by", render: (row) => <span className="text-ink-soft">{formatDate(row.settleBy, locale)}</span> },
  ];

  return (
    <div className="flex flex-col gap-5">
      <StatTileGrid>
        <StatTile tone="lime" label="Owed to you" value={formatMoney(data.owedMinor, data.currency, locale)} note="For units sold and not yet paid" dots={["orange"]} />
        <StatTile
          tone="sky"
          label="Next payment"
          value={data.nextPayoutOn ? formatDate(data.nextPayoutOn, locale) : "—"}
          note={data.nextPayoutOn ? "Statement for units past their return period" : "Nothing waiting yet"}
          dots={["yellow"]}
        />
      </StatTileGrid>
      {data.localBankAvailable ? <PayoutMethodCard settlement={data} canManage={hasPermission(user.role, "vendor.wallet.manage")} /> : null}
      {data.payoutMethod === "SWIFT" ? <PayoutAccountCard account={data.payoutAccount} canManage={hasPermission(user.role, "vendor.wallet.manage")} locale={locale} /> : null}
      <DataTable
        caption="Statements"
        columns={statementColumns}
        rows={data.statements}
        rowKey={(row) => row.id}
        empty={<EmptyState title="No statements yet" body="Your first statement appears the day after your first sale's return period ends." />}
      />
      {data.lotsDue.length > 0 ? <DataTable caption="Stock coming up for settlement" columns={lotColumns} rows={data.lotsDue} rowKey={(row) => row.lotId} empty="Nothing due" /> : null}
    </div>
  );
}
