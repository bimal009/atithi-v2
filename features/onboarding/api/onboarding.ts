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
}

export const getOnboarding = () => delay(onboarding)

export function saveOnboardingStep(values: Partial<Onboarding>) {
  onboarding = { ...onboarding, ...values }
  return delay(onboarding)
}
