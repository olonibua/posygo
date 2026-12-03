"use client";

import type { PayoutBankAccountInput } from "@/shared";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input, Select } from "@/components/ui/form-controls";
import { useFormErrors } from "@/features/catalogue/form-errors";

import { usePayoutBanks, useSavePayoutBank } from "../use-storefront";

const EMPTY: PayoutBankAccountInput = { bankCode: "", accountNumber: "", accountName: "" };

export function BankPayoutForm({ onDone, onCancel }: { onDone: () => void; onCancel?: () => void }) {
  const banks = usePayoutBanks();
  const save = useSavePayoutBank();
  const { capture, reset, errorFor, formError } = useFormErrors();
  const [values, setValues] = useState<PayoutBankAccountInput>(EMPTY);
  const set = (next: Partial<PayoutBankAccountInput>) => setValues((current) => ({ ...current, ...next }));

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate(
      { ...values, accountName: values.accountName?.trim() || undefined },
      {
        onSuccess: () => {
          reset();
          onDone();
        },
        onError: capture,
      },
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Bank" error={errorFor("bankCode")}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} value={values.bankCode} disabled={!banks.data} onChange={(event) => set({ bankCode: event.target.value })}>
              <option value="">{banks.isLoading ? "Loading banks…" : "Choose your bank"}</option>
              {(banks.data ?? []).map((bank) => (
                <option key={bank.code} value={bank.code}>
                  {bank.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Account number" error={errorFor("accountNumber")}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              inputMode="numeric"
              autoComplete="off"
              aria-describedby={describedBy}
              aria-invalid={invalid}
              value={values.accountNumber}
              onChange={(event) => set({ accountNumber: event.target.value })}
            />
          )}
        </Field>
        <Field label="Name on the account" hint="Where we can, we check this with your bank for you." error={errorFor("accountName")}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} autoComplete="off" aria-describedby={describedBy} aria-invalid={invalid} value={values.accountName ?? ""} onChange={(event) => set({ accountName: event.target.value })} />
          )}
        </Field>
      </div>
      <FormAlert message={formError ?? (banks.isError ? "We couldn't load the list of banks. Try again shortly." : null)} />
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel ? (
          <Button variant="ghost" disabled={save.isPending} onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" variant="lime" loading={save.isPending} disabled={!values.bankCode || !values.accountNumber}>
          Save bank account
        </Button>
      </div>
    </form>
  );
}
