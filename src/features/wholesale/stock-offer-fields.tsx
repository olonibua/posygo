"use client";

import { RETURN_WINDOW_DAYS, type ReturnWindowDays, SHIP_READINESS, type ShipReadiness } from "@/shared";

import { Checkbox, Field, Input, Select } from "@/components/ui/form-controls";
import { Stamp } from "@/components/ui/surfaces";

import { RETURN_WINDOW_LABELS, SHIP_READINESS_LABELS } from "./wholesale-display";

export interface StockOfferValues {
  unitsAvailable: string;
  minimumOrderUnits: string;
  shipReadiness: ShipReadiness;
  returnWindowDays: ReturnWindowDays;
  hygieneSealed: boolean;
}

interface StockOfferFieldsProps {
  values: StockOfferValues;
  countryName: string;
  errorFor: (path: string) => string | undefined;
  onChange: (next: Partial<StockOfferValues>) => void;
}

function readinessOf(value: string): ShipReadiness {
  return SHIP_READINESS.find((readiness) => readiness === value) ?? "READY_NOW";
}

function returnWindowOf(value: string): ReturnWindowDays {
  return RETURN_WINDOW_DAYS.find((days) => String(days) === value) ?? RETURN_WINDOW_DAYS[0];
}

export function StockOfferFields({ values, countryName, errorFor, onChange }: StockOfferFieldsProps) {
  return (
    <>
      <div className="flex flex-col gap-3 border-t border-line pt-5">
        <Stamp as="h2">Stock you can offer</Stamp>
        <p className="text-small text-ink-soft">Tell us how much you have, so we know what to order. You can change this any time without a new price review.</p>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Units available" hint="How many you can sell us now." error={errorFor("unitsAvailable")}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                inputMode="numeric"
                value={values.unitsAvailable}
                onChange={(event) => onChange({ unitsAvailable: event.target.value.replace(/\D/g, "") })}
              />
            )}
          </Field>
          <Field label="Minimum order" hint="Optional. Fewest units per order." error={errorFor("minimumOrderUnits")}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                inputMode="numeric"
                value={values.minimumOrderUnits}
                onChange={(event) => onChange({ minimumOrderUnits: event.target.value.replace(/\D/g, "") })}
              />
            )}
          </Field>
          <Field label="Ready to send" error={errorFor("shipReadiness")}>
            {({ id, describedBy, invalid }) => (
              <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} value={values.shipReadiness} onChange={(event) => onChange({ shipReadiness: readinessOf(event.target.value) })}>
                {SHIP_READINESS.map((readiness) => (
                  <option key={readiness} value={readiness}>
                    {SHIP_READINESS_LABELS[readiness]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      </div>
      <div className="flex flex-col gap-3 border-t border-line pt-5">
        <Stamp as="h2">Returns</Stamp>
        <p className="text-small text-ink-soft">
          Shoppers in {countryName} can return what they buy. We pay you for each unit once its return period has ended, so a longer period means waiting longer to be paid.
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Return period" hint="Counted from the day the shopper receives it." error={errorFor("returnWindowDays")}>
            {({ id, describedBy, invalid }) => (
              <Select
                id={id}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                value={String(values.returnWindowDays)}
                onChange={(event) => onChange({ returnWindowDays: returnWindowOf(event.target.value) })}
              >
                {RETURN_WINDOW_DAYS.map((days) => (
                  <option key={days} value={days}>
                    {RETURN_WINDOW_LABELS[days]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Checkbox
          label="It's sealed for hygiene, so it can't be returned once opened"
          checked={values.hygieneSealed}
          error={errorFor("hygieneSealed")}
          onChange={(event) => onChange({ hygieneSealed: event.target.checked })}
        />
      </div>
    </>
  );
}
