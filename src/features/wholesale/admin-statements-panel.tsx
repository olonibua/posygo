"use client";

import {
  hasPermission,
  type ProductCountryPriceView,
  SUPPLIER_ADJUSTMENT_TYPES,
  SUPPLIER_STATEMENT_STATUSES,
  type SupplierAdjustmentInput,
  type SupplierStatementStatus,
  type SupplierStatementSummaryView,
} from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { type Column, DataTable } from "@/components/ui/data-table";
import { Field, FormAlert, Select, Textarea } from "@/components/ui/form-controls";
import { EmptyState, FilterTabs, OpenLink } from "@/components/ui/navigation-controls";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { useFormErrors } from "@/features/catalogue/form-errors";
import { MoneyField } from "@/features/finance/money-field";
import { toMinor } from "@/features/finance/money-input";
import { apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatDate, formatMoney } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { ENTRY_LABELS, STATEMENT_STATUS_DISPLAY } from "./settlement-display";
import { StatementStatusPill } from "./statement-parts";
import { WHOLESALE_KEY } from "./wholesale-display";

const LOCALE = "en-GB";

const COLUMNS: readonly Column<SupplierStatementSummaryView>[] = [
  { key: "reference", header: "Statement", render: (row) => <span className="font-mono text-[15px] font-medium">{row.reference}</span> },
  { key: "supplier", header: "Supplier", render: (row) => row.vendorName },
  { key: "status", header: "Status", render: (row) => <StatementStatusPill status={row.status} /> },
  { key: "period", header: "Sales before", render: (row) => <span className="text-ink-soft">{formatDate(row.periodEnd, LOCALE)}</span> },
  { key: "total", header: "Total", align: "right", render: (row) => <span className="tabular-nums">{formatMoney(row.totalMinor, row.currency, LOCALE)}</span> },
  { key: "open", header: "", align: "right", render: (row) => <OpenLink href={`/admin/wholesale/statements/${row.id}`} /> },
];

export function AdminStatementsPanel() {
  const user = useCurrentUser();
  const [status, setStatus] = useState<SupplierStatementStatus>("DRAFT");
  const statements = useQuery({
    queryKey: [...WHOLESALE_KEY, "admin", "statements", status],
    queryFn: () => apiRequest<SupplierStatementSummaryView[]>(`/v1/admin/wholesale/statements?status=${status}`),
  });
  return (
    <div className="flex flex-col gap-4">
      <FilterTabs label="Filter statements" value={status} onChange={setStatus} options={SUPPLIER_STATEMENT_STATUSES.map((value) => ({ value, label: STATEMENT_STATUS_DISPLAY[value].label }))} />
      <DataTable
        caption="Supplier statements"
        columns={COLUMNS}
        rows={statements.data ?? []}
        rowKey={(row) => row.id}
        empty={statements.isLoading ? "Loading statements…" : <EmptyState title="Nothing here" body="A statement is drafted each morning for every supplier with units whose return period ended." />}
      />
      {hasPermission(user.role, "finance.adjust") ? <AdjustmentForm /> : null}
    </div>
  );
}

interface Supplier {
  key: string;
  vendorId: string;
  vendorName: string;
  countryCode: string;
  currency: string;
}

function AdjustmentForm() {
  const queryClient = useQueryClient();
  const { capture, reset, errorFor, formError } = useFormErrors();
  const approved = useQuery({ queryKey: [...WHOLESALE_KEY, "admin", "prices", "APPROVED"], queryFn: () => apiRequest<ProductCountryPriceView[]>("/v1/admin/wholesale/prices?status=APPROVED") });
  const suppliers = useMemo(() => {
    const unique = new Map<string, Supplier>();
    for (const price of approved.data ?? []) {
      unique.set(`${price.vendorId}:${price.countryCode}`, {
        key: `${price.vendorId}:${price.countryCode}`,
        vendorId: price.vendorId,
        vendorName: price.vendorName,
        countryCode: price.countryCode,
        currency: price.currency,
      });
    }
    return [...unique.values()];
  }, [approved.data]);
  const [supplierKey, setSupplierKey] = useState("");
  const [type, setType] = useState<SupplierAdjustmentInput["type"]>("FAULTY_CHARGEBACK");
  const [direction, setDirection] = useState<SupplierAdjustmentInput["direction"]>("OWE_LESS");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const supplier = suppliers.find((candidate) => candidate.key === supplierKey);
  const save = useMutation({
    mutationFn: (input: SupplierAdjustmentInput) => apiRequest<void>("/v1/admin/wholesale/adjustments", { method: "POST", body: input }),
    onSuccess: () => {
      reset();
      setAmount("");
      setNote("");
      void queryClient.invalidateQueries({ queryKey: [...WHOLESALE_KEY, "admin"] });
      toast.success("Adjustment recorded", "It goes on the supplier's next statement.");
    },
    onError: capture,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (supplier) {
      save.mutate({ vendorId: supplier.vendorId, countryCode: supplier.countryCode, type, direction, amountMinor: toMinor(amount, supplier.currency) ?? 0, note: note.trim() });
    }
  }

  return (
    <Paper className="flex max-w-[880px] flex-col gap-5 px-6 py-6">
      <Stamp as="h2">Record an adjustment</Stamp>
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Supplier" error={errorFor("vendorId")}>
            {({ id, describedBy, invalid }) => (
              <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} value={supplierKey} onChange={(event) => setSupplierKey(event.target.value)}>
                <option value="">Choose a supplier</option>
                {suppliers.map((candidate) => (
                  <option key={candidate.key} value={candidate.key}>
                    {candidate.vendorName} · {candidate.countryCode}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Kind" error={errorFor("type")}>
            {({ id, describedBy }) => (
              <Select id={id} aria-describedby={describedBy} value={type} onChange={(event) => setType(event.target.value as SupplierAdjustmentInput["type"])}>
                {SUPPLIER_ADJUSTMENT_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {ENTRY_LABELS[value]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Effect" error={errorFor("direction")}>
            {({ id, describedBy }) => (
              <Select id={id} aria-describedby={describedBy} value={direction} onChange={(event) => setDirection(event.target.value as SupplierAdjustmentInput["direction"])}>
                <option value="OWE_LESS">We owe the supplier less</option>
                <option value="OWE_MORE">We owe the supplier more</option>
              </Select>
            )}
          </Field>
          <MoneyField label="Amount" currency={supplier?.currency ?? "GBP"} value={amount} error={errorFor("amountMinor")} onChange={setAmount} />
        </div>
        <Field label="Reason" hint="At least 10 characters. The supplier sees it on their statement." error={errorFor("note")}>
          {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} className="min-h-[70px]" />}
        </Field>
        <FormAlert message={formError} />
        <div>
          <Button type="submit" variant="yellow" loading={save.isPending} disabled={!supplier || note.trim().length < 10 || !toMinor(amount, supplier.currency)}>
            Record adjustment
          </Button>
        </div>
      </form>
    </Paper>
  );
}
