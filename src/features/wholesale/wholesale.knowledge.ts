import type { ApproveProductPriceInput, PurchaseOrderActionInput, RecordSupplierPaymentInput, SupplierPayoutAccountInput, WholesaleReasonInput } from "@/shared";

import { describePage } from "@/features/assistant/knowledge/types";

export const PURCHASE_ORDERS_KNOWLEDGE = describePage<Record<"group" | "view" | "method", unknown> & SupplierPayoutAccountInput>({
  route: "/purchase-orders",
  title: "Purchase orders",
  purpose: "In countries where Posygo buys your stock, every order we place with you, plus the supply agreement that explains when you're paid.",
  steps: [
    "Use the country menu at the top of the page to choose a country where Posygo buys your stock.",
    "Sign the supply agreement before you accept your first purchase order.",
    "Open a purchase order waiting for you, check the products, units and prices, then accept or decline it.",
    "After accepting, send the stock in against that purchase order from the purchase order page.",
  ],
  fields: {
    view: { labels: ["Purchase orders or payments"], meaning: "Payments shows what we owe you, when we'll pay, your bank details, your monthly statements and any stock coming up for settlement." },
    accountName: { labels: ["Account name"], meaning: "The name on your export account, exactly as your bank shows it." },
    bankName: { labels: ["Bank name"], meaning: "The bank that holds your export account." },
    bankAddress: { labels: ["Bank branch address"], meaning: "The branch address your bank gives for international payments." },
    swiftCode: { labels: ["SWIFT/BIC code"], meaning: "Your bank's international code.", mistakes: ["Use the 8 or 11 character code, letters and numbers only."] },
    accountNumber: {
      labels: ["Account number"],
      meaning:
        "Your export account number. Use the account your bank links to your export paperwork, so payments can be matched to the goods you sent. After any change we wait 7 days before paying into it.",
    },
    currency: { labels: ["Account currency"], meaning: "The currency the account holds: US dollars, pounds or euros." },
    method: {
      labels: ["How you're paid"],
      meaning:
        "Where it's offered, choose between your export account, paid by international transfer, and your local bank account, paid in your own currency through Flutterwave at the rate on the day we pay. Local payments don't arrive in your export account, so check what your bank needs for your export paperwork. A change applies from your next statement.",
    },
    group: {
      labels: ["Filter purchase orders"],
      meaning:
        "Waiting for you shows orders you still need to accept or decline. Accepted shows orders you've agreed to and still need to send. Finished covers received, declined and cancelled orders.",
    },
  },
  related: [
    { href: "/inbound/new", label: "Send stock in" },
    { href: "/products", label: "Your products" },
  ],
});

export const PURCHASE_ORDER_KNOWLEDGE = describePage<PurchaseOrderActionInput>({
  route: "/purchase-orders/[id]",
  title: "Purchase order",
  purpose: "One order Posygo has placed with you: the products, units and wholesale prices, and how much has arrived at the hub.",
  steps: [
    "Check every product, unit count and price.",
    "Accept the order if you can send all of it, or decline it and tell us why.",
    "Once accepted, choose Send this stock to declare the shipment. The products and units are filled in for you.",
    "We own the stock once the hub has counted it, and we pay you each month for the units that sold and whose return period has ended.",
  ],
  fields: {
    action: { labels: [], meaning: "Accept agrees to supply the stock at the prices shown. Decline tells us you can't supply it." },
    reason: { labels: ["Tell us why"], meaning: "Why you're declining, for example a product is out of stock or the quantity is too high.", mistakes: ["Write at least 10 characters."] },
  },
  related: [
    { href: "/purchase-orders", label: "All purchase orders" },
    { href: "/inbound", label: "Stock shipments" },
  ],
});

