"use client";

import { hasPermission, type PurchaseOrderStatus, type PurchaseOrderSummaryView } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { type Column, DataTable } from "@/components/ui/data-table";
import { EmptyState, FilterTabs, OpenLink } from "@/components/ui/navigation-controls";
import { PageHeader } from "@/components/ui/page-header";
import { PageSkeleton } from "@/components/ui/skeleton";
import { NotebookNote, Stamp } from "@/components/ui/surfaces";
import { useCountryScope } from "@/features/seller-countries/selected-country";
import { apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatDate, formatMoney, localeFor } from "@/lib/format";

import { PurchaseOrderStatusPill } from "./purchase-order-parts";
import { SupplierPaymentsPanel } from "./supplier-payments-panel";
import { SupplyAgreementCard } from "./supply-agreement-card";
import { useWholesaleProgramme } from "./use-wholesale";
import { VatRegistrationCard } from "./vat-registration-card";
import { WHOLESALE_KEY } from "./wholesale-display";

type Group = "action" | "open" | "done";

const GROUPS: Record<Group, { label: string; statuses: readonly PurchaseOrderStatus[] }> = {
  action: { label: "Waiting for you", statuses: ["SENT"] },
  open: { label: "Accepted", statuses: ["ACCEPTED"] },
  done: { label: "Finished", statuses: ["RECEIVED", "REJECTED", "CANCELLED"] },
};

export function PurchaseOrdersPage() {
  const user = useCurrentUser();
  const locale = localeFor(user.countryCode);
  const [group, setGroup] = useState<Group>("action");
  const [view, setView] = useState<"orders" | "payments">("orders");
  const { code, ready, path } = useCountryScope();
  const programme = useWholesaleProgramme();
  const wholesale = programme.data?.commercialModel === "WHOLESALE";
  const orders = useQuery({
    queryKey: [...WHOLESALE_KEY, "purchase-orders", code],
    queryFn: () => apiRequest<PurchaseOrderSummaryView[]>(path("/v1/vendor/wholesale/purchase-orders")),
    enabled: ready && wholesale,
  });

  if (!programme.data) {
    return programme.isError ? <p className="text-ink-soft">{"Purchase orders aren't available right now."}</p> : <PageSkeleton />;
  }

  const columns: readonly Column<PurchaseOrderSummaryView>[] = [
    { key: "reference", header: "Reference", render: (row) => <span className="font-mono text-[15px] font-medium">{row.reference}</span> },
    { key: "status", header: "Status", render: (row) => <PurchaseOrderStatusPill status={row.status} /> },
    { key: "sent", header: "Sent", render: (row) => <span className="text-ink-soft">{row.sentAt ? formatDate(row.sentAt, locale) : "—"}</span> },
    { key: "units", header: "Units", align: "right", render: (row) => <span className="tabular-nums">{row.units}</span> },
    { key: "total", header: "Total", align: "right", render: (row) => <span className="tabular-nums">{formatMoney(row.totalMinor, row.currency, locale)}</span> },
    { key: "open", header: "", align: "right", render: (row) => <OpenLink href={`/purchase-orders/${row.id}`} /> },
  ];
  const all = orders.data ?? [];
  const inGroup = (target: Group) => all.filter((row) => GROUPS[target].statuses.includes(row.status));

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        stamp="Purchase orders"
        title="Stock we're buying from you"
        lead="We buy your stock for this country, sell it to customers here and pay you for each unit once its return period ends."
      />
      {wholesale ? (
        <>
          {programme.data.settings.registeredSellersMayFulfil ? <VatRegistrationCard programme={programme.data} canManage={hasPermission(user.role, "vendor.markets.manage")} /> : null}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <SupplyAgreementCard programme={programme.data} canSign={hasPermission(user.role, "vendor.markets.manage")} locale={locale} />
            <NotebookNote tone="yellow" tilt="none">
              <Stamp className="text-cocoa">How payment works</Stamp>
              <p className="mt-2 text-small">
                We pay you for each unit sold once the customer&apos;s return period has ended. You get a statement the day after, and we pay it once we&apos;ve checked it. Within{" "}
                {programme.data.settings.settlementDays} days of a delivery arriving, we pay for anything still unsold or send it back to you at our cost.
              </p>
            </NotebookNote>
          </div>
          <FilterTabs
            label="Purchase orders or payments"
            value={view}
            onChange={setView}
            options={[
              { value: "orders", label: "Purchase orders" },
              { value: "payments", label: "Payments" },
            ]}
          />
          {view === "payments" ? (
            <SupplierPaymentsPanel locale={locale} />
          ) : (
            <>
              <FilterTabs
                label="Filter purchase orders"
                value={group}
                onChange={setGroup}
                options={(Object.keys(GROUPS) as Group[]).map((value) => ({ value, label: GROUPS[value].label, count: inGroup(value).length }))}
              />
              <DataTable
                caption="Purchase orders"
                columns={columns}
                rows={inGroup(group)}
                rowKey={(row) => row.id}
                empty={orders.isLoading ? "Loading purchase orders…" : <EmptyState title="Nothing here" body="When we order stock from you, the purchase order appears here for you to accept." />}
              />
            </>
          )}
        </>
      ) : (
        <EmptyState
          title={programme.data.vatRegistration.status === "VERIFIED" ? "You sell your own stock here" : "Not used in this country"}
          body={
            programme.data.vatRegistration.status === "VERIFIED"
              ? `Your VAT number ${programme.data.vatRegistration.vatNumber ?? ""} is verified, so in this country you keep ownership of your stock and pay storage and packing fees.`
              : "In this country you keep ownership of your stock and pay storage and packing fees. Choose another country at the top of the page to see its purchase orders."
          }
        />
      )}
    </div>
  );
}
