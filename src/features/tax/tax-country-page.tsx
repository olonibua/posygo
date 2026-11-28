"use client";

import { TAX_STAGE_LABELS, type TaxObligationView, type TaxStage } from "@/shared";
import { useState } from "react";

import { BackLink } from "@/components/ui/back-link";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-controls";
import { PageHeader } from "@/components/ui/page-header";
import { Paper } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/receiving/api-errors";

import { AddObligationForm } from "./add-obligation-form";
import { ObligationCard } from "./obligation-card";
import { useTaxChange, useTaxCountry } from "./tax-api";
import { ThresholdCard } from "./threshold-card";

export function TaxCountryPage({ code }: { code: string }) {
  const country = useTaxCountry(code);
  const [adding, setAdding] = useState(false);
  const checklist = useTaxChange<object>(() => ({ path: `/v1/admin/tax/countries/${code}/checklist`, method: "POST" }));
  const data = country.data;
  const empty = data?.obligations.length === 0;

  return (
    <div className="flex flex-col gap-7">
      <BackLink href="/admin/tax">Tax & compliance</BackLink>
      <PageHeader
        stamp="Tax & compliance"
        title={data?.countryName ?? code}
        lead="What has to be in place before Posygo starts here, and what has to be filed once it's running."
        action={
          adding || empty ? null : (
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" loading={checklist.isPending} onClick={() => checklist.mutate({})}>
                Add missing checklist items
              </Button>
              <Button variant="ghost" onClick={() => setAdding(true)}>
                Add your own item
              </Button>
            </div>
          )
        }
      />
      <FormAlert message={errorMessage(country.error) ?? errorMessage(checklist.error)} />
      {data?.threshold ? (
        <div className="max-w-[520px]">
          <ThresholdCard threshold={data.threshold} />
        </div>
      ) : null}
      {adding ? <AddObligationForm countryCode={code} onClose={() => setAdding(false)} /> : null}
      {empty && !adding ? (
        <Paper className="flex flex-col items-start gap-3 px-6 py-6">
          <h2 className="text-h3">Nothing here yet</h2>
          <p className="max-w-[560px] text-small text-ink-soft">
            {code === "GB" ? "Start with the usual UK filings, then set each due date." : "Start with what this country asks of a fulfilment business and its sellers, then go through it with your tax adviser."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="yellow" loading={checklist.isPending} onClick={() => checklist.mutate({})}>
              Add starter checklist
            </Button>
            <Button variant="ghost" onClick={() => setAdding(true)}>
              Add your own
            </Button>
          </div>
        </Paper>
      ) : null}
      {data && !empty ? (
        <>
          <StageSection stage="BEFORE_TRADING" obligations={data.obligations} />
          <StageSection stage="ONGOING" obligations={data.obligations} />
        </>
      ) : null}
    </div>
  );
}

const STAGE_LEADS: Record<TaxStage, string> = {
  BEFORE_TRADING: "One-off steps. Get these done before Posygo takes sellers' stock here, then mark each one done.",
  ONGOING: "Regular filings and payments once Posygo is trading. Set each due date and you'll get reminders.",
};

function StageSection({ stage, obligations }: { stage: TaxStage; obligations: TaxObligationView[] }) {
  const items = obligations.filter((obligation) => obligation.stage === stage);
  if (items.length === 0) {
    return null;
  }
  const done = items.filter((obligation) => obligation.history.length > 0).length;
  return (
    <section aria-labelledby={`stage-${stage}`} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 id={`stage-${stage}`} className="text-h3">
            {TAX_STAGE_LABELS[stage]}
          </h2>
          {stage === "BEFORE_TRADING" ? (
            <span className="text-small font-medium text-ink-soft">
              {done} of {items.length} done
            </span>
          ) : null}
        </div>
        <p className="max-w-[640px] text-small text-ink-soft">{STAGE_LEADS[stage]}</p>
      </div>
      {items.map((obligation) => (
        <ObligationCard key={obligation.id} obligation={obligation} />
      ))}
    </section>
  );
}