export const ADMIN_WHOLESALE_KNOWLEDGE = describePage<ApproveProductPriceInput & WholesaleReasonInput>({
  route: "/admin/wholesale",
  title: "Wholesale",
  purpose: "Review the wholesale prices sellers send for countries where Posygo buys stock, and follow every purchase order.",
  steps: [
    "Open Prices to see prices waiting for review. Choose Review on a product.",
    "Set the price customers will pay and approve it, or send it back to the seller with a reason.",
    "Open Purchase orders to follow orders by status.",
    "Create a new purchase order once a seller has approved prices.",
  ],
  fields: {
    sellingMinor: { labels: ["Selling price, incl. VAT"], meaning: "What customers pay for one unit. The gross margin shown is before VAT, postage and payment fees." },
    reason: { labels: ["Or send it back with a reason"], meaning: "Tells the seller what to change. They see it on the product page.", mistakes: ["Write at least 10 characters."] },
  },
  related: [{ href: "/admin/wholesale/purchase-orders/new", label: "New purchase order" }],
});

export const NEW_PURCHASE_ORDER_KNOWLEDGE = describePage<Record<"seller" | "units" | "note", unknown>>({
  route: "/admin/wholesale/purchase-orders/new",
  title: "New purchase order",
  purpose: "Order stock from a seller at their approved wholesale prices.",
  steps: ["Choose the seller and country.", "Enter units for each product you want. Leave a product blank to skip it.", "Save the draft, then open it and send it to the seller."],
  fields: {
    seller: { labels: ["Seller and country"], meaning: "Only sellers with approved wholesale prices appear." },
    units: { labels: [/^Units of /], meaning: "How many units to order. A product's first order is capped until it has sold through once.", mistakes: ["Use whole numbers."] },
    note: { labels: ["Note for the seller"], meaning: "Optional instructions the seller sees, like delivery timing or packaging." },
  },
  related: [{ href: "/admin/wholesale", label: "Wholesale" }],
});

export const ADMIN_PURCHASE_ORDER_KNOWLEDGE = describePage<PurchaseOrderActionInput>({
  route: "/admin/wholesale/purchase-orders/[id]",
  title: "Purchase order",
  purpose: "One purchase order: its products, units, prices and progress from draft to received.",
  steps: ["Check the lines and total.", "Send a draft to the seller when it's ready.", "Cancel an order that isn't needed any more, with a reason the seller can see."],
  fields: {
    action: { labels: [], meaning: "Send asks the seller to accept the order. Cancel stops it, and is blocked once stock is on its way." },
    reason: { labels: ["Reason"], meaning: "Why you're cancelling. The seller sees it.", mistakes: ["Write at least 10 characters."] },
  },
  related: [{ href: "/admin/wholesale", label: "Wholesale" }],
});

export const STATEMENT_KNOWLEDGE = describePage({
  route: "/purchase-orders/statements/[id]",
  title: "Statement",
  purpose: "One monthly statement: every unit we paid you for, any adjustments, and how and when the payment was sent.",
  steps: [
    "Check the units and amounts.",
    "Check the payment reference against what arrives in your account. If you're paid into a local account, Received as shows the amount in your own currency.",
    "Contact us from Messages if anything doesn't match.",
  ],
  fields: {},
  related: [{ href: "/purchase-orders", label: "Purchase orders and payments" }],
});

export const ADMIN_STATEMENT_KNOWLEDGE = describePage<RecordSupplierPaymentInput>({
  route: "/admin/wholesale/statements/[id]",
  title: "Supplier statement",
  purpose: "A monthly statement of what Posygo owes a supplier, with the bank details to pay it and the record of payment.",
  steps: [
    "Check every line, then approve the statement. Approving needs finance approval rights.",
    "For a supplier paid into their export account, a different team member shows the full account number, copies the wire instruction, sends the money from the bank, then records the payment here with its reference and the supplier's export reference.",
    "For a supplier paid into a local bank account, a different team member checks today's rate, then sends the payment through Flutterwave. The statement shows Sending until the bank confirms, then Paid. If the bank returns it, the statement goes back to Approved.",
  ],
  fields: {
    rail: { labels: ["Sent with"], meaning: "How the money was sent." },
    paymentReference: { labels: ["Payment reference"], meaning: "The transfer reference from the bank or provider.", mistakes: ["Use at least 4 characters."] },
    exportReference: { labels: ["Export reference (optional)"], meaning: "The supplier's Form NXP number, so their bank can match the payment to the export." },
  },
  related: [{ href: "/admin/wholesale", label: "Wholesale" }],
});
