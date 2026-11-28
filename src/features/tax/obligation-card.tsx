"use client";

import type { FileTaxDeadlineInput, TaxObligationView, UpdateTaxObligationInput } from "@/shared";
import { type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { FormAlert } from "@/components/ui/form-controls";
import { Paper } from "@/components/ui/surfaces";
import { errorMessage } from "@/features/receiving/api-errors";
import { cn } from "@/lib/cn";

import { DueDateForm, FileDeadlineForm } from "./deadline-forms";
import { ObligationDocuments } from "./obligation-documents";
import { useTaxChange } from "./tax-api";
import { dueLabel, dueTone, shortDate, todayIso } from "./tax-display";

type Open = "file" | "date" | null;

export function ObligationCard({ obligation }: { obligation: TaxObligationView }) {
  const setup = obligation.stage === "BEFORE_TRADING";
  return (
    <Paper role="article" aria-label={obligation.title} className={cn("flex flex-col gap-4 px-6 py-5", !obligation.active && "opacity-60")}>
      {setup ? <SetupStep obligation={obligation} /> : <Filing obligation={obligation} />}
      <ObligationDocuments obligation={obligation} />
    </Paper>
  );
}

function SetupStep({ obligation }: { obligation: TaxObligationView }) {
  const complete = useTaxChange<FileTaxDeadlineInput>(() => ({ path: `/v1/admin/tax/obligations/${obligation.id}/complete`, method: "POST" }));
  const last = obligation.history[0];
  const { next } = obligation;
  const done = Boolean(last) && !(next && next.daysLeft < 0);
  return (
    <>
      <Heading obligation={obligation} status={done ? <StatusPill tone="lime">Done</StatusPill> : <StatusPill tone="yellow">Not done yet</StatusPill>} />
      <dl className="grid gap-x-6 gap-y-1 text-[13px] sm:grid-cols-3">
        <Detail label="Done on" value={last?.filedOn ? shortDate(last.filedOn) : "—"} />
        {next ? <Detail label="Renew by" value={shortDate(next.dueOn)} /> : null}
      </dl>
      <FormAlert message={errorMessage(complete.error)} />
      {obligation.active ? (
        <Actions guidanceUrl={obligation.guidanceUrl}>
          {done && !next ? null : (
            <Button variant="yellow" loading={complete.isPending} onClick={() => complete.mutate({ filedOn: todayIso() })}>
              {done ? "Mark renewed" : "Mark done"}
            </Button>
          )}
        </Actions>
      ) : null}
    </>
  );
}

function Filing({ obligation }: { obligation: TaxObligationView }) {
  const [open, setOpen] = useState<Open>(null);
  const update = useTaxChange<UpdateTaxObligationInput>(() => ({ path: `/v1/admin/tax/obligations/${obligation.id}`, method: "PATCH" }));
  const { next } = obligation;
  const last = obligation.history[0];
  const status = next ? <StatusPill tone={dueTone(next.daysLeft)}>{dueLabel(next.daysLeft)}</StatusPill> : <StatusPill tone="sky">Add the due date</StatusPill>;
  return (
    <>
      <Heading obligation={obligation} status={status} />
      <dl className="grid gap-x-6 gap-y-1 text-[13px] sm:grid-cols-3">
        <Detail label="Next due" value={next ? shortDate(next.dueOn) : "—"} />
        <Detail label="Last filed" value={last?.filedOn ? `${shortDate(last.filedOn)}${last.reference ? ` · ${last.reference}` : ""}` : "—"} />
        <Detail label="Who does it" value={obligation.owner ?? "—"} />
      </dl>
      <FormAlert message={errorMessage(update.error)} />
      {obligation.active ? (
        <Actions guidanceUrl={obligation.guidanceUrl}>
          {next ? (
            <Button variant="yellow" onClick={() => setOpen(open === "file" ? null : "file")}>
              Mark filed
            </Button>
          ) : null}
          <Button variant="ghost" onClick={() => setOpen(open === "date" ? null : "date")}>
            {next ? "Change due date" : "Set due date"}
          </Button>
          {obligation.confirmed ? null : (
            <Button variant="ghost" loading={update.isPending} onClick={() => update.mutate({ confirmed: true })}>
              Accountant confirmed
            </Button>
          )}
        </Actions>
      ) : null}
      {open === "file" && next ? <FileDeadlineForm obligation={obligation} onClose={() => setOpen(null)} /> : null}
      {open === "date" ? <DueDateForm obligation={obligation} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

function Heading({ obligation, status }: { obligation: TaxObligationView; status: ReactNode }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-body font-semibold">{obligation.title}</h3>
          <p className="text-[13px] text-ink-soft">
            <span className="text-ink-faint">When:</span> {obligation.dueRule}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">{status}</div>
      </div>
      <p className="text-small text-ink-soft">{obligation.description}</p>
      <p className="-mt-2 text-[13px] text-ink-faint">Handled by: {obligation.authority}</p>
    </>
  );
}

function Actions({ guidanceUrl, children }: { guidanceUrl: string | null; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {children}
      {guidanceUrl ? (
        <a href={guidanceUrl} target="_blank" rel="noreferrer" className="ml-auto text-[13px] font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline">
          Official guidance
        </a>
      ) : null}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2 sm:flex-col sm:gap-0">
      <dt className="text-ink-faint">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}
