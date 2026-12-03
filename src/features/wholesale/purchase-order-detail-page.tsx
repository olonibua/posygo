"use client";

import { hasPermission, type PurchaseOrderAction, type PurchaseOrderDetailView } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Field, FormAlert, Textarea } from "@/components/ui/form-controls";
import { PageHeader } from "@/components/ui/page-header";
import { PageSkeleton } from "@/components/ui/skeleton";
import { NotebookNote, Paper, Stamp } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatMoney, localeFor } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { PurchaseOrderFacts, PurchaseOrderLinesTable, PurchaseOrderStatusPill } from "./purchase-order-parts";
import { PURCHASE_ORDER_ACTION_LABELS, WHOLESALE_KEY } from "./wholesale-display";

export function PurchaseOrderDetailPage({ orderId }: { orderId: string }) {
  const user = useCurrentUser();
  const locale = localeFor(user.countryCode);
  const canManage = hasPermission(user.role, "vendor.stock.manage");
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const key = [...WHOLESALE_KEY, "purchase-order", orderId];
  const order = useQuery({ queryKey: key, queryFn: () => apiRequest<PurchaseOrderDetailView>(`/v1/vendor/wholesale/purchase-orders/${orderId}`) });
  const act = useMutation({
    mutationFn: (input: { action: PurchaseOrderAction; reason?: string }) =>
      apiRequest<PurchaseOrderDetailView>(`/v1/vendor/wholesale/purchase-orders/${orderId}/actions`, { method: "POST", body: input }),
    onSuccess: (next, input) => {
      queryClient.setQueryData(key, next);
      void queryClient.invalidateQueries({ queryKey: [...WHOLESALE_KEY, "purchase-orders"] });
      setDeclining(false);
      toast.success(input.action === "ACCEPT" ? "Purchase order accepted" : "Purchase order declined", next.reference);
    },
  });

  const data = order.data;
  if (!data) {
    return order.isError ? <p className="text-ink-soft">{"This purchase order isn't available."}</p> : <PageSkeleton />;
  }

  async function accept(current: PurchaseOrderDetailView) {
    const confirmed = await confirm({
      title: "Accept this purchase order?",
      body: `You're agreeing to send ${current.units} units for ${formatMoney(current.totalMinor, current.currency, locale)}. We own the stock once it's counted at the hub.`,
      confirmLabel: "Accept order",
    });
    if (confirmed) {
      act.mutate({ action: "ACCEPT" });
    }
  }

  const canRespond = canManage && data.actions.includes("ACCEPT");
  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        stamp={`Purchase orders · ${data.reference}`}
        title="Purchase order"
        lead={`${data.units} units for ${formatMoney(data.totalMinor, data.currency, locale)}.`}
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <PurchaseOrderStatusPill status={data.status} />
            {canRespond ? (
              <>
                <Button variant="ghost" disabled={act.isPending} onClick={() => setDeclining(true)}>
                  {PURCHASE_ORDER_ACTION_LABELS.REJECT}
                </Button>
                <Button variant="yellow" loading={act.isPending && act.variables?.action === "ACCEPT"} disabled={act.isPending} onClick={() => void accept(data)}>
                  {PURCHASE_ORDER_ACTION_LABELS.ACCEPT}
                </Button>
              </>
            ) : null}
            {data.status === "ACCEPTED" && canManage ? (
              <ButtonLink href={`/inbound/new?purchaseOrder=${data.id}`} variant="yellow">
                Send this stock →
              </ButtonLink>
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
      {declining ? (
        <Paper className="flex max-w-[640px] flex-col gap-4 px-6 py-5">
          <Stamp>Decline this purchase order</Stamp>
          <Field label="Tell us why" hint="For example, a product is out of stock or the quantity is too high.">
            {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} value={reason} maxLength={1000} onChange={(event) => setReason(event.target.value)} className="min-h-[90px]" />}
          </Field>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="danger" loading={act.isPending} disabled={reason.trim().length < 10} onClick={() => act.mutate({ action: "REJECT", reason: reason.trim() })}>
              Decline order
            </Button>
            <Button variant="ghost" disabled={act.isPending} onClick={() => setDeclining(false)}>
              Keep it
            </Button>
          </div>
        </Paper>
      ) : null}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <PurchaseOrderLinesTable order={data} locale={locale} />
        <PurchaseOrderFacts order={data} locale={locale} />
      </div>
    </div>
  );
}
