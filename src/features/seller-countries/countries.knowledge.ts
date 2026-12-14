import type { AddVendorCountryInput } from "@/shared";

import { describePage } from "@/features/assistant/knowledge/types";

export const COUNTRIES_KNOWLEDGE = describePage<AddVendorCountryInput>({
  route: "/settings/markets",
  title: "Your countries",
  purpose:
    "See every country where you store stock and add more. Each country has its own stock, orders and wallet in its own currency. Orders are always sent from stock in the same country, to an address in that country.",
  steps: [
    "Check the countries you already store stock in. Home is the country you signed up with.",
    "To sell somewhere new, choose the country under Add a country, choose fulfilment or wholesale, and select Add country.",
    "It opens straight away with its own wallet. Switch to it with the country menu at the top of the page.",
    "Before sending stock to a country, select Add selling details on its card and fill them in. Each country asks for different details, such as a VAT, GST/HST or sales tax number, a German packaging register (LUCID) number, an EU responsible person, and who clears your shipments through customs. A shipment can't be submitted until that country's details are complete.",
  ],
  fields: {
    countryCode: {
      labels: ["Add a country"],
      meaning: "A country that's open on Posygo where you don't store stock yet. Adding it gives you a wallet in its currency. Add your selling details for it before you submit a shipment there.",
      mistakes: ["Only open countries are listed.", "Each country can only be added once."],
    },
    sellingModel: {
      labels: ["How do you want to sell there?", "Fulfilment", "Wholesale"],
      meaning:
        "Fulfilment: you keep ownership of your stock in our hub and pay storage and packing fees. Wholesale: Posygo buys your stock at your wholesale price and pays you for each unit once its return period ends.",
      mistakes: ["Wholesale is only offered in countries where Posygo buys stock."],
    },
  },
  related: [
    { href: "/inbound/new", label: "Send stock in" },
    { href: "/wallet", label: "Wallet" },
    { href: "/overview", label: "Overview" },
  ],
});
