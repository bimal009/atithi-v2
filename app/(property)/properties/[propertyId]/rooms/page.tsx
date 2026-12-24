import type { Metadata } from "next"

import { RoomsPage } from "@/features/rooms/pages/rooms-page"

export const metadata: Metadata = { title: "Rooms" }

export default function Page() {
  return <RoomsPage />
}
