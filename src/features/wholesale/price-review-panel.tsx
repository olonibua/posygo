"use client";

import type { ProductCountryPriceView, ProductPriceStatus, TaxRules } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { type Column, DataTable } from "@/components/ui/data-table";
import { Field, FormAlert, Textarea } from "@/components/ui/form-controls";
import { EmptyState, FilterTabs } from "@/components/ui/navigation-controls";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { useAdminCountries } from "@/features/countries/admin-countries";
import { MoneyField } from "@/features/finance/money-field";
import { toMajorText, toMinor } from "@/features/finance/money-input";
import { apiRequest } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { describeOffer, describeReturns, PRICE_STATUS_DISPLAY, WHOLESALE_KEY } from "./wholesale-display";

const LOCALE = "en-GB";
const PRICES_KEY = [...WHOLESALE_KEY, "admin", "prices"];

export function PriceReviewPanel({ canManage }: { canManage: boolean }) {
  const [status, setStatus] = useState<ProductPriceStatus>("PENDING");
  const [selected, setSelected] = useState<ProductCountryPriceView | null>(null);
  const prices = useQuery({ queryKey: [...PRICES_KEY, status], queryFn: () => apiRequest<ProductCountryPriceView[]>(`/v1/admin/wholesale/prices?status=${status}`) });

  const columns: readonly Column<ProductCountryPriceView>[] = [
    {
      key: "product",
      header: "Product",
      render: (row) => (
        <span className="flex flex-col">
          <span className="font-medium">{row.productName}</span>
          <span className="text-[13px] text-ink-soft">
            {row.vendorName} · {row.category ?? "No category"}
          </span>
        </span>
      ),
    },
    { key: "country", header: "Country", render: (row) => <span className="font-mono">{row.countryCode}</span> },
    { key: "wholesale", header: "Wholesale", align: "right", render: (row) => <span className="tabular-nums">{formatMoney(row.wholesaleMinor, row.currency, LOCALE)}</span> },
    { key: "rrp", header: "Retail", align: "right", render: (row) => <span className="tabular-nums">{formatMoney(row.rrpMinor, row.currency, LOCALE)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusPill tone={PRICE_STATUS_DISPLAY[row.status].tone}>{PRICE_STATUS_DISPLAY[row.status].label}</StatusPill> },
    {
      key: "review",
      header: "",
      align: "right",
      render: (row) =>
        canManage ? (
          <div className="flex justify-end">
            <Button variant="ghost" onClick={() => setSelected(row)}>
              Review
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <FilterTabs
        label="Filter prices"
        value={status}
        onChange={(next) => {
          setStatus(next);
          setSelected(null);
        }}
        options={(Object.keys(PRICE_STATUS_DISPLAY) as ProductPriceStatus[]).map((value) => ({ value, label: PRICE_STATUS_DISPLAY[value].label }))}
      />
      <DataTable
        caption="Wholesale prices"
        columns={columns}
        rows={prices.data ?? []}
        rowKey={(row) => `${row.productId}:${row.countryCode}`}
        empty={prices.isLoading ? "Loading prices…" : <EmptyState title="Nothing to review" body="Prices sellers send for wholesale countries appear here." />}
      />
      {selected ? <PriceDecision key={`${selected.productId}:${selected.updatedAt}`} price={selected} onDone={() => setSelected(null)} /> : null}
    </div>
  );
}

function PriceDecision({ price, onDone }: { price: ProductCountryPriceView; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [selling, setSelling] = useState(toMajorText(price.sellingMinor ?? price.rrpMinor, price.currency));
  const [reason, setReason] = useState("");
  const decide = useMutation({
    mutationFn: (decision: "approve" | "reject") =>
      apiRequest<ProductCountryPriceView>(`/v1/admin/wholesale/prices/${price.productId}/${price.countryCode}/${decision}`, {
        method: "POST",
        body: decision === "approve" ? { sellingMinor: toMinor(selling, price.currency) ?? 0 } : { reason: reason.trim() },
      }),
    onSuccess: (_saved, decision) => {
      void queryClient.invalidateQueries({ queryKey: PRICES_KEY });
      toast.success(decision === "approve" ? "Price approved" : "Sent back to the seller", price.productName);
      onDone();
    },
  });
  const countries = useAdminCountries();
  const tax = countries.data?.find((country) => country.code === price.countryCode)?.config.tax;
  const sellingMinor = toMinor(selling, price.currency);
  const margin = sellingMinor === null || !tax ? null : netOfTax(sellingMinor, tax) - price.wholesaleMinor;
  const marginText =
    sellingMinor === null ? "Enter a price" : margin === null ? "Working out the margin…" : `Gross margin ${formatMoney(margin, price.currency, LOCALE)} per unit after tax, before postage and fees`;

  return (
    <Paper className="flex max-w-[720px] flex-col gap-5 px-6 py-5">
      <Stamp>
        {price.productName} · {price.vendorName}
      </Stamp>
      <p className="text-small">Stock offered: {describeOffer(price)}</p>
      <p className="text-small">Returns: {describeReturns(price)}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <MoneyField label="Selling price, incl. VAT" hint="What customers pay." currency={price.currency} value={selling} onChange={setSelling} />
        <p className="self-end pb-3 text-small text-ink-soft">{marginText}</p>
      </div>
      <Field label="Or send it back with a reason" hint="At least 10 characters. The seller sees this.">
        {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} value={reason} maxLength={1000} onChange={(event) => setReason(event.target.value)} className="min-h-[70px]" />}
      </Field>
      <FormAlert message={errorMessage(decide.error)} />
      <div className="flex flex-wrap gap-2.5">
        <Button
          variant="yellow"
          loading={decide.isPending && decide.variables === "approve"}
          disabled={decide.isPending || sellingMinor === null || sellingMinor <= 0}
          onClick={() => decide.mutate("approve")}
        >
          Approve price
        </Button>
        <Button variant="ghost" loading={decide.isPending && decide.variables === "reject"} disabled={decide.isPending || reason.trim().length < 10} onClick={() => decide.mutate("reject")}>
          Send back
        </Button>
        <Button variant="ghost" disabled={decide.isPending} onClick={onDone}>
          Close
        </Button>
      </div>
    </Paper>
  );
}

function netOfTax(grossMinor: number, tax: TaxRules): number {
  if (!tax.pricesIncludeTax || tax.model === "SALES_TAX" || tax.model === "NONE") {
    return grossMinor;
  }
  return Math.round((grossMinor * 10_000) / (10_000 + tax.standardRateBps));
}
