"use client";

import { hasPermission, type RecordSupplierPaymentInput, SUPPLIER_PAYMENT_RAILS, type SupplierPaymentRail, type SupplierStatementDetailView } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Field, FormAlert, Input, Select } from "@/components/ui/form-controls";
import { PageHeader } from "@/components/ui/page-header";
import { PageSkeleton } from "@/components/ui/skeleton";
import { NotebookNote, Paper, Stamp } from "@/components/ui/surfaces";
import { errorMessage, useFormErrors } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatDate, formatMoney } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { LocalBankCard, LocalPaymentCard } from "./local-payment-card";
import { RAIL_LABELS } from "./settlement-display";
import { StatementEntriesTable, StatementStatusPill } from "./statement-parts";
import { WHOLESALE_KEY } from "./wholesale-display";

const LOCALE = "en-GB";

export function AdminStatementPage({ statementId }: { statementId: string }) {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const key = [...WHOLESALE_KEY, "admin", "statement", statementId];
  const statement = useQuery({ queryKey: key, queryFn: () => apiRequest<SupplierStatementDetailView>(`/v1/admin/wholesale/statements/${statementId}`) });
  const store = (next: SupplierStatementDetailView) => {
    queryClient.setQueryData(key, next);
    void queryClient.invalidateQueries({ queryKey: [...WHOLESALE_KEY, "admin", "statements"] });
  };
  const approve = useMutation({
    mutationFn: () => apiRequest<SupplierStatementDetailView>(`/v1/admin/wholesale/statements/${statementId}/approve`, { method: "POST" }),
    onSuccess: (next) => {
      store(next);
      toast.success("Statement approved", "Someone else records the payment once it's sent.");
    },
  });

  const data = statement.data;
  if (!data) {
    return statement.isError ? <p className="text-ink-soft">{"This statement isn't available."}</p> : <PageSkeleton />;
  }

  async function confirmApprove(current: SupplierStatementDetailView) {
    const confirmed = await confirm({
      title: "Approve this statement?",
      body: `${formatMoney(current.totalMinor, current.currency, LOCALE)} for ${current.vendorName}. Check every line first. A different team member records the payment.`,
      confirmLabel: "Approve",
    });
    if (confirmed) {
      approve.mutate();
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        stamp={`Wholesale · ${data.reference}`}
        title={data.vendorName}
        lead={`${formatMoney(data.totalMinor, data.currency, LOCALE)} for units sold before ${formatDate(data.periodEnd, LOCALE)}.`}
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <StatementStatusPill status={data.status} />
            {data.status === "DRAFT" && hasPermission(user.role, "finance.approve") ? (
              <Button variant="yellow" loading={approve.isPending} onClick={() => void confirmApprove(data)}>
                Approve statement
              </Button>
            ) : null}
          </div>
        }
      />
      <FormAlert message={errorMessage(approve.error)} />
      {data.blocker ? (
        <NotebookNote tone="pink" tilt="none" className="max-w-[640px]">
          <p className="text-small">{data.blocker}</p>
        </NotebookNote>
      ) : null}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <StatementEntriesTable statement={data} locale={LOCALE} />
        <div className="flex flex-col gap-5">
          {data.payoutMethod === "LOCAL_BANK" ? <LocalBankCard statement={data} /> : <BankDetailsCard statement={data} canReveal={hasPermission(user.role, "finance.approve")} />}
          {data.status === "PAYING" ? (
            <NotebookNote tone="yellow" tilt="none">
              <p className="text-small">Sent through Flutterwave. We&apos;ll mark it paid when the supplier&apos;s bank confirms.</p>
            </NotebookNote>
          ) : null}
          {data.status === "PAID" ? (
            <Paper className="px-6 py-4">
              <Stamp>Paid</Stamp>
              <p className="mt-2 text-small">
                {data.paidAt ? formatDate(data.paidAt, LOCALE) : ""} · {data.paymentRail ? (RAIL_LABELS[data.paymentRail as SupplierPaymentRail] ?? data.paymentRail) : ""} · {data.paymentReference}
              </p>
              {data.paidAmountMinor && data.paidCurrency ? <p className="mt-1 text-small">Received as {formatMoney(data.paidAmountMinor, data.paidCurrency, LOCALE)}</p> : null}
            </Paper>
          ) : null}
          {data.payable && hasPermission(user.role, "wholesale.manage") ? (
            data.payoutMethod === "LOCAL_BANK" ? (
              <LocalPaymentCard statement={data} locale={LOCALE} onPaid={store} />
            ) : (
              <PaymentForm statementId={data.id} onPaid={store} />
            )
          ) : null}
        </div>
      </div>
    </div>
  );
}

