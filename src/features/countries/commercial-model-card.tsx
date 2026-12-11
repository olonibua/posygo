"use client";

import type { ChangeCommercialModelInput, CommercialModel } from "@/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { Field, FormAlert, Textarea } from "@/components/ui/form-controls";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { toast } from "@/lib/toast/toast-store";

import { type AdminCountry, COMMERCIAL_MODEL_DISPLAY } from "./country-display";
import { HeldStockPanel } from "./held-stock-panel";
import { RegisteredFulfilmentSetting } from "./registered-fulfilment-setting";

export function CommercialModelCard({ country, editable }: { country: AdminCountry; editable: boolean }) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const next: CommercialModel = country.commercialModel === "WHOLESALE" ? "FULFILMENT" : "WHOLESALE";
  const change = useMutation({
    mutationFn: (input: ChangeCommercialModelInput) => apiRequest<AdminCountry>(`/v1/admin/countries/${country.code}/commercial-model`, { method: "POST", body: input }),
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "countries"] });
      setReason("");
      toast.success(`${saved.name} now uses ${COMMERCIAL_MODEL_DISPLAY[saved.commercialModel].label.toLowerCase()}`);
    },
  });
  const current = COMMERCIAL_MODEL_DISPLAY[country.commercialModel];

  return (
    <Paper className="flex flex-col gap-4 px-6 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stamp>How {country.name} trades</Stamp>
        <StatusPill tone={current.tone}>{current.label}</StatusPill>
      </div>
      <p className="text-small text-ink-soft">{current.description}</p>
      {editable ? (
        <>
          <Field label={`Reason for switching to ${COMMERCIAL_MODEL_DISPLAY[next].label.toLowerCase()}`} hint="Only possible when the country holds no stock and has no open purchase orders.">
            {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} value={reason} maxLength={500} onChange={(event) => setReason(event.target.value)} className="min-h-[70px]" />}
          </Field>
          {next === "WHOLESALE" ? <HeldStockPanel countryCode={country.code} countryName={country.name} reason={reason} editable={editable} /> : null}
          <FormAlert message={errorMessage(change.error)} />
          <div>
            <Button variant="ghost" loading={change.isPending} disabled={reason.trim().length < 3} onClick={() => change.mutate({ commercialModel: next, reason: reason.trim() })}>
              Switch to {COMMERCIAL_MODEL_DISPLAY[next].label.toLowerCase()}
            </Button>
          </div>
        </>
      ) : null}
      {country.commercialModel === "WHOLESALE" ? <RegisteredFulfilmentSetting country={country} editable={editable} /> : null}
    </Paper>
  );
}
