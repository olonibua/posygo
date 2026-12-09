"use client";

import { hasPermission, type SaveSellerRequirementsInput, type SellerRequirementsView, type SellerRequirementView, withCountry } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Checkbox, Field, FormAlert, Input } from "@/components/ui/form-controls";
import { NotebookNote } from "@/components/ui/surfaces";
import { ApiError, apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { toast } from "@/lib/toast/toast-store";

interface Answer {
  value: string;
  notRequired: boolean;
}

const BLANK: Answer = { value: "", notRequired: false };

export const sellingDetailsKey = (countryCode: string) => ["vendor", "requirements", countryCode] as const;

export function useSellingDetails(countryCode: string) {
  return useQuery({ queryKey: sellingDetailsKey(countryCode), queryFn: () => apiRequest<SellerRequirementsView>(withCountry("/v1/vendor/requirements", countryCode)) });
}

function initialAnswers(requirements: readonly SellerRequirementView[]): Record<string, Answer> {
  return Object.fromEntries(requirements.map((requirement) => [requirement.key, { value: requirement.value ?? "", notRequired: requirement.notRequired }]));
}

export function SellingDetailsStatus({ countryCode }: { countryCode: string }) {
  const details = useSellingDetails(countryCode);
  if (!details.data || details.data.requirements.length === 0) {
    return null;
  }
  return details.data.complete ? (
    <Chip tone="lime" size="sm">
      Details complete
    </Chip>
  ) : (
    <Chip tone="pink" size="sm">
      Details needed
    </Chip>
  );
}

export function SellingDetails({ countryCode, countryName }: { countryCode: string; countryName: string }) {
  const user = useCurrentUser();
  const details = useSellingDetails(countryCode);
  const [open, setOpen] = useState(false);
  if (!details.data || details.data.requirements.length === 0) {
    return null;
  }
  const canEdit = hasPermission(user.role, "vendor.markets.manage");
  if (!open) {
    return canEdit ? (
      <Button variant="ghost" onClick={() => setOpen(true)}>
        {details.data.complete ? "Edit selling details" : "Add selling details"}
      </Button>
    ) : null;
  }
  return <SellingDetailsForm key={countryCode} view={details.data} countryName={countryName} onClose={() => setOpen(false)} />;
}

function SellingDetailsForm({ view, countryName, onClose }: { view: SellerRequirementsView; countryName: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState(() => initialAnswers(view.requirements));
  const save = useMutation({
    mutationFn: (input: SaveSellerRequirementsInput) => apiRequest<SellerRequirementsView>(withCountry("/v1/vendor/requirements", view.countryCode), { method: "PUT", body: input }),
    onSuccess: (next) => {
      queryClient.setQueryData(sellingDetailsKey(view.countryCode), next);
      toast.success("Selling details saved", next.complete ? `You can send stock to ${countryName}.` : "Fill in the rest before sending stock.");
      onClose();
    },
  });
  const answerFor = (key: string): Answer => answers[key] ?? BLANK;
  const update = (key: string, change: Partial<Answer>) => setAnswers((current) => ({ ...current, [key]: { ...(current[key] ?? BLANK), ...change } }));
  const submit = () =>
    save.mutate({
      answers: view.requirements.map((requirement) => {
        const answer = answerFor(requirement.key);
        return { key: requirement.key, value: answer.notRequired ? undefined : answer.value, notRequired: answer.notRequired };
      }),
    });

  return (
    <div className="flex flex-col gap-4 border-t border-ink/10 pt-4">
      <p className="text-small text-ink-soft">{countryName} asks us to check these before we take in your stock.</p>
      {view.requirements.map((requirement) => {
        const answer = answerFor(requirement.key);
        return (
          <div key={requirement.key} className="flex flex-col gap-2">
            <Field label={requirement.label} hint={requirement.help}>
              {({ id, describedBy, invalid }) => (
                <Input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={answer.value}
                  placeholder={requirement.placeholder}
                  disabled={answer.notRequired}
                  maxLength={200}
                  onChange={(event) => update(requirement.key, { value: event.target.value })}
                />
              )}
            </Field>
            {requirement.notRequiredLabel ? (
              <Checkbox label={requirement.notRequiredLabel} checked={answer.notRequired} onChange={(event) => update(requirement.key, { notRequired: event.target.checked })} />
            ) : null}
          </div>
        );
      })}
      <FormAlert message={save.error instanceof ApiError ? save.error.message : null} />
      <div className="flex flex-wrap gap-2">
        <Button variant="yellow" loading={save.isPending} onClick={submit}>
          Save details
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function SellingDetailsReminder({ countryCode, countryName }: { countryCode: string; countryName: string }) {
  const details = useSellingDetails(countryCode);
  const missing = details.data?.requirements.filter((requirement) => !requirement.provided) ?? [];
  if (missing.length === 0) {
    return null;
  }
  return (
    <NotebookNote tone="yellow" tilt="none" className="max-w-[560px]">
      Before you submit, add your selling details for {countryName}: {missing.map((requirement) => requirement.label).join(", ")}.{" "}
      <Link href="/settings/markets" className="font-semibold underline">
        Add them in Countries
      </Link>
    </NotebookNote>
  );
}
