import type { Metadata } from "next"

import { NewRoomTypePage } from "@/features/room-type/pages/new-room-type-page"

export const metadata: Metadata = { title: "Add room type" }

export default function Page() {
  return <NewRoomTypePage />
}
