"use client";

import type { SessionUser } from "@/shared";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/icon";
import { useAuth } from "@/lib/auth/auth-context";
import { cn } from "@/lib/cn";

function roleLabel(user: SessionUser): string {
  return user.role.replace(/_/g, " ");
}

export function AccountMenu({ user }: { user: SessionUser }) {
  const { signOut } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const initials = (user.businessName ?? user.email).slice(0, 2).toUpperCase();

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onClick = (event: MouseEvent) => !panel.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  async function handleSignOut() {
    setOpen(false);
    await signOut();
    router.replace("/login");
  }

  return (
    <div ref={panel} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Account, signed in as ${user.email}`}
        onClick={() => setOpen((value) => !value)}
        className={cn("motion-press flex items-center gap-3 rounded-nav border-[1.5px] bg-paper p-1 pr-1 text-left hover:border-ink xl:pr-3.5", open ? "border-ink" : "border-line-strong")}
      >
        <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-lime font-semibold text-cocoa">
          {initials}
        </span>
        <span className="hidden max-w-[220px] xl:block">
          <b className="block truncate text-[14px] font-medium">{user.email}</b>
          <span className="block text-label uppercase tracking-[1.2px] text-ink-faint">{roleLabel(user)}</span>
        </span>
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label="Account"
          className="fixed inset-x-4 top-[72px] z-40 overflow-hidden rounded-card border border-line bg-paper shadow-frame [animation:popover-in_var(--dur)_var(--ease-out)_both] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[52px] sm:w-[300px] sm:origin-top-right"
        >
          <div className="flex items-center gap-3 border-b border-line px-4 py-4">
            <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-nav bg-lime font-semibold text-cocoa">
              {initials}
            </span>
            <span className="min-w-0">
              {user.businessName ? <span className="block truncate text-small font-medium">{user.businessName}</span> : null}
              <span className="block break-all text-small text-ink-soft">{user.email}</span>
              <span className="mt-0.5 block text-label uppercase tracking-[1.2px] text-ink-faint">{roleLabel(user)}</span>
            </span>
          </div>
          <button type="button" onClick={() => void handleSignOut()} className="flex w-full items-center gap-2.5 px-4 py-3 text-small font-medium hover:bg-ground">
            <Icon name="signOut" className="h-4 w-4" />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}
