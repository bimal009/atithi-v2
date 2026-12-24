import { z } from "zod"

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
