import { z } from "zod"

export const staffRoles = [
  "Manager",
  "Front desk",
  "Housekeeping",
  "Kitchen",
  "Maintenance",
] as const

export const inviteStaffSchema = z.object({
  name: z.string().min(2, "Enter the full name"),
  email: z.email("Enter a valid email"),
  role: z.enum(staffRoles),
})

export type InviteStaffValues = z.infer<typeof inviteStaffSchema>

export type StaffMember = Omit<InviteStaffValues, "email"> & {
  id: number
  phone: string | null
  status: "Active" | "Invited"
  lastActive: string
}

export const ROLE_ACCESS: Record<
  StaffMember["role"],
  { description: string; can: string[]; cannot: string[] }
> = {
  Manager: {
    description: "Everything except billing and deleting the property.",
    can: ["Reservations and guests", "Prices and payments", "Staff and settings"],
    cannot: ["Subscription and billing", "Delete the property"],
  },
  "Front desk": {
    description: "Reservations, guests, payments and inbox.",
    can: ["Reservations and guests", "Take payments", "Reply to messages"],
    cannot: ["Change prices", "Staff and settings"],
  },
  Housekeeping: {
    description: "Room status and cleaning tasks. No guest contact details.",
    can: ["Room status", "Cleaning tasks", "Report issues"],
    cannot: ["Guest phone numbers", "Prices and payments"],
  },
  Kitchen: {
    description: "Meal counts and food notes for each day.",
    can: ["Breakfast count per day", "Food notes and allergies"],
    cannot: ["Guest phone numbers", "Prices and payments"],
  },
  Maintenance: {
    description: "Issues and room closures.",
    can: ["Issues", "Close and reopen rooms"],
    cannot: ["Guest phone numbers", "Prices and payments"],
  },
}
