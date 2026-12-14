"use client";

import type { StorePlatform } from "@/shared";

import { StoreConnectionsSection } from "./store-connections-section";
import { useStoreConnections } from "./use-vendor-orders";

export function OlderStoreConnections({ platform, locale }: { platform: StorePlatform; locale: string }) {
  const { connections } = useStoreConnections();
  const hasOlder = (connections.data ?? []).some((connection) => connection.platform === platform && !connection.revokedAt);
  if (!hasOlder) {
    return null;
  }
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-[22px] font-medium tracking-[-0.5px]">Older webhook connections</h2>
      <p className="max-w-[720px] text-small text-ink-soft">These connect through a webhook link instead of the app. They still work, but new shops should use the app and an API key above.</p>
      <StoreConnectionsSection platform={platform} locale={locale} />
    </section>
  );
}
