"use client";

import type { SignatureInput, WholesaleProgrammeView } from "@/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { AgreementSigning } from "@/features/agreements/agreement-signing";
import { countryName } from "@/features/onboarding/display";
import { useCountryScope } from "@/features/seller-countries/selected-country";
import { apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatDateTime } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { WHOLESALE_KEY } from "./wholesale-display";

export function SupplyAgreementCard({ programme, canSign, locale }: { programme: WholesaleProgrammeView; canSign: boolean; locale: string }) {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const { path } = useCountryScope();
  const [open, setOpen] = useState(false);
  const agreement = programme.agreement;
  const sign = useMutation({
    mutationFn: ({ documentId, signature }: { documentId: string; signature: SignatureInput }) =>
      apiRequest<WholesaleProgrammeView>(path(`/v1/vendor/wholesale/agreement/${documentId}/accept`), { method: "POST", body: { signature } }),
    onSuccess: (next) => {
      queryClient.setQueryData([...WHOLESALE_KEY, "programme", programme.countryCode], next);
      toast.success("Supply agreement signed");
    },
  });

  if (!agreement) {
    return (
      <Paper className="px-6 py-5">
        <Stamp>Supply agreement</Stamp>
        <p className="mt-2 text-small text-ink-soft">The supply agreement for this country isn&apos;t published yet. We&apos;ll email you when it&apos;s ready to sign.</p>
      </Paper>
    );
  }

  return (
    <Paper className="flex flex-col gap-3 px-6 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stamp>Supply agreement · version {agreement.document.version}</Stamp>
        {agreement.acceptedAt ? <StatusPill tone="lime">Signed</StatusPill> : <StatusPill tone="sky">To sign</StatusPill>}
      </div>
      {agreement.acceptedAt ? (
        <p className="text-small">Signed on {formatDateTime(agreement.acceptedAt, locale)}.</p>
      ) : (
        <p className="text-small text-ink-soft">Sign it before you accept your first purchase order. It explains when we pay you and what happens to stock that doesn&apos;t sell.</p>
      )}
      <div>
        <Button variant={agreement.acceptedAt || !canSign ? "ghost" : "lime"} onClick={() => setOpen(true)}>
          {agreement.acceptedAt ? "View signed copy" : canSign ? "Review and sign" : "Read the agreement"}
        </Button>
      </div>
      {open ? (
        <AgreementSigning
          document={agreement.document}
          party={{ name: user.businessName ?? "Your business", role: "Supplier", country: countryName(programme.countryCode) }}
          signerName=""
          certificate={agreement.certificate}
          canSign={canSign && !agreement.acceptedAt}
          locale={locale}
          onSign={(signature) => sign.mutateAsync({ documentId: agreement.document.id, signature })}
          onClose={() => {
            setOpen(false);
            sign.reset();
          }}
        />
      ) : null}
    </Paper>
  );
}
