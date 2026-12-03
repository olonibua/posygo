"use client";

import { type SupplierPayoutMethod, type SupplierSettlementView } from "@/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { FormAlert } from "@/components/ui/form-controls";
import { FilterTabs } from "@/components/ui/navigation-controls";
import { NotebookNote, Paper, Stamp } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { BankPayoutForm } from "@/features/storefront/vendor/bank-payout-form";
import { apiRequest } from "@/lib/api/client";
import { toast } from "@/lib/toast/toast-store";

import { WHOLESALE_KEY } from "./wholesale-display";

const OPTIONS = [
  { value: "SWIFT", label: "My export account" },
  { value: "LOCAL_BANK", label: "My local bank account" },
] as const satisfies ReadonlyArray<{ value: SupplierPayoutMethod; label: string }>;

export function PayoutMethodCard({ settlement, canManage }: { settlement: SupplierSettlementView; canManage: boolean }) {
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [editingBank, setEditingBank] = useState(false);
  const refresh = () => queryClient.invalidateQueries({ queryKey: [...WHOLESALE_KEY, "settlement"] });
  const change = useMutation({
    mutationFn: (method: SupplierPayoutMethod) => apiRequest<void>("/v1/vendor/wholesale/payout-method", { method: "PUT", body: { method } }),
    onSuccess: () => {
      void refresh();
      toast.success("Payment choice saved", "It applies from your next statement.");
    },
  });

  async function choose(method: SupplierPayoutMethod) {
    const confirmed = await confirm(
      method === "LOCAL_BANK"
        ? {
            title: "Get paid into your local bank account?",
            body: "We'll convert each payment into your own currency and pay it through Flutterwave. It won't arrive in your export account, so check your bank doesn't need export payments there for your export paperwork.",
            confirmLabel: "Use my local account",
          }
        : { title: "Get paid into your export account?", body: "We'll send each payment by international transfer to the export account you add below.", confirmLabel: "Use my export account" },
    );
    if (confirmed) {
      change.mutate(method);
    }
  }

  const local = settlement.payoutMethod === "LOCAL_BANK";
  return (
    <Paper className="flex flex-col gap-4 px-6 py-5">
      <Stamp>How you&apos;re paid</Stamp>
      {canManage ? (
        <FilterTabs label="How you're paid" options={OPTIONS} value={settlement.payoutMethod} onChange={(method) => void choose(method)} />
      ) : (
        <p className="text-small">{OPTIONS.find((option) => option.value === settlement.payoutMethod)?.label}</p>
      )}
      <FormAlert message={errorMessage(change.error)} />
      {local ? (
        <>
          <p className="text-small text-ink-soft">We convert each payment into your own currency at the rate on the day we pay.</p>
          {settlement.localBankSummary && !editingBank ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-small font-medium">{settlement.localBankSummary}</p>
              {canManage ? (
                <Button variant="ghost" onClick={() => setEditingBank(true)}>
                  Change bank account
                </Button>
              ) : null}
            </div>
          ) : canManage ? (
            <BankPayoutForm
              onDone={() => {
                setEditingBank(false);
                void refresh();
              }}
              onCancel={settlement.localBankSummary ? () => setEditingBank(false) : undefined}
            />
          ) : (
            <NotebookNote tone="yellow" tilt="none">
              <p className="text-small">The account owner needs to add the bank account.</p>
            </NotebookNote>
          )}
        </>
      ) : null}
    </Paper>
  );
}
