import { authClient } from "@/lib/auth"
import { delay } from "@/lib/delay"
import type { BillingPeriod, PlanId } from "@/features/plans/schema"

import type {
  ChangePasswordValues,
  InviteMemberValues,
  OrganizationValues,
  TeamMember,
} from "../schema"

let organization: OrganizationValues = {
  name: "Pandey Hospitality Group Pvt. Ltd.",
  pan: "609 482 175",
  registration: "248517/077/078",
  phone: "+977 71-540218",
  email: "accounts@pandeyhospitality.com.np",
  address: "Traffic Chowk, Butwal-11, Rupandehi, Lumbini Province",
}

const team: TeamMember[] = [
  { name: "Bimal Pandey", role: "Owner", access: "All properties", status: "Active", lastActive: "Now", twoStep: true },
  { name: "Anusha Pandey", role: "Admin", access: "All properties", status: "Active", lastActive: "Yesterday", twoStep: true },
  { name: "Sarita Poudel", role: "Manager", access: "Himalayan Retreat", status: "Active", lastActive: "Now", twoStep: true },
  { name: "Rajesh Maharjan", role: "Manager", access: "Thamel Courtyard Hotel", status: "Active", lastActive: "22 min ago", twoStep: true },
  { name: "Manoj Chaudhary", role: "Manager", access: "Rapti Riverside Resort", status: "Active", lastActive: "1 h ago", twoStep: false },
  { name: "Sunita Kewat", role: "Manager", access: "Maya Garden Lodge", status: "Active", lastActive: "Today, 08:15", twoStep: false },
  { name: "Dinesh Bhattarai", role: "Manager", access: "Siddhartha Guest House", status: "Active", lastActive: "Yesterday", twoStep: true },
  { name: "Kamal Regmi", role: "Accountant", access: "All properties", status: "Active", lastActive: "20 Dec", twoStep: true },
]

export const getOrganization = () => delay(organization)

export function saveOrganization(values: OrganizationValues) {
  organization = values
  return delay(organization)
}

export const getTeam = () => delay([...team])

export function inviteMember(values: InviteMemberValues) {
  const member: TeamMember = {
    name: values.name,
    role: values.role,
    access: values.access,
    status: "Invited",
    lastActive: "Never",
    twoStep: false,
  }
  team.push(member)
  return delay(member)
}

export const getBilling = () =>
  delay({
    planId: "pro" as PlanId,
    period: "halfYearly" as BillingPeriod,
    properties: 6,
    rooms: 142,
    members: 24,
    creditUsage: [
      { use: "AI replies", credits: 820 },
      { use: "SMS", credits: 300 },
      { use: "WhatsApp", credits: 120 },
    ],
    topUpCredits: 350,
    dueOn: "2027-01-01",
    invoices: [
      { id: "HAT-1093", period: "July to December 2026", amount: 40679 },
      { id: "HAT-0871", period: "January to June 2026", amount: 40679 },
    ],
  })

export const getActivity = () =>
  delay([
    { id: 1, time: "23 Dec, 18:20", person: "Bimal Pandey", action: "Changed Deluxe Lake View price for 29 to 31 Dec from 9,800 to 12,500", property: "Himalayan Retreat", from: "Web" },
    { id: 2, time: "23 Dec, 18:12", person: "Sabin Karki", action: "Added reservation HA-24824", property: "Himalayan Retreat", from: "Web" },
    { id: 3, time: "23 Dec, 17:30", person: "Krishna Sunar", action: "Closed room 307 until 26 Dec", property: "Himalayan Retreat", from: "Phone" },
    { id: 4, time: "23 Dec, 14:22", person: "Rajesh Maharjan", action: "Gave 8% discount on HA-24826", property: "Thamel Courtyard Hotel", from: "Web" },
    { id: 5, time: "23 Dec, 11:05", person: "Kamal Regmi", action: "Downloaded VAT report for November", property: "All properties", from: "Web" },
    { id: 6, time: "23 Dec, 10:46", person: "Sabin Karki", action: "Issued invoice INV-2083-0418", property: "Himalayan Retreat", from: "Web" },
    { id: 7, time: "22 Dec, 19:03", person: "Manoj Chaudhary", action: "Refunded NPR 2,400 on HA-24780", property: "Rapti Riverside Resort", from: "Web" },
    { id: 8, time: "21 Dec, 15:40", person: "Sarita Poudel", action: "Published website", property: "Himalayan Retreat", from: "Web" },
  ])

export async function getSessions() {
  const [current, list] = await Promise.all([authClient.getSession(), authClient.listSessions()])
  if (list.error) throw new Error(list.error.message || "Could not load your sessions")

  return list.data
    .map((session) => ({ ...session, current: session.token === current.data?.session.token }))
    .sort((a, b) => Number(b.current) - Number(a.current))
}

export async function endSession(token: string) {
  const { error } = await authClient.revokeSession({ token })
  if (error) throw new Error(error.message || "Something went wrong. Try again.")
}

export async function changePassword({ current, next }: ChangePasswordValues) {
  const { error } = await authClient.changePassword({
    currentPassword: current,
    newPassword: next,
    revokeOtherSessions: true,
  })
  if (error) throw new Error(error.message || "Something went wrong. Try again.")
}
