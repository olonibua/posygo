"use client";

import { hasPermission, type LotSettlementInput, type SettlementLotView } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { type Column, DataTable } from "@/components/ui/data-table";
import { FormAlert } from "@/components/ui/form-controls";
import { EmptyState } from "@/components/ui/navigation-controls";
import { errorMessage } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatDate, formatMoney } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { WHOLESALE_KEY } from "./wholesale-display";

const LOCALE = "en-GB";
const LOTS_KEY = [...WHOLESALE_KEY, "admin", "settlement-lots"];

export function AdminSettlementLotsPanel() {
  const user = useCurrentUser();
  const canManage = hasPermission(user.role, "wholesale.manage");
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const lots = useQuery({ queryKey: LOTS_KEY, queryFn: () => apiRequest<SettlementLotView[]>("/v1/admin/wholesale/settlement-lots?withinDays=30") });
  const decide = useMutation({
    mutationFn: ({ lotId, input }: { lotId: string; input: LotSettlementInput }) => apiRequest<void>(`/v1/admin/wholesale/settlement-lots/${lotId}/decision`, { method: "POST", body: input }),
    onSuccess: (_result, { input }) => {
      void queryClient.invalidateQueries({ queryKey: LOTS_KEY });
      toast.success(input.decision === "BUY_OUT" ? "Added to the supplier's next statement" : "Marked to send back");
    },
  });

  async function settle(lot: SettlementLotView, decision: LotSettlementInput["decision"]) {
    const buyOut = decision === "BUY_OUT";
    const confirmed = await confirm({
      title: buyOut ? "Pay for the unsold units?" : "Send the unsold units back?",
      body: buyOut
        ? `${lot.vendorName} will be paid ${formatMoney(lot.unsold * lot.unitCostMinor, lot.currency, LOCALE)} for ${lot.unsold} units on their next statement. The stock stays ours to sell.`
        : `${lot.unsold} units come off sale and go back to ${lot.vendorName} at our cost. Arrange the return from Returns.`,
      confirmLabel: buyOut ? "Pay for them" : "Send them back",
      destructive: !buyOut,
    });
    if (confirmed) {
      decide.mutate({ lotId: lot.lotId, input: { decision } });
    }
  }

  const columns: readonly Column<SettlementLotView>[] = [
    {
      key: "product",
      header: "Stock",
      render: (row) => (
        <span className="flex flex-col">
          <span className="font-medium">{row.productName}</span>
          <span className="font-mono text-meta text-ink-faint">
            {row.lotCode} · {row.vendorName}
          </span>
        </span>
      ),
    },
    { key: "unsold", header: "Unsold", align: "right", render: (row) => <span className="tabular-nums">{row.unsold}</span> },
    { key: "value", header: "Cost", align: "right", render: (row) => <span className="tabular-nums">{formatMoney(row.unsold * row.unitCostMinor, row.currency, LOCALE)}</span> },
    { key: "due", header: "Settle by", render: (row) => <span className="text-ink-soft">{formatDate(row.settleBy, LOCALE)}</span> },
    {
      key: "decide",
      header: "",
      align: "right",
      render: (row) =>
        canManage ? (
          <div className="flex justify-end gap-2">
            <Button variant="ghost" disabled={decide.isPending} onClick={() => void settle(row, "RETURN")}>
              Send back
            </Button>
            <Button variant="yellow" disabled={decide.isPending} onClick={() => void settle(row, "BUY_OUT")}>
              Pay for it
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <FormAlert message={errorMessage(decide.error)} />
      <DataTable
        caption="Stock due for settlement in the next 30 days"
        columns={columns}
        rows={lots.data ?? []}
        rowKey={(row) => row.lotId}
        empty={lots.isLoading ? "Loading stock…" : <EmptyState title="Nothing due" body="Bought stock appears here 30 days before its settlement date." />}
      />
    </div>
  );
}
