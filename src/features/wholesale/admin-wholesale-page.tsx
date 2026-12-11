"use client";

import { hasPermission } from "@/shared";
import { useState } from "react";

import { ButtonLink } from "@/components/ui/button";
import { FilterTabs } from "@/components/ui/navigation-controls";
import { PageHeader } from "@/components/ui/page-header";
import { useCurrentUser } from "@/lib/auth/use-current-user";

import { AdminPurchaseOrdersPanel } from "./admin-purchase-orders-panel";
import { AdminSettlementLotsPanel } from "./admin-settlement-lots-panel";
import { AdminStatementsPanel } from "./admin-statements-panel";
import { AdminVatRegistrationsPanel } from "./admin-vat-registrations-panel";
import { PriceReviewPanel } from "./price-review-panel";

type Tab = "prices" | "orders" | "statements" | "settlement" | "vat";

const TABS: ReadonlyArray<{ value: Tab; label: string }> = [
  { value: "prices", label: "Prices" },
  { value: "orders", label: "Purchase orders" },
  { value: "statements", label: "Statements" },
  { value: "settlement", label: "Settlement dates" },
  { value: "vat", label: "VAT-registered sellers" },
];

export function AdminWholesalePage() {
  const user = useCurrentUser();
  const canManage = hasPermission(user.role, "wholesale.manage");
  const [tab, setTab] = useState<Tab>("prices");
  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        stamp="Wholesale"
        title="Stock we buy"
        lead="In wholesale countries Posygo buys sellers' stock and sells it as the retailer. Approve prices, send purchase orders, then pay suppliers for each unit once its return period ends."
        action={
          canManage ? (
            <ButtonLink href="/admin/wholesale/purchase-orders/new" variant="yellow" size="lg">
              New purchase order →
            </ButtonLink>
          ) : null
        }
      />
      <FilterTabs label="Wholesale view" value={tab} onChange={setTab} options={TABS} />
      {tab === "prices" ? <PriceReviewPanel canManage={canManage} /> : null}
      {tab === "orders" ? <AdminPurchaseOrdersPanel /> : null}
      {tab === "statements" ? <AdminStatementsPanel /> : null}
      {tab === "settlement" ? <AdminSettlementLotsPanel /> : null}
      {tab === "vat" ? <AdminVatRegistrationsPanel canManage={canManage} /> : null}
    </div>
  );
}
