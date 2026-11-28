"use client";

import type { PartnerDetailView } from "@/shared";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-controls";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { formatDateTime, localeFor } from "@/lib/format";

import { useAdminPartnerMutation } from "../use-partners";

export function ApplicantInvitationPanel({ partner }: { partner: PartnerDetailView }) {
  const resend = useAdminPartnerMutation<void, { status: string }>(() => ({ path: `/v1/admin/partners/${partner.id}/applicant-invitation` }), `Account setup email sent to ${partner.contactEmail}`);
  const pending = partner.pendingInvitations.find((invitation) => invitation.email === partner.contactEmail);
  return (
    <Paper className="flex flex-col gap-3 px-6 py-5 text-small">
      <Stamp>Account setup</Stamp>
      <p>
        {pending
          ? `${partner.contactEmail} sent their application but hasn't set up their account yet, so they can't do their verification steps. Their setup link works until ${formatDateTime(pending.expiresAt, localeFor(partner.countryCode))}.`
          : `${partner.contactEmail} sent their application but hasn't set up their account yet, and their setup link has expired. We email a fresh one automatically for two weeks after they apply.`}
      </p>
      <FormAlert message={resend.error instanceof Error ? resend.error.message : null} />
      <div>
        <Button variant="yellow" loading={resend.isPending} onClick={() => resend.mutate()}>
          Resend setup email
        </Button>
      </div>
    </Paper>
  );
}
