import { delay } from "@/lib/delay"
import { reservations } from "@/features/reservations/api/data"

import type { RoomTypeFormValues } from "../schema"
import { rooms, roomTypes } from "./data"

export const getRoomTypes = () => delay([...roomTypes])

export const getRoomType = (roomTypeId: string) =>
  delay(roomTypes.find((type) => type.id === roomTypeId) ?? null)

export function saveRoomType(
  roomTypeId: string | undefined,
  values: RoomTypeFormValues
) {
  const existing = roomTypes.find((type) => type.id === roomTypeId)
  if (existing) return delay(Object.assign(existing, values))

  const created = {
    ...values,
    id: values.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    image: "/images/heritage.jpg",
    numbers: [],
  }
  roomTypes.push(created)
  return delay(created)
}

export const getRooms = () =>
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

export type RoomRow = Awaited<ReturnType<typeof getRooms>>[number]
