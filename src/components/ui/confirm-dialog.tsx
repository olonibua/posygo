"use client";

import { createContext, type MouseEvent, type ReactNode, useCallback, useContext, useEffect, useId, useRef, useState } from "react";

import { Button } from "./button";

export interface ConfirmOptions {
  title: string;
  body?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

interface PendingConfirm extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

const ConfirmContext = createContext<Confirm | null>(null);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);
  const confirm = useCallback<Confirm>((options) => new Promise((resolve) => setPending({ ...options, resolve })), []);

  function settle(confirmed: boolean) {
    pending?.resolve(confirmed);
    setPending(null);
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {pending ? <ConfirmDialog options={pending} onSettle={settle} /> : null}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) {
    throw new Error("useConfirm needs ConfirmProvider");
  }
  return confirm;
}

function ConfirmDialog({ options, onSettle }: { options: ConfirmOptions; onSettle: (confirmed: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function onBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialog.current) {
      onSettle(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={options.body ? bodyId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onSettle(false);
      }}
      onClick={onBackdrop}
      className="motion-pop m-auto w-[calc(100%-2rem)] max-w-[460px] rounded-[14px] bg-white p-0 text-ink shadow-[0_30px_80px_-20px_#0b163080] backdrop:bg-[#0b1630]/60"
    >
      <div className="px-6 py-5">
        <h2 id={titleId} className="text-[20px] font-semibold tracking-[-0.4px]">
          {options.title}
        </h2>
        {options.body ? (
          <p id={bodyId} className="mt-2 text-small text-ink-soft">
            {options.body}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap justify-end gap-3 border-t border-line px-6 py-4">
        <Button variant="ghost" autoFocus onClick={() => onSettle(false)}>
          {options.cancelLabel ?? "Cancel"}
        </Button>
        <Button variant={options.destructive ? "danger" : "yellow"} onClick={() => onSettle(true)}>
          {options.confirmLabel ?? "Confirm"}
        </Button>
      </div>
    </dialog>
  );
}
