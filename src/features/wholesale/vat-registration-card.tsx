"use client";

import type { WholesaleProgrammeView } from "@/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input } from "@/components/ui/form-controls";
import { NotebookNote, Paper, Stamp } from "@/components/ui/surfaces";
import { useFormErrors } from "@/features/catalogue/form-errors";
import { countryName } from "@/features/onboarding/display";
import { useCountryScope } from "@/features/seller-countries/selected-country";
import { apiRequest } from "@/lib/api/client";
import { toast } from "@/lib/toast/toast-store";

import { WHOLESALE_KEY } from "./wholesale-display";

export function VatRegistrationCard({ programme, canManage }: { programme: WholesaleProgrammeView; canManage: boolean }) {
  const queryClient = useQueryClient();
  const { path } = useCountryScope();
  const { capture, reset, errorFor, formError } = useFormErrors();
  const [vatNumber, setVatNumber] = useState("");
  const registration = programme.vatRegistration;
  const name = countryName(programme.countryCode);
  const send = useMutation({
    mutationFn: () => apiRequest<WholesaleProgrammeView>(path("/v1/vendor/wholesale/vat-registration"), { method: "POST", body: { vatNumber } }),
    onSuccess: (next) => {
      reset();
      queryClient.setQueryData([...WHOLESALE_KEY, "programme", programme.countryCode], next);
      toast.success("VAT number sent", "We'll email you once we've checked it.");
    },
    onError: capture,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    send.mutate();
  }

  if (registration.status === "PENDING") {
    return (
      <NotebookNote tone="yellow" tilt="none">
        <Stamp className="text-cocoa">Checking your VAT number</Stamp>
        <p className="mt-2 text-small">
          We&apos;re checking {registration.vatNumber}. Once it&apos;s verified, you&apos;ll keep ownership of your stock in {name} and we&apos;ll store, pack and deliver it for a fee.
        </p>
      </NotebookNote>
    );
  }

  return (
    <Paper className="flex flex-col gap-4 px-6 py-5">
      <Stamp as="h2">Registered for VAT in {name}?</Stamp>
      <p className="text-small text-ink-soft">
        If your business is registered for VAT in {name}, you can sell your own stock here instead. You stay the seller, your customers pay you, and we store, pack and deliver for a fee.
      </p>
      {registration.status === "REJECTED" && registration.rejectedReason ? (
        <NotebookNote tone="pink" tilt="none">
          <Stamp className="text-cocoa">We couldn&apos;t verify {registration.vatNumber}</Stamp>
          <p className="mt-2 text-small">{registration.rejectedReason}</p>
        </NotebookNote>
      ) : null}
      {canManage ? (
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <Field label="VAT number" hint="We check it on GOV.UK before switching you over." error={errorFor("vatNumber")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} placeholder="GB123456789" value={vatNumber} onChange={(event) => setVatNumber(event.target.value)} />
            )}
          </Field>
          <FormAlert message={formError} />
          <div>
            <Button type="submit" variant="ghost" loading={send.isPending} disabled={vatNumber.trim().length < 9}>
              Send VAT number
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-small text-ink-soft">The account owner can send your VAT number.</p>
      )}
    </Paper>
  );
}
