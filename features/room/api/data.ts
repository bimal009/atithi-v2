import { roomTypes } from "@/features/room-type/api/data"

import type { SampleRoom } from "../schema"

const reserved = [105, 211, 304, 310]
const available = [104, 109, 112, 113, 203, 209, 215, 301, 312]
const dirty = [104, 206, 304]
const cleaning = [110, 214]
const inspected = [310, 312]
const closed: Record<number, { note: string; closedUntil: string }> = {
  108: { note: "Leaking window", closedUntil: "2026-12-24" },
  307: { note: "Geyser fault", closedUntil: "2026-12-26" },
}

export const rooms: SampleRoom[] = roomTypes
  .flatMap((type) =>
    type.numbers.map(
      (number): SampleRoom => ({
        number,
        floor: Math.floor(number / 100),
        roomTypeId: type.id,
        status: closed[number]
          ? "Out of order"
          : reserved.includes(number)
            ? "Reserved"
            : available.includes(number)
              ? "Available"
              : "Occupied",
        cleaningStatus: dirty.includes(number)
          ? "Dirty"
          : cleaning.includes(number)
            ? "Cleaning"
            : inspected.includes(number)
              ? "Inspected"
              : "Clean",
        ...closed[number],
      })
    )
  )
  .sort((a, b) => a.number - b.number)
