"use client";

import type { CommercialModel } from "@/shared";

import { CheckMark } from "@/components/ui/check-mark";
import { cn } from "@/lib/cn";

export const SELLING_MODEL_OPTIONS: Record<CommercialModel, { label: string; summary: string }> = {
  FULFILMENT: { label: "Fulfilment", summary: "You keep ownership of your stock in our hub and stay the seller. We pack and send your orders, and you pay storage and packing fees." },
  WHOLESALE: { label: "Wholesale", summary: "Posygo buys your stock at your wholesale price and sells it to customers. We pay you for each unit once its return period ends." },
};

const ORDER: readonly CommercialModel[] = ["FULFILMENT", "WHOLESALE"];

interface SellingModelPickerProps {
  value: CommercialModel | undefined;
  onChange: (model: CommercialModel) => void;
  wholesaleAvailable: boolean;
  wholesaleNote: string;
  invalid?: boolean;
}

export function SellingModelPicker({ value, onChange, wholesaleAvailable, wholesaleNote, invalid = false }: SellingModelPickerProps) {
  return (
    <div role="radiogroup" aria-label="How you want to sell" aria-invalid={invalid} className="grid gap-3 sm:grid-cols-2">
      {ORDER.map((model) => {
        const option = SELLING_MODEL_OPTIONS[model];
        const disabled = model === "WHOLESALE" && !wholesaleAvailable;
        const selected = value === model;
        return (
          <button
            key={model}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(model)}
            className={cn(
              "motion-press flex items-start justify-between gap-3 rounded-card border-[1.5px] px-4 py-3.5 text-left transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-55",
              selected ? "border-ink bg-paper-sunk" : invalid ? "border-danger bg-paper" : "border-line-strong bg-paper hover:border-ink",
            )}
          >
            <span>
              <b className="block text-[16px] font-semibold">{option.label}</b>
              <span className="mt-0.5 block text-[13px] text-ink-soft">{disabled ? wholesaleNote : option.summary}</span>
            </span>
            <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-[1.5px]", selected ? "border-ink bg-ink text-on-ink" : "border-line-strong")}>
              {selected ? <CheckMark className="h-3 w-3" /> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function wholesaleNoteFor(names: readonly string[]): string {
  return names.length > 0 ? `Posygo buys stock only in ${names.join(", ")} for now.` : "Posygo isn't buying stock in any country yet.";
}
