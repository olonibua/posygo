"use client";

import { type ProductCountryPriceView, type ProductView, WHOLESALE_CATEGORIES, type WholesaleCategory } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { Field, FormAlert, Input, Select } from "@/components/ui/form-controls";
import { NotebookNote, Paper, Stamp } from "@/components/ui/surfaces";
import { useFormErrors } from "@/features/catalogue/form-errors";
import { MoneyField } from "@/features/finance/money-field";
import { toMajorText, toMinor } from "@/features/finance/money-input";
import { useCountryScope, useSelectedCountry } from "@/features/seller-countries/selected-country";
import { apiRequest } from "@/lib/api/client";
import { formatMoney } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { useWholesaleProgramme } from "./use-wholesale";
import { PRICE_STATUS_DISPLAY, WHOLESALE_KEY } from "./wholesale-display";

interface PriceValues {
  category: WholesaleCategory | "";
  wholesale: string;
  rrp: string;
  commodityCode: string;
}

export function WholesalePriceCard({ product, canManage, locale }: { product: ProductView; canManage: boolean; locale: string }) {
  const programme = useWholesaleProgramme();
  const { country } = useSelectedCountry();
  const { code, path } = useCountryScope();
  const pricesKey = [...WHOLESALE_KEY, "prices", code];
  const prices = useQuery({ queryKey: pricesKey, queryFn: () => apiRequest<ProductCountryPriceView[]>(path("/v1/vendor/wholesale/prices")), enabled: programme.data?.commercialModel === "WHOLESALE" });

  if (programme.data?.commercialModel !== "WHOLESALE" || !country || !prices.data) {
    return null;
  }
  const current = prices.data.find((price) => price.productId === product.id) ?? null;
  return (
    <PriceForm
      key={current?.updatedAt ?? "new"}
      product={product}
      current={current}
      currency={country.currency}
      countryName={country.name}
      blockedCategories={programme.data.settings.blockedCategories}
      canManage={canManage && product.status === "ACTIVE"}
      locale={locale}
      pricesKey={pricesKey}
      path={path}
    />
  );
}

interface PriceFormProps {
  product: ProductView;
  current: ProductCountryPriceView | null;
  currency: string;
  countryName: string;
  blockedCategories: readonly WholesaleCategory[];
  canManage: boolean;
  locale: string;
  pricesKey: readonly unknown[];
  path: (base: string) => string;
}

function knownCategory(value: string | null): WholesaleCategory | "" {
  return WHOLESALE_CATEGORIES.find((category) => category === value) ?? "";
}

function PriceForm({ product, current, currency, countryName, blockedCategories, canManage, locale, pricesKey, path }: PriceFormProps) {
  const queryClient = useQueryClient();
  const { capture, reset, errorFor, formError } = useFormErrors();
  const [values, setValues] = useState<PriceValues>({
    category: knownCategory(current?.category ?? product.category),
    wholesale: current ? toMajorText(current.wholesaleMinor, currency) : "",
    rrp: current ? toMajorText(current.rrpMinor, currency) : "",
    commodityCode: current?.commodityCode ?? product.hsCode ?? "",
  });
  const save = useMutation({
    mutationFn: () =>
      apiRequest<ProductCountryPriceView>(path(`/v1/vendor/wholesale/prices/${product.id}`), {
        method: "PUT",
        body: { category: values.category, wholesaleMinor: toMinor(values.wholesale, currency) ?? 0, rrpMinor: toMinor(values.rrp, currency) ?? 0, commodityCode: values.commodityCode.trim() },
      }),
    onSuccess: () => {
      reset();
      void queryClient.invalidateQueries({ queryKey: pricesKey });
      toast.success("Sent for review", product.name);
    },
    onError: capture,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  const set = (next: Partial<PriceValues>) => setValues((previous) => ({ ...previous, ...next }));
  const display = current ? PRICE_STATUS_DISPLAY[current.status] : null;
  const blocked = values.category !== "" && blockedCategories.includes(values.category);
  const readOnly = !canManage;
  return (
    <Paper className="flex flex-col gap-4 px-6 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stamp>Selling in {countryName}</Stamp>
        {display ? <StatusPill tone={display.tone}>{display.label}</StatusPill> : null}
      </div>
      <p className="text-small text-ink-soft">We buy this product from you at your wholesale price and sell it here. Prices are reviewed before we send a purchase order.</p>
      {blocked ? (
        <NotebookNote tone="pink" tilt="none">
          <p className="text-small">
            We don&apos;t accept {values.category} in {countryName} yet.
          </p>
        </NotebookNote>
      ) : null}
      {current?.status === "REJECTED" && current.rejectedReason ? (
        <NotebookNote tone="pink" tilt="none">
          <Stamp className="text-cocoa">What to change</Stamp>
          <p className="mt-2 text-small">{current.rejectedReason}</p>
        </NotebookNote>
      ) : null}
      {current?.status === "APPROVED" && current.sellingMinor ? <p className="text-small">Customers here pay {formatMoney(current.sellingMinor, current.currency, locale)}.</p> : null}
      {readOnly ? (
        current ? (
          <p className="text-small">
            Wholesale {formatMoney(current.wholesaleMinor, current.currency, locale)} · Retail {formatMoney(current.rrpMinor, current.currency, locale)} · {current.commodityCode}
          </p>
        ) : null
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Category" error={errorFor("category")}>
              {({ id, describedBy, invalid }) => (
                <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} value={values.category} onChange={(event) => set({ category: knownCategory(event.target.value) })}>
                  <option value="">Choose a category</option>
                  {WHOLESALE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <MoneyField
              label="Wholesale price"
              hint="What we pay you per unit sold."
              currency={currency}
              value={values.wholesale}
              error={errorFor("wholesaleMinor")}
              onChange={(wholesale) => set({ wholesale })}
            />
            <MoneyField label="Retail price" hint="What you'd like customers to pay." currency={currency} value={values.rrp} error={errorFor("rrpMinor")} onChange={(rrp) => set({ rrp })} />
            <Field label="Commodity code" hint="6 to 10 digits, for customs." error={errorFor("commodityCode")}>
              {({ id, describedBy, invalid }) => (
                <Input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  inputMode="numeric"
                  value={values.commodityCode}
                  onChange={(event) => set({ commodityCode: event.target.value })}
                />
              )}
            </Field>
          </div>
          <FormAlert message={formError} />
          <div>
            <Button type="submit" variant="yellow" loading={save.isPending} disabled={blocked || values.category === ""}>
              {current ? "Update and send for review" : "Send for review"}
            </Button>
          </div>
        </form>
      )}
    </Paper>
  );
}
