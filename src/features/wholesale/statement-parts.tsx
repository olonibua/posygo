import type { SupplierStatementDetailView, SupplierStatementStatus } from "@/shared";

import { StatusPill } from "@/components/ui/chip";
import { type Column, DataTable } from "@/components/ui/data-table";
import { formatDate, formatMoney } from "@/lib/format";

import { ENTRY_LABELS, STATEMENT_STATUS_DISPLAY } from "./settlement-display";

type Entry = SupplierStatementDetailView["entries"][number];

export function StatementStatusPill({ status }: { status: SupplierStatementStatus }) {
  const display = STATEMENT_STATUS_DISPLAY[status];
  return <StatusPill tone={display.tone}>{display.label}</StatusPill>;
}

export function StatementEntriesTable({ statement, locale }: { statement: SupplierStatementDetailView; locale: string }) {
  const columns: readonly Column<Entry>[] = [
    { key: "date", header: "Date", render: (entry) => <span className="text-ink-soft">{formatDate(entry.createdAt, locale)}</span> },
    {
      key: "what",
      header: "What",
      render: (entry) => (
        <span className="flex flex-col">
          <span className="font-medium">{ENTRY_LABELS[entry.type]}</span>
          <span className="text-meta text-ink-faint">{[entry.productName, entry.reference, entry.note].filter(Boolean).join(" · ")}</span>
        </span>
      ),
    },
    { key: "units", header: "Units", align: "right", render: (entry) => <span className="tabular-nums">{entry.quantity ?? "—"}</span> },
    { key: "amount", header: "Amount", align: "right", render: (entry) => <span className="tabular-nums font-medium">{formatMoney(entry.amountMinor, statement.currency, locale)}</span> },
  ];
  return <DataTable caption="What this statement covers" columns={columns} rows={statement.entries} rowKey={(entry) => entry.id} empty="Nothing on this statement" />;
}
