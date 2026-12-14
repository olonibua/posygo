import { Paper, Stamp } from "@/components/ui/surfaces";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

const EXAMPLE = `POST ${API_URL}/v1/integration/orders
X-Api-Key: <your key>
Content-Type: application/json

{
  "country": "GB",
  "externalReference": "SHOP-1001",
  "recipient": {
    "name": "Ada Obi", "line1": "1 High Street", "city": "Manchester",
    "postalCode": "M1 1AA", "phone": "+44 7700 900123"
  },
  "lines": [{ "productCode": "WIG-BW-16", "quantity": 1 }]
}`;

const STEPS: Record<"SHOPIFY" | "WOOCOMMERCE", readonly string[]> = {
  SHOPIFY: [
    "Create a key here and copy it. It's only shown once.",
    "In your Shopify admin, open Apps → Posygo – fulfilment abroad.",
    "Paste the key, press Check key, choose the country your stock is in and press Connect.",
    "Set each product's SKU to its Posygo product code and stock it at the Posygo location.",
    "When an order is paid, open it and press Request fulfillment. The hub ships it and tracking goes back to Shopify.",
  ],
  WOOCOMMERCE: [
    "Create a key here and copy it. It's only shown once.",
    "In WordPress, install and activate the Posygo Fulfilment plugin, then open its settings.",
    "Paste the key and choose the country your stock is in.",
    "Make sure each product's SKU matches its Posygo product code.",
    "Paid orders go to the hub on their own, and each order completes with tracking.",
  ],
};

export function ConnectSteps({ platform }: { platform: keyof typeof STEPS }) {
  return (
    <Paper className="px-6 py-5">
      <Stamp>How to connect</Stamp>
      <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-small">
        {STEPS[platform].map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </Paper>
  );
}

export function DeveloperExample() {
  return (
    <Paper className="px-6 py-5">
      <Stamp>Placing an order</Stamp>
      <pre className="mt-3 overflow-x-auto rounded-card bg-paper-sunk px-4 py-3 font-mono text-meta leading-5">{EXAMPLE}</pre>
      <p className="mt-3 text-meta text-ink-faint">
        Sending the same externalReference again returns the order you already placed instead of creating a second one. Read it back with GET /v1/integration/orders/&#123;externalReference&#125;.
        Limits: 120 orders and 240 reads a minute per key.
      </p>
    </Paper>
  );
}
