import type { Metadata } from "next"

import { RoomsPage } from "@/features/onboarding/pages/rooms-page"

export const metadata: Metadata = { title: "Set up: rooms" }

export default function Page() {
  return <RoomsPage />
}
