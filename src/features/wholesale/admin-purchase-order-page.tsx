"use client";

import { hasPermission, type PurchaseOrderAction, type PurchaseOrderDetailView } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Field, FormAlert, Textarea } from "@/components/ui/form-controls";
import { PageHeader } from "@/components/ui/page-header";
import { PageSkeleton } from "@/components/ui/skeleton";
import { NotebookNote, Paper, Stamp } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatMoney } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { PurchaseOrderFacts, PurchaseOrderLinesTable, PurchaseOrderStatusPill } from "./purchase-order-parts";
import { PURCHASE_ORDER_ACTION_LABELS, WHOLESALE_KEY } from "./wholesale-display";

const LOCALE = "en-GB";

export function AdminPurchaseOrderPage({ orderId }: { orderId: string }) {
  const user = useCurrentUser();
  const canManage = hasPermission(user.role, "wholesale.manage");
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const key = [...WHOLESALE_KEY, "admin", "purchase-order", orderId];
  const order = useQuery({ queryKey: key, queryFn: () => apiRequest<PurchaseOrderDetailView>(`/v1/admin/wholesale/purchase-orders/${orderId}`) });
  const act = useMutation({
    mutationFn: (input: { action: PurchaseOrderAction; reason?: string }) =>
      apiRequest<PurchaseOrderDetailView>(`/v1/admin/wholesale/purchase-orders/${orderId}/actions`, { method: "POST", body: input }),
    onSuccess: (next, input) => {
      queryClient.setQueryData(key, next);
      void queryClient.invalidateQueries({ queryKey: [...WHOLESALE_KEY, "admin", "purchase-orders"] });
      setCancelling(false);
      toast.success(input.action === "SEND" ? "Sent to the seller" : "Purchase order cancelled", next.reference);
    },
  });

  const data = order.data;
  if (!data) {
    return order.isError ? <p className="text-ink-soft">{"This purchase order isn't available."}</p> : <PageSkeleton />;
  }

  async function send(current: PurchaseOrderDetailView) {
    const confirmed = await confirm({
      title: "Send this purchase order?",
      body: `${current.vendorName} will be asked to accept ${current.units} units for ${formatMoney(current.totalMinor, current.currency, LOCALE)}. You can't edit it after sending.`,
      confirmLabel: "Send to seller",
    });
    if (confirmed) {
      act.mutate({ action: "SEND" });
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        stamp={`Wholesale · ${data.reference}`}
        title={data.vendorName}
        lead={`${data.units} units for ${formatMoney(data.totalMinor, data.currency, LOCALE)} in ${data.countryCode}.`}
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <PurchaseOrderStatusPill status={data.status} audience="admin" />
            {canManage && data.actions.includes("CANCEL") ? (
              <Button variant="ghost" disabled={act.isPending} onClick={() => setCancelling(true)}>
                {PURCHASE_ORDER_ACTION_LABELS.CANCEL}
              </Button>
            ) : null}
            {canManage && data.actions.includes("SEND") ? (
              <Button variant="yellow" loading={act.isPending && act.variables?.action === "SEND"} disabled={act.isPending} onClick={() => void send(data)}>
                {PURCHASE_ORDER_ACTION_LABELS.SEND}
              </Button>
            ) : null}
          </div>
        }
      />
      <FormAlert message={errorMessage(act.error)} />
      {data.statusReason ? (
        <NotebookNote tone="pink" tilt="none" className="max-w-[640px]">
          <Stamp className="text-cocoa">Reason</Stamp>
          <p className="mt-2 text-small">{data.statusReason}</p>
        </NotebookNote>
      ) : null}
      {cancelling ? (
        <Paper className="flex max-w-[640px] flex-col gap-4 px-6 py-5">
          <Stamp>Cancel this purchase order</Stamp>
          <Field label="Reason" hint="At least 10 characters. The seller sees this.">
            {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} value={reason} maxLength={1000} onChange={(event) => setReason(event.target.value)} className="min-h-[90px]" />}
          </Field>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="danger" loading={act.isPending} disabled={reason.trim().length < 10} onClick={() => act.mutate({ action: "CANCEL", reason: reason.trim() })}>
              Cancel order
            </Button>
            <Button variant="ghost" disabled={act.isPending} onClick={() => setCancelling(false)}>
              Keep it
            </Button>
          </div>
        </Paper>
      ) : null}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <PurchaseOrderLinesTable order={data} locale={LOCALE} />
        <PurchaseOrderFacts order={data} locale={LOCALE} />
      </div>
    </div>
  );
}
