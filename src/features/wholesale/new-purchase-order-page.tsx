"use client";

import type { CreatePurchaseOrderInput, ProductCountryPriceView, PurchaseOrderDetailView, WarehouseView } from "@/shared";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { type FormEvent, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input, Select, Textarea } from "@/components/ui/form-controls";
import { EmptyState } from "@/components/ui/navigation-controls";
import { PageHeader } from "@/components/ui/page-header";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { useFormErrors } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { countOf, formatMoney } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { describeOffer, WHOLESALE_KEY } from "./wholesale-display";

const LOCALE = "en-GB";

interface Supplier {
  key: string;
  vendorId: string;
  vendorName: string;
  countryCode: string;
  products: ProductCountryPriceView[];
}

function suppliersFrom(prices: readonly ProductCountryPriceView[]): Supplier[] {
  const grouped = new Map<string, Supplier>();
  for (const price of prices) {
    const key = `${price.vendorId}:${price.countryCode}`;
    const supplier = grouped.get(key) ?? { key, vendorId: price.vendorId, vendorName: price.vendorName, countryCode: price.countryCode, products: [] };
    supplier.products.push(price);
    grouped.set(key, supplier);
  }
  return [...grouped.values()].sort((a, b) => a.vendorName.localeCompare(b.vendorName));
}

export function NewPurchaseOrderPage() {
  const router = useRouter();
  const { capture, reset, errorFor, formError } = useFormErrors();
  const approved = useQuery({ queryKey: [...WHOLESALE_KEY, "admin", "prices", "APPROVED"], queryFn: () => apiRequest<ProductCountryPriceView[]>("/v1/admin/wholesale/prices?status=APPROVED") });
  const suppliers = useMemo(() => suppliersFrom(approved.data ?? []), [approved.data]);
  const [supplierKey, setSupplierKey] = useState("");
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [chosenHub, setChosenHub] = useState("");
  const warehouses = useQuery({ queryKey: ["warehouse", "warehouses"], queryFn: () => apiRequest<WarehouseView[]>("/v1/warehouse/warehouses") });
  const supplier = suppliers.find((candidate) => candidate.key === supplierKey) ?? null;
  const hubs = (warehouses.data ?? []).filter((warehouse) => warehouse.active && warehouse.countryCode === supplier?.countryCode);
  const hubId = hubs.length === 1 ? hubs[0]!.id : chosenHub;
  const lines = (supplier?.products ?? []).map((product) => ({ product, quantity: Number(quantities[product.productId] || 0) })).filter((line) => line.quantity > 0);
  const totalMinor = lines.reduce((total, line) => total + line.quantity * line.product.wholesaleMinor, 0);

  const create = useMutation({
    mutationFn: (input: CreatePurchaseOrderInput) => apiRequest<PurchaseOrderDetailView>("/v1/admin/wholesale/purchase-orders", { method: "POST", body: input }),
    onSuccess: (created) => {
      toast.success("Purchase order created", created.reference);
      router.push(`/admin/wholesale/purchase-orders/${created.id}`);
    },
    onError: capture,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!supplier) {
      return;
    }
    reset();
    create.mutate({
      vendorId: supplier.vendorId,
      countryCode: supplier.countryCode,
      warehouseId: hubId === "" ? undefined : hubId,
      note: note.trim() === "" ? undefined : note.trim(),
      lines: lines.map((line) => ({ productId: line.product.productId, quantity: line.quantity })),
    });
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader stamp="Wholesale" title="New purchase order" lead="Order stock from a seller at their approved wholesale prices. It stays a draft until you send it." />
      {approved.data && suppliers.length === 0 ? (
        <EmptyState title="No approved prices yet" body="Approve a seller's wholesale prices first, then you can order their products." />
      ) : (
        <form onSubmit={submit} className="flex max-w-[880px] flex-col gap-5" noValidate>
          <FormAlert message={formError} />
          <Paper className="flex flex-col gap-5 px-6 py-6">
            <Stamp as="h2">Seller</Stamp>
            <Field label="Seller and country" error={errorFor("vendorId")}>
              {({ id, describedBy, invalid }) => (
                <Select
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={supplierKey}
                  onChange={(event) => {
                    setSupplierKey(event.target.value);
                    setQuantities({});
                    setChosenHub("");
                  }}
                >
                  <option value="">Choose a seller</option>
                  {suppliers.map((candidate) => (
                    <option key={candidate.key} value={candidate.key}>
                      {candidate.vendorName} · {candidate.countryCode}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </Paper>
          {supplier ? (
            <Paper className="flex flex-col gap-5 px-6 py-6">
              <Stamp as="h2">Products</Stamp>
              {errorFor("lines") ? <FormAlert message={errorFor("lines") ?? null} /> : null}
              <div className="flex flex-col">
                {supplier.products.map((product) => (
                  <div key={product.productId} className="grid grid-cols-[minmax(0,1fr)_120px] items-center gap-4 border-t border-line py-3 first:border-t-0">
                    <div className="flex flex-col">
                      <span className="font-medium">{product.productName}</span>
                      <span className="text-small text-ink-soft">
                        {product.productCode} · {formatMoney(product.wholesaleMinor, product.currency, LOCALE)} each
                      </span>
                      <span className="text-small text-ink-soft">{describeOffer(product)}</span>
                    </div>
                    <Input
                      aria-label={`Units of ${product.productName}`}
                      inputMode="numeric"
                      disabled={product.unitsAvailable === 0}
                      value={quantities[product.productId] ?? ""}
                      onChange={(event) => setQuantities((current) => ({ ...current, [product.productId]: event.target.value.replace(/\D/g, "") }))}
                    />
                  </div>
                ))}
              </div>
              <p className="text-small">
                {countOf(lines.length, "product")} ·{" "}
                {countOf(
                  lines.reduce((total, line) => total + line.quantity, 0),
                  "unit",
                )}{" "}
                · <b className="font-medium">{formatMoney(totalMinor, supplier.products[0]!.currency, LOCALE)}</b>
              </p>
            </Paper>
          ) : null}
          {supplier ? (
            <Paper className="flex flex-col gap-5 px-6 py-6">
              <Stamp as="h2">Deliver to</Stamp>
              {hubs.length > 1 ? (
                <Field label="Hub" hint="The seller sends the stock here." error={errorFor("warehouseId")}>
                  {({ id, describedBy, invalid }) => (
                    <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} value={chosenHub} onChange={(event) => setChosenHub(event.target.value)}>
                      <option value="">Choose a hub</option>
                      {hubs.map((hub) => (
                        <option key={hub.id} value={hub.id}>
                          {hub.name} · {hub.city}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              ) : hubs.length === 1 ? (
                <p className="text-small">
                  {hubs[0]!.name}, {[...hubs[0]!.addressLines, hubs[0]!.city, hubs[0]!.postalCode].join(", ")}
                </p>
              ) : (
                <FormAlert message={warehouses.isLoading ? null : "No hub is open in this country yet."} />
              )}
            </Paper>
          ) : null}
          {supplier ? (
            <Paper className="flex flex-col gap-5 px-6 py-6">
              <Field label="Note for the seller" hint="Optional. Delivery timing, packaging requests and so on." error={errorFor("note")}>
                {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />}
              </Field>
            </Paper>
          ) : null}
          <div className="flex justify-end">
            <Button type="submit" variant="yellow" size="lg" loading={create.isPending} disabled={!supplier || lines.length === 0 || hubId === ""}>
              Save draft
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
