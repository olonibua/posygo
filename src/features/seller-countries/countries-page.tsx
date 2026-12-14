"use client";

import { type AddVendorCountryInput, type CommercialModel, hasPermission, offersWholesale, type PublicCountry, type VendorCountryView } from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Field, FormAlert, Select } from "@/components/ui/form-controls";
import { PageHeader } from "@/components/ui/page-header";
import { SkeletonLines } from "@/components/ui/skeleton";
import { Paper } from "@/components/ui/surfaces";
import { ApiError, apiRequest } from "@/lib/api/client";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { formatDate, localeFor } from "@/lib/format";
import { toast } from "@/lib/toast/toast-store";

import { countryFlag } from "./country-flag";
import { useSelectedCountry, VENDOR_COUNTRIES_KEY } from "./selected-country";
import { SellingDetails, SellingDetailsStatus } from "./selling-details";
import { SELLING_MODEL_OPTIONS, SellingModelPicker, wholesaleNoteFor } from "./selling-model-picker";

export function CountriesPage() {
  const user = useCurrentUser();
  const canAdd = hasPermission(user.role, "vendor.markets.manage");
  const { countries, loading } = useSelectedCountry();
  const locale = localeFor(user.countryCode);

  return (
    <div className="flex flex-col gap-7">
      <PageHeader stamp="Countries" title="Your countries" lead="Each country has its own stock, orders and money. Orders are sent from stock in the same country." />
      {canAdd ? <AddCountry added={countries} /> : null}
      {loading ? (
        <SkeletonLines lines={3} />
      ) : (
        <ul className="stagger grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {countries.map((country) => (
            <li key={country.code} className="motion-rise">
              <Paper className="flex h-full flex-col gap-2 px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[17px] font-medium">
                    <span aria-hidden>{countryFlag(country.code)}</span> {country.name}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {country.home ? (
                      <Chip tone="lime" size="sm">
                        Home
                      </Chip>
                    ) : null}
                    <SellingDetailsStatus countryCode={country.code} />
                  </div>
                </div>
                <p className="text-small text-ink-soft">
                  {SELLING_MODEL_OPTIONS[country.sellingModel].label} · wallet in {country.currency}
                </p>
                <p className="text-meta text-ink-faint">Added {formatDate(country.addedAt, locale)}</p>
                <SellingDetails countryCode={country.code} countryName={country.name} />
              </Paper>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AddCountry({ added }: { added: readonly VendorCountryView[] }) {
  const queryClient = useQueryClient();
  const { select } = useSelectedCountry();
  const [countryCode, setCountryCode] = useState("");
  const [sellingModel, setSellingModel] = useState<CommercialModel | undefined>();
  const open = useQuery({ queryKey: ["countries", "live"], queryFn: () => apiRequest<PublicCountry[]>("/v1/countries", { authenticated: false }) });
  const available = (open.data ?? []).filter((country) => !added.some((entry) => entry.code === country.code));
  const wholesaleCountries = (open.data ?? []).filter((country) => offersWholesale(country.commercialModel));
  const wholesaleAvailable = wholesaleCountries.some((country) => country.code === countryCode);
  const add = useMutation({
    mutationFn: (input: AddVendorCountryInput) => apiRequest<VendorCountryView[]>("/v1/vendor/countries", { method: "POST", body: input }),
    onSuccess: (next, input) => {
      queryClient.setQueryData(VENDOR_COUNTRIES_KEY, next);
      void queryClient.invalidateQueries({ queryKey: VENDOR_COUNTRIES_KEY });
      const country = next.find((entry) => entry.code === input.countryCode);
      setCountryCode("");
      setSellingModel(undefined);
      select(input.countryCode);
      toast.success(`${country?.name ?? input.countryCode} added`, "Add your selling details for it before sending stock.");
    },
  });
  const fieldError = add.error instanceof ApiError ? add.error.fieldErrors.countryCode?.[0] : undefined;
  const modelError = add.error instanceof ApiError ? add.error.fieldErrors.sellingModel?.[0] : undefined;

  function chooseCountry(code: string) {
    setCountryCode(code);
    if (sellingModel === "WHOLESALE" && !wholesaleCountries.some((country) => country.code === code)) {
      setSellingModel(undefined);
    }
  }

  return (
    <Paper className="flex flex-col gap-4 px-5 py-5">
      <Field label="Add a country" hint={available.length === 0 && !open.isLoading ? "You already store stock in every open country." : "It opens straight away."} error={fieldError}>
        {({ id, describedBy, invalid }) => (
          <Select id={id} aria-describedby={describedBy} aria-invalid={invalid} value={countryCode} disabled={available.length === 0} onChange={(event) => chooseCountry(event.target.value)}>
            <option value="" disabled>
              {open.isLoading ? "Loading countries…" : "Choose a country"}
            </option>
            {available.map((country) => (
              <option key={country.code} value={country.code}>
                {countryFlag(country.code)} {country.name} · {country.currency}
              </option>
            ))}
          </Select>
        )}
      </Field>
      {countryCode ? (
        <fieldset>
          <legend className="mb-2 text-small font-medium">How do you want to sell there?</legend>
          <SellingModelPicker
            value={sellingModel}
            onChange={setSellingModel}
            wholesaleAvailable={wholesaleAvailable}
            wholesaleNote={wholesaleNoteFor(wholesaleCountries.map((country) => country.name))}
            invalid={Boolean(modelError)}
          />
          {modelError ? (
            <p role="alert" className="motion-rise mt-1.5 text-meta text-danger">
              {modelError}
            </p>
          ) : null}
        </fieldset>
      ) : null}
      <FormAlert message={add.error instanceof ApiError && !fieldError && !modelError ? add.error.message : null} />
      <div>
        <Button variant="yellow" size="lg" loading={add.isPending} disabled={!countryCode || !sellingModel} onClick={() => sellingModel && add.mutate({ countryCode, sellingModel })}>
          Add country
        </Button>
      </div>
    </Paper>
  );
}
