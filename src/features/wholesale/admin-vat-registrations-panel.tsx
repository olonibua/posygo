"use client";

import type { DecideVatRegistrationInput, VatRegistrationReviewView } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { type Column, DataTable } from "@/components/ui/data-table";
import { Field, FormAlert, Textarea } from "@/components/ui/form-controls";
import { EmptyState } from "@/components/ui/navigation-controls";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/catalogue/form-errors";
import { apiRequest } from "@/lib/api/client";
import { formatDate } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { HMRC_VAT_CHECKER_URL, VAT_REGISTRATION_DISPLAY, WHOLESALE_KEY } from "./wholesale-display";

const LOCALE = "en-GB";
const REGISTRATIONS_KEY = [...WHOLESALE_KEY, "admin", "vat-registrations"] as const;
const keyOf = (row: VatRegistrationReviewView) => `${row.vendorId}:${row.countryCode}`;

export function AdminVatRegistrationsPanel({ canManage }: { canManage: boolean }) {
  const [selected, setSelected] = useState<VatRegistrationReviewView | null>(null);
  const registrations = useQuery({ queryKey: REGISTRATIONS_KEY, queryFn: () => apiRequest<VatRegistrationReviewView[]>("/v1/admin/wholesale/vat-registrations") });
  const columns: readonly Column<VatRegistrationReviewView>[] = [
    { key: "seller", header: "Seller", render: (row) => row.vendorName },
    { key: "country", header: "Country", render: (row) => <span className="font-mono">{row.countryCode}</span> },
    { key: "vat", header: "VAT number", render: (row) => <span className="font-mono">{row.vatNumber ?? "—"}</span> },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <StatusPill tone={row.recheckDue ? "orange" : VAT_REGISTRATION_DISPLAY[row.status].tone}>{row.recheckDue ? "Re-check due" : VAT_REGISTRATION_DISPLAY[row.status].label}</StatusPill>
      ),
    },
    { key: "checked", header: "Last checked", render: (row) => <span className="text-ink-soft">{row.verifiedAt ? formatDate(row.verifiedAt, LOCALE) : "—"}</span> },
    {
      key: "review",
      header: "",
      align: "right",
      render: (row) =>
        canManage && (row.status === "PENDING" || row.recheckDue) ? (
          <div className="flex justify-end">
            <Button variant="ghost" onClick={() => setSelected(row)}>
              Check
            </Button>
          </div>
        ) : null,
    },
  ];
  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-[720px] text-small text-ink-soft">
        Sellers registered for VAT can store and sell their own stock instead of selling to Posygo. Check each number on GOV.UK before approving it, and again every year.
      </p>
      <DataTable
        caption="Seller VAT numbers"
        columns={columns}
        rows={registrations.data ?? []}
        rowKey={keyOf}
        empty={registrations.isLoading ? "Loading VAT numbers…" : <EmptyState title="Nothing to check" body="When a seller sends their VAT number, it appears here." />}
      />
      {selected ? <VatDecision key={keyOf(selected)} registration={selected} onDone={() => setSelected(null)} /> : null}
    </div>
  );
}

function VatDecision({ registration, onDone }: { registration: VatRegistrationReviewView; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const decide = useMutation({
    mutationFn: (input: DecideVatRegistrationInput) =>
      apiRequest<VatRegistrationReviewView>(`/v1/admin/wholesale/vat-registrations/${registration.vendorId}/${registration.countryCode}/decision`, { method: "POST", body: input }),
    onSuccess: (_saved, input) => {
      void queryClient.invalidateQueries({ queryKey: REGISTRATIONS_KEY });
      toast.success(input.approve ? "VAT number verified" : "VAT number rejected", registration.vendorName);
      onDone();
    },
  });
  const rejecting = decide.isPending && decide.variables?.approve === false;
  return (
    <Paper className="flex max-w-[720px] flex-col gap-5 px-6 py-5">
      <Stamp>
        {registration.vendorName} · {registration.vatNumber}
      </Stamp>
      <p className="text-small">
        Check the number and the business name on{" "}
        <a href={HMRC_VAT_CHECKER_URL} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-4">
          GOV.UK&apos;s VAT number checker
        </a>
        . Approve only if it&apos;s valid and the name matches this seller.
      </p>
      {registration.status === "PENDING" ? (
        <Field label="Or reject it with a reason" hint="At least 10 characters. The seller sees this.">
          {({ id, describedBy }) => <Textarea id={id} aria-describedby={describedBy} value={reason} maxLength={500} onChange={(event) => setReason(event.target.value)} className="min-h-[70px]" />}
        </Field>
      ) : null}
      <FormAlert message={errorMessage(decide.error)} />
      <div className="flex flex-wrap gap-2.5">
        <Button variant="yellow" loading={decide.isPending && decide.variables?.approve === true} disabled={decide.isPending} onClick={() => decide.mutate({ approve: true })}>
          {registration.status === "PENDING" ? "Approve VAT number" : "Mark as re-checked"}
        </Button>
        {registration.status === "PENDING" ? (
          <Button variant="ghost" loading={rejecting} disabled={decide.isPending || reason.trim().length < 10} onClick={() => decide.mutate({ approve: false, reason: reason.trim() })}>
            Reject
          </Button>
        ) : null}
        <Button variant="ghost" disabled={decide.isPending} onClick={onDone}>
          Close
        </Button>
      </div>
    </Paper>
  );
}
