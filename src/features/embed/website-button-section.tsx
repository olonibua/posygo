"use client";

import { type CreatePublishableKeyInput, PUBLISHABLE_KEY_LIMITS, type PublishableKeyView } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/chip";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { type Column, DataTable } from "@/components/ui/data-table";
import { Field, FormAlert, Input } from "@/components/ui/form-controls";
import { EmptyState } from "@/components/ui/navigation-controls";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { useFormErrors } from "@/features/catalogue/form-errors";
import { CopyButton } from "@/features/orders/copy-button";
import { apiRequest } from "@/lib/api/client";
import { formatDateTime } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { toast } from "@/lib/toast/toast-store";

const KEYS_KEY = ["vendor", "integrations", "website-keys"];

function snippet(key: string, market: string): string {
  return `<script src="${SITE_URL}/embed.js" data-key="${key}" data-market="${market}" defer></script>\n<div data-posygo-code="YOUR-PRODUCT-CODE"></div>`;
}

export function WebsiteButtonSection({ locale }: { locale: string }) {
  const queryClient = useQueryClient();
  const confirm = useConfirm();
  const { capture, reset, errorFor, formError } = useFormErrors();
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const keys = useQuery({ queryKey: KEYS_KEY, queryFn: () => apiRequest<PublishableKeyView[]>("/v1/vendor/integrations/website-keys") });
  const create = useMutation({
    mutationFn: (input: CreatePublishableKeyInput) => apiRequest<PublishableKeyView>("/v1/vendor/integrations/website-keys", { method: "POST", body: input }),
    onSuccess: () => {
      reset();
      setName("");
      setOrigin("");
      void queryClient.invalidateQueries({ queryKey: KEYS_KEY });
      toast.success("Website key created");
    },
    onError: capture,
  });
  const revoke = useMutation({
    mutationFn: (id: string) => apiRequest<PublishableKeyView>(`/v1/vendor/integrations/website-keys/${id}/revoke`, { method: "POST" }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEYS_KEY }),
  });
  const active = (keys.data ?? []).filter((key) => !key.revokedAt);

  async function confirmRevoke(key: PublishableKeyView) {
    const confirmed = await confirm({ title: `Revoke "${key.name}"?`, body: "The Posygo button disappears from that website straight away.", confirmLabel: "Revoke key", destructive: true });
    if (confirmed) {
      revoke.mutate(key.id);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    create.mutate({ name: name.trim(), allowedOrigins: [origin.trim()] });
  }

  const columns: Column<PublishableKeyView>[] = [
    {
      key: "name",
      header: "Website",
      render: (key) => (
        <span>
          <span className="block font-medium">{key.name}</span>
          <span className="text-meta text-ink-faint">{key.allowedOrigins.join(", ")}</span>
        </span>
      ),
    },
    { key: "status", header: "Status", render: (key) => (key.revokedAt ? <StatusPill tone="cocoa">Revoked</StatusPill> : <StatusPill tone="lime">Active</StatusPill>) },
    { key: "used", header: "Last used", render: (key) => <span className="text-ink-soft">{key.lastUsedAt ? formatDateTime(key.lastUsedAt, locale) : "Never"}</span> },
    {
      key: "action",
      header: "",
      align: "right",
      render: (key) =>
        key.revokedAt ? null : (
          <Button variant="ghost" loading={revoke.isPending && revoke.variables === key.id} onClick={() => void confirmRevoke(key)}>
            Revoke
          </Button>
        ),
    },
  ];

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-[22px] font-medium tracking-[-0.5px]">Sell your UK stock from your own website</h2>
      <p className="max-w-[720px] text-small text-ink-soft">
        Add a Posygo button to your product pages. It shows the price and stock for the country you choose, and shoppers check out with Posygo in a few clicks. The key only works on the website
        addresses you add.
      </p>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="flex flex-col gap-5">
          <FormAlert message={revoke.error ? "We couldn't revoke that key. Try again." : null} />
          <DataTable
            caption="Website keys"
            columns={columns}
            rows={keys.data ?? []}
            rowKey={(key) => key.id}
            loading={keys.isLoading}
            empty={<EmptyState title="No website keys yet" body="Create one for each website you sell from." />}
          />
          {active[0] ? (
            <Paper className="px-6 py-5">
              <Stamp>Add this to your product page</Stamp>
              <pre className="mt-3 overflow-x-auto rounded-card bg-paper-sunk px-4 py-3 font-mono text-meta leading-5">{snippet(active[0].key, "GB")}</pre>
              <p className="mt-3 text-meta text-ink-faint">Swap YOUR-PRODUCT-CODE for the product code you use on Posygo. On Shopify, paste it into a Custom Liquid block on the product page.</p>
              <div className="mt-3">
                <CopyButton value={snippet(active[0].key, "GB")} label="Copy code" variant="yellow" />
              </div>
            </Paper>
          ) : null}
        </div>
        <Paper className="px-6 py-6">
          <Stamp>New website key</Stamp>
          <form noValidate onSubmit={submit} className="mt-4 flex flex-col gap-4">
            <FormAlert message={formError} />
            <Field label="Name" hint="For example 'Main website'." error={errorFor("name")}>
              {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} value={name} maxLength={60} onChange={(event) => setName(event.target.value)} />}
            </Field>
            <Field label="Website address" hint="Like https://www.yourshop.com" error={errorFor("allowedOrigins")}>
              {({ id, describedBy, invalid }) => (
                <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} inputMode="url" value={origin} onChange={(event) => setOrigin(event.target.value)} />
              )}
            </Field>
            <Button type="submit" variant="yellow" loading={create.isPending} disabled={name.trim().length < 2 || origin.trim() === "" || active.length >= PUBLISHABLE_KEY_LIMITS.maxActivePerVendor}>
              Create key
            </Button>
          </form>
        </Paper>
      </div>
    </section>
  );
}
