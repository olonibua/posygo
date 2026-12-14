import type { SignupInput } from "@/shared";

import { describePage } from "@/features/assistant/knowledge/types";

export const SIGNUP_KNOWLEDGE = describePage<SignupInput>({
  route: "/signup",
  title: "Create your seller account",
  purpose: "Open a seller account, pick every country where you want to store stock, and confirm your email.",
  steps: [
    "Enter your business name.",
    "Pick every country you sell in. The first one you pick is your home country.",
    "Choose how you want to sell: fulfilment (you keep your stock and pay fees) or wholesale (Posygo buys your stock).",
    "Add your email and a password.",
    "Accept the terms and create your account.",
    "Type the code we email you to confirm your address.",
  ],
  fields: {
    businessName: { labels: ["Business name"], meaning: "The name of your business, as you want it to appear to us and on invoices.", mistakes: ["At least 2 characters."] },
    countryCodes: {
      labels: ["Where do you want to store stock?", "Choose a country", "Add another country"],
      meaning:
        "The countries where we'll keep your stock. Orders in each country are sent from stock in that same country, so pick every country you sell in from the drop-down; each one is added to the list and the cross removes it. Your first pick is your home country, used for your business checks and the activation fee. You can add more later in Settings.",
      mistakes: ["Pick at least one country.", "Only countries that are open are listed. If none show, we haven't opened yet."],
    },
    sellingModel: {
      labels: ["How do you want to sell?", "Fulfilment", "Wholesale"],
      meaning:
        "Fulfilment: you keep ownership of your stock in our hub, stay the seller, and pay storage and packing fees. Wholesale: Posygo buys your stock at your wholesale price, sells it, and pays you for each unit once its return period ends.",
      mistakes: ["Wholesale can only be picked when every country you chose is one where Posygo buys stock.", "You can ask us to change it later."],
    },
    email: { labels: ["Email"], meaning: "The email you'll sign in with. We send a code to confirm it." },
    password: {
      labels: ["Password"],
      meaning: "At least 8 characters. Something you'll remember that isn't used elsewhere.",
      mistakes: ["Passwords that have appeared in known data leaks aren't accepted."],
    },
    acceptTerms: { labels: [/^I agree/], meaning: "Confirms you accept the terms of service and the privacy policy." },
    referralCode: { labels: ["Referral code (optional)"], meaning: "A code from someone who invited you. You both get wallet credit when you start trading." },
  },
  related: [
    { href: "/pricing", label: "Prices" },
    { href: "/how-it-works", label: "How it works" },
  ],
});
