import { z } from "zod"

export const organizationSchema = z.object({
  name: z.string().min(2, "Enter the registered name"),
  pan: z.string().regex(/^[\d ]{9,11}$/, "Nine digits"),
  registration: z.string().min(3, "Enter the registration number"),
  phone: z.string().min(8, "Enter a phone number"),
  email: z.email("Enter a valid email"),
  address: z.string().min(5, "Enter the address"),
})

export type OrganizationValues = z.infer<typeof organizationSchema>

export const teamRoles = ["Admin", "Manager", "Accountant"] as const

export const inviteMemberSchema = z.object({
  name: z.string().min(2, "Enter the full name"),
  email: z.email("Enter a valid email"),
  role: z.enum(teamRoles),
  access: z.string().min(1, "Choose the access"),
})

export type InviteMemberValues = z.infer<typeof inviteMemberSchema>

export type TeamMember = {
  name: string
  role: (typeof teamRoles)[number] | "Owner"
  access: string
  twoStep: boolean
  status: "Active" | "Invited"
  lastActive: string
}

export const changePasswordSchema = z.object({
  current: z.string().min(1, "Enter your current password"),
  next: z.string().min(10, "Use 10 characters or more").regex(/\d/, "Add at least one number"),
})

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>
