"use client";

import type { LocalPayoutQuoteView, SupplierStatementDetailView } from "@/shared";
import { useMutation } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { FormAlert } from "@/components/ui/form-controls";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

export function LocalBankCard({ statement }: { statement: SupplierStatementDetailView }) {
  return (
    <Paper className="px-6 py-4">
      <Stamp>Paid to a local bank account</Stamp>
      <p className="mt-2 text-small">{statement.localBankSummary ?? "The supplier hasn't added a local bank account yet."}</p>
      <p className="mt-1 text-meta font-normal text-ink-faint">The supplier chose to be paid in their own currency through Flutterwave, not to their export account.</p>
    </Paper>
  );
}

export function LocalPaymentCard({ statement, locale, onPaid }: { statement: SupplierStatementDetailView; locale: string; onPaid: (next: SupplierStatementDetailView) => void }) {
  const confirm = useConfirm();
  const quote = useMutation({ mutationFn: () => apiRequest<LocalPayoutQuoteView>(`/v1/admin/wholesale/statements/${statement.id}/local-quote`) });
  const pay = useMutation({
    mutationFn: (expectedDestinationMinor: number) =>
      apiRequest<SupplierStatementDetailView>(`/v1/admin/wholesale/statements/${statement.id}/local-payment`, { method: "POST", body: { expectedDestinationMinor } }),
    onSuccess: (next) => {
      onPaid(next);
      toast.success("Payment sent", "We'll mark it paid when the bank confirms, and email the supplier.");
    },
  });

  async function send(current: LocalPayoutQuoteView) {
    const amount = formatMoney(current.destinationMinor, current.destinationCurrency, locale);
    const confirmed = await confirm({
      title: `Send ${amount} to ${statement.vendorName}?`,
      body: `Flutterwave takes ${formatMoney(current.sourceMinor, current.sourceCurrency, locale)} from Posygo's ${current.sourceCurrency} balance and pays ${statement.localBankSummary ?? "the supplier's account"}. A sent transfer can't be called back.`,
      confirmLabel: "Send payment",
    });
    if (confirmed) {
      pay.mutate(current.destinationMinor);
    }
  }

  const current = quote.data;
  return (
    <Paper className="flex flex-col gap-3 px-6 py-5">
      <Stamp>Pay through Flutterwave</Stamp>
      <p className="text-small text-ink-soft">
        {current
          ? `${formatMoney(current.sourceMinor, current.sourceCurrency, locale)} becomes ${formatMoney(current.destinationMinor, current.destinationCurrency, locale)} at today's rate.`
          : `Check today's rate for ${formatMoney(statement.totalMinor, statement.currency, locale)} before you send it.`}
      </p>
      <FormAlert message={errorMessage(quote.error) ?? errorMessage(pay.error)} />
      <div className="flex flex-wrap gap-2">
        <Button variant={current ? "ghost" : "lime"} loading={quote.isPending} onClick={() => quote.mutate()}>
          {current ? "Check the rate again" : "Check the rate"}
        </Button>
        {current ? (
          <Button variant="yellow" loading={pay.isPending} onClick={() => void send(current)}>
            Send {formatMoney(current.destinationMinor, current.destinationCurrency, locale)}
          </Button>
        ) : null}
      </div>
    </Paper>
  );
}
