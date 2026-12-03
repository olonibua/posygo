import type { Metadata } from "next";

import { AdminWholesalePage } from "@/features/wholesale/admin-wholesale-page";

export const metadata: Metadata = { title: "Wholesale" };

export default function Page() {
  return <AdminWholesalePage />;
}
