import type { CreditUse, Plan, PlanId } from "../schema"

export const TRIAL_DAYS = 14

// Enough to try the assistant.
export const TRIAL_CREDITS = 10

// Top-up credits last a year.
export const TOPUP_MONTHS = 12

export const CREDIT_RATES: Record<CreditUse, { use: string; credits: number }> = {
  ai_reply: { use: "AI reply", credits: 1 },
  sms: { use: "Nepal SMS", credits: 1 },
  whatsapp_promotion: { use: "WhatsApp offer or promotion", credits: 15 },
}

// A trial can add as much as this plan allows.
export const TRIAL_PLAN: PlanId = "growth"

export const CREDIT_PACKS = [
  { credits: 500, price: 999 },
  { credits: 2000, price: 3499 },
  { credits: 5000, price: 7499 },
]

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For one small hotel, lodge or homestay",
    halfYearly: 5999,
    yearly: 9990,
    properties: 1,
    rooms: 10,
    members: 3,
    extraProperty: null,
    extraRooms: 0,
    extraMembers: 0,
    credits: 100,
    features: [
      "Hotel website on your own domain",
      "Online booking",
      "Reservations and room calendar",
      "Guest records and invoices",
      "100 credits a month for SMS",
    ],
    recommended: false,
  },
  {
    id: "growth",
    name: "Growth",
    description: "For a busy hotel with a front desk team",
    halfYearly: 14999,
    yearly: 24990,
    properties: 2,
    rooms: 60,
    members: 10,
    extraProperty: { halfYearly: 7799, yearly: 12990 },
    extraRooms: 25,
    extraMembers: 5,
    credits: 600,
    features: [
      "Everything in Starter",
      "WhatsApp, Messenger and Instagram inbox",
      "Housekeeping and maintenance",
      "Automatic messages and reports",
      "600 credits a month for AI replies and messages",
    ],
    recommended: true,
  },
  {
    id: "pro",
    name: "Pro",
    description: "For owners who run several hotels",
    halfYearly: 35999,
    yearly: 59990,
    properties: 10,
    rooms: 200,
    members: 40,
    extraProperty: { halfYearly: 4199, yearly: 6990 },
    extraRooms: 25,
    extraMembers: 5,
    credits: 2000,
    features: [
      "Everything in Growth",
      "Analytics across all your hotels",
      "Activity log for the whole team",
      "2,000 credits a month for AI replies and messages",
    ],
    recommended: false,
  },
]
