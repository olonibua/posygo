"use client";

import type { PurchaseOrderDetailView, PurchaseOrderSummaryView } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { Field, Select } from "@/components/ui/form-controls";
import { useCountryScope } from "@/features/seller-countries/selected-country";
import { apiRequest } from "@/lib/api/client";

import { WHOLESALE_KEY } from "./wholesale-display";

export interface PurchaseOrderChoice {
  id: string;
  warehouseId: string | null;
  lines: { productId: string; quantity: number }[];
}

interface PurchaseOrderPickerProps {
  value: string;
  linesFilled: boolean;
  error?: string;
  onChoose: (choice: PurchaseOrderChoice) => void;
}

export function PurchaseOrderPicker({ value, linesFilled, error, onChoose }: PurchaseOrderPickerProps) {
  const { code, ready, path } = useCountryScope();
  const [chosen, setChosen] = useState(value);
  const [applied, setApplied] = useState(linesFilled ? value : "");
  const orders = useQuery({
    queryKey: [...WHOLESALE_KEY, "purchase-orders", code],
    queryFn: () => apiRequest<PurchaseOrderSummaryView[]>(path("/v1/vendor/wholesale/purchase-orders")),
    enabled: ready,
  });
  const detail = useQuery({
    queryKey: [...WHOLESALE_KEY, "purchase-order", chosen],
    queryFn: () => apiRequest<PurchaseOrderDetailView>(`/v1/vendor/wholesale/purchase-orders/${chosen}`),
    enabled: chosen !== "" && chosen !== applied,
  });

  useEffect(() => {
    if (detail.data && detail.data.id === chosen && chosen !== applied) {
      setApplied(chosen);
      onChoose({
        id: detail.data.id,
        warehouseId: detail.data.deliverTo?.warehouseId ?? null,
        lines: detail.data.lines.map((line) => ({ productId: line.productId, quantity: Math.max(line.quantity - line.receivedQuantity, 0) })),
      });
    }
  }, [detail.data, chosen, applied, onChoose]);

  const accepted = (orders.data ?? []).filter((order) => order.status === "ACCEPTED");
  return (
    <Field label="Purchase order" hint="Choosing it fills in the products and units we ordered." error={error}>
      {({ id, describedBy, invalid }) => (
        <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} value={chosen} onChange={(event) => setChosen(event.target.value)}>
          <option value="">{accepted.length === 0 ? "No accepted purchase orders yet" : "Choose a purchase order"}</option>
          {accepted.map((order) => (
            <option key={order.id} value={order.id}>
              {order.reference} · {order.units} units
            </option>
          ))}
        </Select>
      )}
    </Field>
  );
}
