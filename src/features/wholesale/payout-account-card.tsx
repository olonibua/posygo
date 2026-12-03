"use client";

import { SUPPLIER_PAYOUT_CURRENCIES, type SupplierPayoutAccountInput, type SupplierPayoutAccountView, type SupplierPayoutCurrency } from "@/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { Field, FormAlert, Input, Select } from "@/components/ui/form-controls";
import { NotebookNote, Paper, Stamp } from "@/components/ui/surfaces";
import { useFormErrors } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { formatDate } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { WHOLESALE_KEY } from "./wholesale-display";

const EMPTY: SupplierPayoutAccountInput = { accountName: "", bankName: "", bankAddress: "", swiftCode: "", accountNumber: "", currency: "USD" };

export function PayoutAccountCard({ account, canManage, locale }: { account: SupplierPayoutAccountView | null; canManage: boolean; locale: string }) {
  const [editing, setEditing] = useState(account === null);
  const held = account ? new Date(account.holdUntil) > new Date() : false;
  return (
    <Paper className="flex flex-col gap-4 px-6 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stamp>Where we pay you</Stamp>
        {account ? held ? <StatusPill tone="yellow">Checking new details</StatusPill> : <StatusPill tone="lime">Ready</StatusPill> : <StatusPill tone="sky">To add</StatusPill>}
      </div>
      <p className="text-small text-ink-soft">Use your export account, the one your bank links to your export paperwork, so each payment can be matched to the goods you sent.</p>
      {account && !editing ? (
        <>
          <p className="text-small">
            {account.accountName} · {account.bankName} · account ending {account.accountLast4} · {account.currency}
          </p>
          {held ? (
            <NotebookNote tone="yellow" tilt="none">
              <p className="text-small">For your safety, we won&apos;t pay into these details before {formatDate(account.holdUntil, locale)}.</p>
            </NotebookNote>
          ) : null}
          {canManage ? (
            <div>
              <Button variant="ghost" onClick={() => setEditing(true)}>
                Change bank details
              </Button>
            </div>
          ) : null}
        </>
      ) : canManage ? (
        <AccountForm account={account} onDone={() => setEditing(false)} />
      ) : (
        <p className="text-small text-ink-soft">The account owner can add bank details.</p>
      )}
    </Paper>
  );
}

function AccountForm({ account, onDone }: { account: SupplierPayoutAccountView | null; onDone: () => void }) {
  const queryClient = useQueryClient();
  const { capture, reset, errorFor, formError } = useFormErrors();
  const [values, setValues] = useState<SupplierPayoutAccountInput>(() =>
    account ? { accountName: account.accountName, bankName: account.bankName, bankAddress: account.bankAddress, swiftCode: account.swiftCode, accountNumber: "", currency: account.currency } : EMPTY,
  );
  const save = useMutation({
    mutationFn: () => apiRequest<SupplierPayoutAccountView>("/v1/vendor/wholesale/payout-account", { method: "PUT", body: values }),
    onSuccess: () => {
      reset();
      void queryClient.invalidateQueries({ queryKey: [...WHOLESALE_KEY, "settlement"] });
      toast.success("Bank details saved", "We'll email you to confirm the change.");
      onDone();
    },
    onError: capture,
  });
  const set = (next: Partial<SupplierPayoutAccountInput>) => setValues((current) => ({ ...current, ...next }));

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  const text = (key: Exclude<keyof SupplierPayoutAccountInput, "currency">, label: string, hint?: string) => (
    <Field label={label} hint={hint} error={errorFor(key)}>
      {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} value={values[key]} onChange={(event) => set({ [key]: event.target.value })} />}
    </Field>
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        {text("accountName", "Account name", "Exactly as your bank shows it.")}
        {text("bankName", "Bank name")}
        {text("swiftCode", "SWIFT/BIC code", "8 or 11 characters.")}
        {text("accountNumber", "Account number", account ? `Enter it again to save. It currently ends ${account.accountLast4}.` : undefined)}
        <Field label="Account currency" error={errorFor("currency")}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} value={values.currency} onChange={(event) => set({ currency: event.target.value as SupplierPayoutCurrency })}>
              {SUPPLIER_PAYOUT_CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {text("bankAddress", "Bank branch address")}
      </div>
      <FormAlert message={formError} />
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" variant="yellow" loading={save.isPending}>
          Save bank details
        </Button>
        {account ? (
          <Button variant="ghost" disabled={save.isPending} onClick={onDone}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
