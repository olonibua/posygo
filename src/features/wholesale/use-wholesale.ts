"use client";

import type { WholesaleProgrammeView } from "@/shared";
import { useQuery } from "@tanstack/react-query";

import { useCountryScope } from "@/features/seller-countries/selected-country";
import { apiRequest } from "@/lib/api/client";

import { WHOLESALE_KEY } from "./wholesale-display";

export function useWholesaleProgramme() {
  const { code, ready, path } = useCountryScope();
  return useQuery({ queryKey: [...WHOLESALE_KEY, "programme", code], queryFn: () => apiRequest<WholesaleProgrammeView>(path("/v1/vendor/wholesale")), enabled: ready });
}
