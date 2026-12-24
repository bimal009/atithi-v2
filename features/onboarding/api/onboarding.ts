import { delay } from "@/lib/delay"

import type { Onboarding } from "../schema"

let onboarding: Onboarding = {
  organization: {
    name: "Pandey Hospitality Group Pvt. Ltd.",
    pan: "609 482 175",
    phone: "71-540218",
    email: "accounts@pandeyhospitality.com.np",
    size: "6 or more",
  },
  property: {
    name: "Himalayan Retreat",
    type: "Resort",
    address: "Lakeside Marg, Pokhara-6",
    district: "Kaski",
    phone: "61-465820",
    email: "stay@himalayanretreat.com.np",
    description:
      "Lakeside rooms facing the Annapurna range, a five minute walk from Phewa Lake, with a garden, pool and Nepali kitchen.",
  },
  rooms: {
    rooms: [
      { name: "Deluxe Lake View", count: 16, firstNumber: 201, rate: 9800 },
      { name: "Standard Garden", count: 14, firstNumber: 101, rate: 6400 },
    ],
  },
  booking: {
    checkIn: "14:00",
    checkOut: "11:00",
    autoConfirm: true,
    takeDeposit: true,
    deposit: 30,
    freeCancellation: true,
  },
  website: { template: "haven", address: "himalayanretreat" },
}

export const getOnboarding = () => delay(onboarding)

export function saveOnboardingStep(values: Partial<Onboarding>) {
  onboarding = { ...onboarding, ...values }
  return delay(onboarding)
}
