import type { Metadata } from "next"

import { RoomTypePage } from "@/features/rooms/pages/room-type-page"

export const metadata: Metadata = { title: "Room type" }

export default function Page() {
  return <RoomTypePage />
}
