import { delay } from "@/lib/delay"

import type { InviteMemberValues, TeamMember } from "../schema"

const team: TeamMember[] = [
  { id: "bimal", name: "Bimal Pandey", role: "Owner", access: "All properties", status: "Active", lastActive: "Now", twoStep: true },
  { id: "anusha", name: "Anusha Pandey", role: "Admin", access: "All properties", status: "Active", lastActive: "Yesterday", twoStep: true },
  { id: "sarita", name: "Sarita Poudel", role: "Manager", access: "Himalayan Retreat", status: "Active", lastActive: "Now", twoStep: true },
  { id: "rajesh", name: "Rajesh Maharjan", role: "Manager", access: "Thamel Courtyard Hotel", status: "Active", lastActive: "22 min ago", twoStep: true },
  { id: "manoj", name: "Manoj Chaudhary", role: "Manager", access: "Rapti Riverside Resort", status: "Active", lastActive: "1 h ago", twoStep: false },
  { id: "sunita", name: "Sunita Kewat", role: "Manager", access: "Maya Garden Lodge", status: "Active", lastActive: "Today, 08:15", twoStep: false },
  { id: "dinesh", name: "Dinesh Bhattarai", role: "Manager", access: "Siddhartha Guest House", status: "Active", lastActive: "Yesterday", twoStep: true },
  { id: "kamal", name: "Kamal Regmi", role: "Accountant", access: "All properties", status: "Active", lastActive: "20 Dec", twoStep: true },
]

export const getTeam = () => delay([...team])

export function inviteMember(values: InviteMemberValues) {
  const member: TeamMember = {
    id: crypto.randomUUID(),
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
