import { delay } from "@/lib/delay"

import type { InviteStaffValues, StaffMember } from "../schema"

const staff: StaffMember[] = [
  { id: 1, name: "Sarita Poudel", role: "Manager", phone: "+977 985-6033127", status: "Active", lastActive: "Now" },
  { id: 2, name: "Sabin Karki", role: "Front desk", phone: "+977 984-6120985", status: "Active", lastActive: "Now" },
  { id: 3, name: "Pooja Gurung", role: "Front desk", phone: "+977 980-5527714", status: "Active", lastActive: "Yesterday" },
  { id: 4, name: "Laxmi Pariyar", role: "Housekeeping", phone: "+977 981-6640329", status: "Active", lastActive: "12 min ago" },
  { id: 5, name: "Maya Thapa Magar", role: "Housekeeping", phone: "+977 986-0154473", status: "Active", lastActive: "8 min ago" },
  { id: 6, name: "Krishna Sunar", role: "Maintenance", phone: "+977 984-6093351", status: "Active", lastActive: "1 h ago" },
  { id: 7, name: "Nabin Bhandari", role: "Kitchen", phone: "+977 982-7718206", status: "Invited", lastActive: "Never" },
]

export const getStaff = () => delay([...staff])

export function inviteStaff(values: InviteStaffValues) {
  const member: StaffMember = {
    name: values.name,
    role: values.role,
    phone: null,
    id: staff.length + 1,
    status: "Invited",
    lastActive: "Never",
  }
  staff.push(member)
  return delay(member)
}
