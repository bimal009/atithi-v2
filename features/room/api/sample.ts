import { delay } from "@/lib/delay"
import { reservations } from "@/features/reservations/api/data"
import { roomTypes } from "@/features/room-type/api/data"

import { rooms } from "./data"

export const getSampleRooms = () =>
  delay(
    rooms.map((room) => {
      const stay = reservations.find(
        (item) =>
          item.room === room.number &&
          ((room.status === "Occupied" && item.status === "Checked in") ||
            (room.status === "Reserved" && item.checkIn === "2026-12-23"))
      )
      return {
        ...room,
        type: roomTypes.find((type) => type.id === room.roomTypeId)!.name,
        guest: stay?.guest,
        reservationId: stay?.id,
        until: stay?.checkOut ?? room.until,
      }
    })
  )

export type SampleRoomRow = Awaited<ReturnType<typeof getSampleRooms>>[number]
