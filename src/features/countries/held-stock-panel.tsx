"use client";

import type { HeldStockLotView } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { type Column, DataTable } from "@/components/ui/data-table";
import { FormAlert } from "@/components/ui/form-controls";
import { NotebookNote } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { toast } from "@/lib/toast/toast-store";

const COLUMNS: readonly Column<HeldStockLotView>[] = [
  { key: "vendor", header: "Seller", render: (row) => <span className="font-medium">{row.vendorName}</span> },
  { key: "product", header: "Product", render: (row) => row.productName },
  { key: "hub", header: "Hub", render: (row) => <span className="text-ink-soft">{row.warehouseName}</span> },
  { key: "available", header: "Available", align: "right", render: (row) => <span className="tabular-nums">{row.available}</span> },
  { key: "reserved", header: "Reserved", align: "right", render: (row) => <span className="tabular-nums">{row.reserved}</span> },
];

export function HeldStockPanel({ countryCode, countryName, reason, editable }: { countryCode: string; countryName: string; reason: string; editable: boolean }) {
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const key = ["admin", "countries", countryCode, "held-stock"];
  const held = useQuery({ queryKey: key, queryFn: () => apiRequest<HeldStockLotView[]>(`/v1/admin/countries/${countryCode}/held-stock`) });
  const writeOff = useMutation({
    mutationFn: () => apiRequest<HeldStockLotView[]>(`/v1/admin/countries/${countryCode}/held-stock/write-off`, { method: "POST", body: { reason: reason.trim() } }),
    onSuccess: (remaining) => {
      queryClient.setQueryData(key, remaining);
      toast.success("Stock written off", "You can switch how the country trades now.");
    },
  });

  const lots = held.data ?? [];
  if (lots.length === 0) {
    return null;
  }
  const units = lots.reduce((total, lot) => total + lot.available, 0);
  const reserved = lots.some((lot) => lot.reserved > 0);

  async function confirmWriteOff() {
    const confirmed = await confirm({
      title: `Write off ${units} ${units === 1 ? "unit" : "units"} in ${countryName}?`,
      body: "Every lot below goes to zero and its storage boxes close. The write-off and your reason are kept in the stock history. Only do this for test stock or stock that's no longer there.",
      confirmLabel: "Write off stock",
      destructive: true,
    });
    if (confirmed) {
      writeOff.mutate();
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <NotebookNote tone="yellow" tilt="none">
        <p className="text-small">{countryName} still holds this stock, so it can&apos;t switch yet. Return real sellers&apos; stock to them first.</p>
      </NotebookNote>
      <DataTable caption={`Stock held in ${countryName}`} columns={COLUMNS} rows={lots} rowKey={(row) => row.lotId} empty="No stock held" />
      <FormAlert message={errorMessage(writeOff.error)} />
      {editable ? (
        <div>
          <Button variant="ghost" loading={writeOff.isPending} disabled={reserved || reason.trim().length < 5} onClick={() => void confirmWriteOff()}>
            Write off {units} {units === 1 ? "unit" : "units"}
          </Button>
          <p className="mt-1.5 text-meta font-normal text-ink-faint">
            {reserved ? "Some units are reserved by open orders. Ship or cancel those orders first." : "Uses the reason above. Write at least 5 characters."}
          </p>
        </div>
      ) : null}
    </div>
  );
}
