"use client";

import { type RegisteredFulfilmentInput, wholesaleSettings } from "@/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { Field, FormAlert, Textarea } from "@/components/ui/form-controls";
import { Stamp } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { toast } from "@/lib/toast/toast-store";

import type { AdminCountry } from "./country-display";

export function RegisteredFulfilmentSetting({ country, editable }: { country: AdminCountry; editable: boolean }) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const allowed = wholesaleSettings(country.config).registeredSellersMayFulfil;
  const change = useMutation({
    mutationFn: (input: RegisteredFulfilmentInput) => apiRequest<AdminCountry>(`/v1/admin/countries/${country.code}/registered-fulfilment`, { method: "POST", body: input }),
    onSuccess: (_saved, input) => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "countries"] });
      setReason("");
      toast.success(input.allowed ? "VAT-registered sellers can now use fulfilment" : "Fulfilment closed to new VAT-registered sellers", country.name);
    },
  });

  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stamp as="h2">VAT-registered sellers</Stamp>
        <StatusPill tone={allowed ? "lime" : "cocoa"}>{allowed ? "Requests open" : "Requests closed"}</StatusPill>
      </div>
      <p className="text-small text-ink-soft">
        {allowed
          ? `Sellers registered for VAT in ${country.name} can send their VAT number and, once you've checked it, sell their own stock here.`
          : `Wholesale sellers in ${country.name} can't ask to move to fulfilment with a VAT number. You can still switch any seller on their vendor page.`}
      </p>
      {editable ? (
        <>
          <Field label="Reason for the change" hint="Turning this off only stops new requests. Sellers already verified stay on fulfilment.">
            {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} value={reason} maxLength={500} onChange={(event) => setReason(event.target.value)} className="min-h-[70px]" />}
          </Field>
          <FormAlert message={errorMessage(change.error)} />
          <div>
            <Button variant="ghost" loading={change.isPending} disabled={reason.trim().length < 3} onClick={() => change.mutate({ allowed: !allowed, reason: reason.trim() })}>
              {allowed ? "Stop new VAT-registered sellers" : "Allow VAT-registered sellers"}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
