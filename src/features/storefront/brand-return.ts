"use client";

const KEY_PREFIX = "posygo.return.";

export function rememberBrandReturn(slug: string, url: string | null, allowedOrigins: readonly string[]): void {
  if (!url) {
    return;
  }
  try {
    const parsed = new URL(url);
    if ((parsed.protocol === "https:" || parsed.hostname === "localhost") && allowedOrigins.includes(parsed.origin)) {
      window.sessionStorage.setItem(KEY_PREFIX + slug, parsed.toString());
    }
  } catch {
    return;
  }
}

export function brandReturnFor(slug: string | null): string | null {
  if (!slug) {
    return null;
  }
  try {
    return window.sessionStorage.getItem(KEY_PREFIX + slug);
  } catch {
    return null;
  }
}
