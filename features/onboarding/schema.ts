import { z } from "zod"

export const organizationStepSchema = z.object({
  name: z.string().min(2, "Enter the registered name"),
  pan: z.string().regex(/^[\d ]{9,11}$/, "Nine digits, as on your registration"),
  phone: z.string().min(7, "Enter a phone number"),
  email: z.email("Enter a valid email"),
  size: z.enum(["Just one", "2 to 5", "6 or more"]),
})

export type OrganizationStep = z.infer<typeof organizationStepSchema>

export type Onboarding = {
  organization: OrganizationStep
}
