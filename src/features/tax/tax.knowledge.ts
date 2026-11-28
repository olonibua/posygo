import type { CreateTaxObligationInput, FileTaxDeadlineInput, ScheduleTaxDeadlineInput } from "@/shared";

import { describePage } from "@/features/assistant/knowledge/types";

export const TAX_KNOWLEDGE = describePage({
  route: "/admin/tax",
  title: "Tax & compliance",
  purpose: "For each country, what Posygo needs in place before it starts there and what it files once trading, with due dates, overdue items and how close fees are to a registration limit.",
  steps: [
    "Check Coming up for anything overdue or due in the next 90 days.",
    "Watch the registration limits. They compare fees charged in the last 12 months with the VAT or GST limit.",
    "Each country tile shows how many Before you start steps are done. Open a country to mark steps done, set due dates for regular filings or add items.",
  ],
  fields: {},
  related: [
    { href: "/admin/finance", label: "Finance" },
    { href: "/admin/email-alerts", label: "Email alerts" },
  ],
});

export const TAX_COUNTRY_KNOWLEDGE = describePage<CreateTaxObligationInput & FileTaxDeadlineInput & ScheduleTaxDeadlineInput>({
  route: "/admin/tax/[code]",
  title: "Country tax obligations",
  purpose: "The filings and payments for one country. Reminders go out 30, 7 and 1 days before each due date, then daily while it's overdue.",
  steps: [
    "Add the starter checklist, or add your own items. Once a country has items, Add missing checklist items brings in any new ones without touching what is there.",
    "Before you start lists the one-off steps to have in place before Posygo takes sellers' stock in that country. Select Mark done when each one is finished. Yearly ones, like the data protection fee, get a renewal date.",
    "Once you're trading lists the regular filings and payments. Set the due date for each one; most depend on the company's year end.",
    "When a regular filing is sent, select Mark filed with the date and reference. The next due date is added for you.",
    "Select Accountant confirmed once your accountant has checked that a filing applies.",
    "Keep the paperwork with each item: select Add a document to upload the application, approval letter, certificate or receipt as a PDF or photo (up to 20 MB). Select a document's name to open it.",
  ],
  fields: {
    title: { labels: ["Title"], meaning: "A short name for the filing or payment, for example VAT return.", mistakes: ["Use at least 3 characters."] },
    authority: { labels: ["Handled by"], meaning: "Who the filing goes to or who deals with it, for example HMRC, Companies House or your accountant." },
    stage: { labels: ["When it's needed"], meaning: "Before you start for one-off steps needed before trading in the country, or Once you're trading for regular filings." },
    description: { labels: ["What it is"], meaning: "A plain description of what has to be filed or paid, and when it applies." },
    cadence: { labels: ["How often"], meaning: "How often it repeats. Once means it doesn't repeat, so no next date is added after filing." },
    dueRule: { labels: ["When it's due"], meaning: "The rule for the deadline, for example 9 months after the year end. It's shown as a reminder when you set dates." },
    firstDueOn: { labels: ["First due date"], meaning: "The first deadline, if you know it. You can set it later instead." },
    owner: { labels: ["Owner"], meaning: "Who looks after this, for example your accountant or a team member." },
    guidanceUrl: { labels: ["Guidance link"], meaning: "A link to the official guidance, so anyone can check the rules.", mistakes: ["Enter a full web address starting with https://"] },
    filedOn: { labels: ["Filed on"], meaning: "The date it was actually filed or paid." },
    reference: { labels: ["Reference"], meaning: "The submission or payment reference from the authority, kept for your records." },
    note: { labels: ["Note"], meaning: "Anything worth remembering about this filing, for example who submitted it." },
    dueOn: { labels: ["Due date"], meaning: "The deadline for this filing. Reminders are based on this date." },
  },
  related: [{ href: "/admin/tax", label: "Tax & compliance" }],
});
