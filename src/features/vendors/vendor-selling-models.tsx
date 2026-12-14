"use client";

import type { ChangeSellingModelInput, CommercialModel, VendorSellingModelView } from "@/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { Field, FormAlert, Textarea } from "@/components/ui/form-controls";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { countryName } from "@/features/onboarding/display";
import { SELLING_MODEL_OPTIONS } from "@/features/seller-countries/selling-model-picker";
import { apiRequest } from "@/lib/api/client";
import { toast } from "@/lib/toast/toast-store";

const TONE: Record<CommercialModel, "sky" | "orange"> = { FULFILMENT: "sky", WHOLESALE: "orange" };

export function VendorSellingModels({ vendorId, models, editable }: { vendorId: string; models: readonly VendorSellingModelView[]; editable: boolean }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-h3">How they sell</h2>
      <p className="max-w-[640px] text-small text-ink-soft">Fulfilment: they keep their stock and pay fees. Wholesale: Posygo buys their stock and sells it.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {models.map((entry) => (
          <SellingModelCard key={entry.countryCode} vendorId={vendorId} entry={entry} editable={editable} />
        ))}
      </div>
    </section>
  );
}

function SellingModelCard({ vendorId, entry, editable }: { vendorId: string; entry: VendorSellingModelView; editable: boolean }) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const next: CommercialModel = entry.model === "WHOLESALE" ? "FULFILMENT" : "WHOLESALE";
  const name = countryName(entry.countryCode);
  const change = useMutation({
    mutationFn: (input: ChangeSellingModelInput) => apiRequest<VendorSellingModelView>(`/v1/admin/vendors/${vendorId}/countries/${entry.countryCode}/selling-model`, { method: "POST", body: input }),
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "vendors", vendorId] });
      setReason("");
      toast.success(`Now on ${SELLING_MODEL_OPTIONS[saved.model].label.toLowerCase()} in ${name}`);
    },
  });
  const canSwitch = editable && (next === "FULFILMENT" || entry.wholesaleOffered);

  return (
    <Paper className="flex flex-col gap-3 px-6 py-5 text-small">
      <div className="flex items-center justify-between gap-3">
        <Stamp>{name}</Stamp>
        <StatusPill tone={TONE[entry.model]}>{SELLING_MODEL_OPTIONS[entry.model].label}</StatusPill>
      </div>
      <p className="text-ink-soft">{SELLING_MODEL_OPTIONS[entry.model].summary}</p>
      {editable && !canSwitch ? <p className="text-ink-faint">Posygo doesn&apos;t buy stock in {name}, so this seller can only use fulfilment here.</p> : null}
      {canSwitch ? (
        <>
          <Field label={`Reason for moving them to ${SELLING_MODEL_OPTIONS[next].label.toLowerCase()}`} hint="Saved in the audit log.">
            {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} value={reason} maxLength={500} onChange={(event) => setReason(event.target.value)} className="min-h-[70px]" />}
          </Field>
          <FormAlert message={errorMessage(change.error)} />
          <div>
            <Button variant="ghost" loading={change.isPending} disabled={reason.trim().length < 3} onClick={() => change.mutate({ model: next, reason: reason.trim() })}>
              Switch to {SELLING_MODEL_OPTIONS[next].label.toLowerCase()}
            </Button>
          </div>
        </>
      ) : null}
    </Paper>
  );
}
