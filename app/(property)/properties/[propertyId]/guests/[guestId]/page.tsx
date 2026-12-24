import type { Metadata } from "next"

import { GuestPage } from "@/features/guests/pages/guest-page"

export const metadata: Metadata = { title: "Guest" }

export default function Page() {
  return <GuestPage />
}
