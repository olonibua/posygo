"use client";

import type { TaxDocumentView, TaxObligationView } from "@/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ChangeEvent, useRef } from "react";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-controls";
import { apiRequest } from "@/lib/api/client";
import { uploadPrivateFile } from "@/lib/api/uploads";
import { toast } from "@/lib/toast/toast-store";

import { shortDate } from "./tax-display";

const KEY = ["admin", "tax"];
const ACCEPT = "application/pdf,image/jpeg,image/png,image/webp";

function fileTitle(file: File): string {
  return file.name.replace(/\.[^.]+$/, "").slice(0, 120) || "Document";
}

function errorText(error: unknown): string | null {
  return error instanceof Error ? error.message : null;
}

export function ObligationDocuments({ obligation }: { obligation: TaxObligationView }) {
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: KEY });
  const upload = useMutation({
    mutationFn: async (file: File) => {
      const fileId = await uploadPrivateFile(file, "COMPLIANCE_DOCUMENT");
      await apiRequest(`/v1/admin/tax/obligations/${obligation.id}/documents`, { method: "POST", body: { fileId, name: fileTitle(file) } });
    },
    onSuccess: () => {
      void refresh();
      toast.success("Document saved");
    },
  });
  const remove = useMutation({
    mutationFn: (document: TaxDocumentView) => apiRequest(`/v1/admin/tax/documents/${document.id}`, { method: "DELETE" }),
    onSuccess: () => void refresh(),
  });
  const open = useMutation({
    mutationFn: (document: TaxDocumentView) => apiRequest<{ url: string }>(`/v1/admin/tax/documents/${document.id}/url`),
    onSuccess: ({ url }) => window.open(url, "_blank", "noopener"),
  });

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      upload.mutate(file);
    }
  };

  return (
    <div className="flex flex-col gap-2 border-t border-ink/10 pt-3">
      <p className="text-[13px] font-medium text-ink-soft">Documents</p>
      {obligation.documents.length === 0 ? (
        <p className="text-[13px] text-ink-faint">None yet. Keep the application, approval letter or receipt here.</p>
      ) : (
        <ul className="flex flex-col gap-1.5 text-[13px]">
          {obligation.documents.map((document) => (
            <li key={document.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <button type="button" className="font-medium text-ink underline-offset-4 hover:underline" onClick={() => open.mutate(document)}>
                {document.name}
              </button>
              <span className="text-ink-faint">{shortDate(document.uploadedAt.slice(0, 10))}</span>
              <button type="button" className="text-ink-faint underline-offset-4 hover:text-ink hover:underline" onClick={() => remove.mutate(document)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <FormAlert message={errorText(upload.error) ?? errorText(open.error) ?? errorText(remove.error)} />
      <div>
        <input ref={input} type="file" accept={ACCEPT} className="hidden" onChange={choose} />
        <Button variant="ghost" loading={upload.isPending} onClick={() => input.current?.click()}>
          Add a document
        </Button>
      </div>
    </div>
  );
}
