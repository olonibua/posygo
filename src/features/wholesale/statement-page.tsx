"use client";

import type { SupplierStatementDetailView } from "@/shared";
import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/ui/page-header";
import { PageSkeleton } from "@/components/ui/skeleton";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatDate, formatMoney, localeFor } from "@/lib/format";

import { RAIL_LABELS } from "./settlement-display";
import { StatementEntriesTable, StatementStatusPill } from "./statement-parts";
import { WHOLESALE_KEY } from "./wholesale-display";

export function StatementPage({ statementId }: { statementId: string }) {
  const user = useCurrentUser();
  const locale = localeFor(user.countryCode);
  const statement = useQuery({ queryKey: [...WHOLESALE_KEY, "statement", statementId], queryFn: () => apiRequest<SupplierStatementDetailView>(`/v1/vendor/wholesale/statements/${statementId}`) });
  const data = statement.data;
  if (!data) {
    return statement.isError ? <p className="text-ink-soft">{"This statement isn't available."}</p> : <PageSkeleton />;
  }
  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        stamp={`Statements · ${data.reference}`}
        title={formatMoney(data.totalMinor, data.currency, locale)}
        lead={`Units sold before ${formatDate(data.periodEnd, locale)}.`}
        action={<StatementStatusPill status={data.status} />}
      />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <StatementEntriesTable statement={data} locale={locale} />
        <Paper className="px-6 py-4">
          <Stamp>Payment</Stamp>
          <dl className="mt-2">
            {(
              [
                ["Status", data.status === "PAID" ? "Sent" : data.status === "PAYING" ? "On its way" : "Not sent yet"],
                ["Sent on", data.paidAt ? formatDate(data.paidAt, locale) : "—"],
                ["How", data.paymentRail ? (RAIL_LABELS[data.paymentRail as keyof typeof RAIL_LABELS] ?? data.paymentRail) : "—"],
                ["Received as", data.paidAmountMinor && data.paidCurrency ? formatMoney(data.paidAmountMinor, data.paidCurrency, locale) : "—"],
                ["Reference", data.paymentReference ?? "—"],
                ["Export reference", data.exportReference ?? "—"],
              ] as Array<[string, string]>
            ).map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 border-t border-line py-2.5 text-small first:border-t-0">
                <dt className="text-ink-soft">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </Paper>
      </div>
    </div>
  );
}
