import type { Metadata } from "next"

import { InviteStaffPage } from "@/features/staff/pages/invite-staff-page"

export const metadata: Metadata = { title: "Invite staff" }

export default function Page() {
  return <InviteStaffPage />
}
