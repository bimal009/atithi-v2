import { delay } from "@/lib/delay"

import type { RoomTypeFormValues } from "../schema"
import { roomTypes } from "./data"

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
