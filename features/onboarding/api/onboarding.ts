import { delay } from "@/lib/delay"

import type { CreateOrganization } from "@/features/organization/schema"

let onboarding: { organization: CreateOrganization } = {
  organization: {
    name: "Pandey Hospitality Group Pvt. Ltd.",
    pan: "609482175",
    phone: "9857012345",
    email: "accounts@pandeyhospitality.com.np",
    size: "6 or more",
  },
}

export const getOnboarding = () => delay(onboarding)

export function saveOnboardingStep(values: Partial<{ organization: CreateOrganization }>) {
  onboarding = { ...onboarding, ...values }
  return delay(onboarding)
}
