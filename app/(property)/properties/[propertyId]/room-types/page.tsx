import type { Metadata } from "next"

import { RoomTypesPage } from "@/features/room-type/pages/room-types-page"

export const metadata: Metadata = { title: "Room types" }

export default function Page() {
  return <RoomTypesPage />
}
