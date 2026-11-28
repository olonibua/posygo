import type { SellerRequirementsView, SellerRequirementView } from "@/shared";

import { StatusPill } from "@/components/ui/chip";
import { Paper, Stamp } from "@/components/ui/surfaces";
import { countryName } from "@/features/onboarding/display";

function answerText(requirement: SellerRequirementView): string {
  if (requirement.notRequired) {
    return requirement.notRequiredLabel ?? "Not required";
  }
  return requirement.value ?? "Not given yet";
}

export function VendorSellingDetails({ details }: { details: readonly SellerRequirementsView[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-h3">Selling details</h2>
      <p className="max-w-[640px] text-small text-ink-soft">What this seller gave us for each country before sending stock. Check these when receiving their goods.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {details.map((country) => (
          <Paper key={country.countryCode} className="px-6 py-5 text-small">
            <div className="flex items-center justify-between gap-3">
              <Stamp>{countryName(country.countryCode)}</Stamp>
              <StatusPill tone={country.complete ? "lime" : "pink"}>{country.complete ? "Complete" : "Missing details"}</StatusPill>
            </div>
            <dl className="mt-3 flex flex-col gap-2">
              {country.requirements.map((requirement) => (
                <div key={requirement.key}>
                  <dt className="text-ink-faint">{requirement.label}</dt>
                  <dd className={requirement.provided ? undefined : "text-ink-faint"}>{answerText(requirement)}</dd>
                </div>
              ))}
            </dl>
          </Paper>
        ))}
      </div>
    </section>
  );
}