function BankDetailsCard({ statement, canReveal }: { statement: SupplierStatementDetailView; canReveal: boolean }) {
  const account = statement.payoutAccount;
  const reveal = useMutation({ mutationFn: () => apiRequest<{ accountNumber: string }>(`/v1/admin/wholesale/payout-accounts/${statement.vendorId}/reveal`, { method: "POST" }) });
  if (!account) {
    return (
      <Paper className="px-6 py-4">
        <Stamp>Bank details</Stamp>
        <p className="mt-2 text-small text-ink-soft">The supplier hasn&apos;t added bank details yet.</p>
      </Paper>
    );
  }
  const rows: Array<[string, string]> = [
    ["Account name", account.accountName],
    ["Bank", account.bankName],
    ["Branch address", account.bankAddress],
    ["SWIFT/BIC", account.swiftCode],
    ["Account number", reveal.data?.accountNumber ?? `•••• ${account.accountLast4}`],
    ["Currency", account.currency],
    ["Changed", formatDate(account.changedAt, LOCALE)],
  ];
  return (
    <Paper className="px-6 py-4">
      <Stamp>Bank details</Stamp>
      <dl className="mt-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 border-t border-line py-2.5 text-small first:border-t-0">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="text-right font-mono">{value}</dd>
          </div>
        ))}
      </dl>
      <FormAlert message={errorMessage(reveal.error)} />
      {canReveal && !reveal.data ? (
        <Button variant="ghost" className="mt-3" loading={reveal.isPending} onClick={() => reveal.mutate()}>
          Show full account number
        </Button>
      ) : null}
      {reveal.data && statement.status === "APPROVED" ? (
        <Button variant="ghost" className="mt-3" onClick={() => void copyWire(statement, reveal.data.accountNumber)}>
          Copy wire instruction
        </Button>
      ) : null}
    </Paper>
  );
}

async function copyWire(statement: SupplierStatementDetailView, accountNumber: string) {
  const account = statement.payoutAccount!;
  const lines = [
    `Amount: ${formatMoney(statement.totalMinor, statement.currency, LOCALE)} (${statement.currency})`,
    `Beneficiary: ${account.accountName}`,
    `Account number: ${accountNumber}`,
    `Account currency: ${account.currency}`,
    `Bank: ${account.bankName}`,
    `Bank address: ${account.bankAddress}`,
    `SWIFT/BIC: ${account.swiftCode}`,
    `Payment reference: ${statement.reference}`,
    `Purpose: Payment for goods supplied under statement ${statement.reference}`,
  ];
  try {
    await navigator.clipboard.writeText(lines.join("\n"));
    toast.success("Wire instruction copied", "Paste it into the bank's payment form, then record the payment here.");
  } catch {
    toast.error("Couldn't copy", "Your browser blocked the clipboard. Copy the details from the card instead.");
  }
}

function PaymentForm({ statementId, onPaid }: { statementId: string; onPaid: (next: SupplierStatementDetailView) => void }) {
  const { capture, reset, errorFor, formError } = useFormErrors();
  const [values, setValues] = useState<RecordSupplierPaymentInput>({ rail: "BANK_TRANSFER", paymentReference: "", exportReference: "" });
  const record = useMutation({
    mutationFn: () =>
      apiRequest<SupplierStatementDetailView>(`/v1/admin/wholesale/statements/${statementId}/payment`, {
        method: "POST",
        body: { ...values, exportReference: values.exportReference?.trim() || undefined },
      }),
    onSuccess: (next) => {
      reset();
      onPaid(next);
      toast.success("Payment recorded", "We've emailed the supplier.");
    },
    onError: capture,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    record.mutate();
  }

  return (
    <Paper className="flex flex-col gap-4 px-6 py-5">
      <Stamp>Record the payment</Stamp>
      <p className="text-small text-ink-soft">Send the money from the bank or payment provider first, then record it here.</p>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Sent with" error={errorFor("rail")}>
          {({ id, describedBy }) => (
            <Select id={id} aria-describedby={describedBy} value={values.rail} onChange={(event) => setValues((current) => ({ ...current, rail: event.target.value as SupplierPaymentRail }))}>
              {SUPPLIER_PAYMENT_RAILS.map((rail) => (
                <option key={rail} value={rail}>
                  {RAIL_LABELS[rail]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Payment reference" hint="The transfer reference from the bank or provider." error={errorFor("paymentReference")}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              value={values.paymentReference}
              onChange={(event) => setValues((current) => ({ ...current, paymentReference: event.target.value }))}
            />
          )}
        </Field>
        <Field label="Export reference (optional)" hint="The supplier's Form NXP number, if they gave one." error={errorFor("exportReference")}>
          {({ id, describedBy }) => (
            <Input id={id} aria-describedby={describedBy} value={values.exportReference ?? ""} onChange={(event) => setValues((current) => ({ ...current, exportReference: event.target.value }))} />
          )}
        </Field>
        <FormAlert message={formError} />
        <div>
          <Button type="submit" variant="yellow" loading={record.isPending} disabled={values.paymentReference.trim().length < 4}>
            Record payment
          </Button>
        </div>
      </form>
    </Paper>
  );
}
