import { TODAY } from "@/lib/constants"
import { delay } from "@/lib/delay"
import { countNights } from "@/lib/format"
import { reservations } from "@/features/reservations/api/data"

import type { Guest, GuestFormValues, GuestNote } from "../schema"

const toId = (name: string) => name.toLowerCase().replaceAll(" ", "-")

// Earlier stays for the guests who have been here before.
const history: Record<string, Pick<Guest, "group" | "stays" | "nights" | "spent">> = {
  "anita-gurung": { group: "Returning", stays: 2, nights: 5, spent: 61696 },
  "prakash-adhikari": { group: "VIP", stays: 4, nights: 9, spent: 132832 },
  "emma-lindqvist": { group: "Returning", stays: 1, nights: 3, spent: 30578 },
  "suresh-thapa": { group: "Returning", stays: 3, nights: 7, spent: 62544 },
  "tenzin-sherpa": { group: "VIP", stays: 5, nights: 17, spent: 239263 },
}

const added: Guest[] = []

const buildGuests = (): Guest[] => [
  ...added,
  ...reservations
    .filter((item) => item.propertyId === "himalayan-retreat")
    .map((item) => {
      const id = toId(item.guest)
      const past = history[id]
      return {
        id,
        name: item.guest,
        phone: item.phone,
        country: item.country,
        group: past?.group ?? ("New" as const),
        stays: (past?.stays ?? 0) + 1,
        nights: (past?.nights ?? 0) + countNights(item.checkIn, item.checkOut),
        spent: (past?.spent ?? 0) + item.total,
        lastStay: item.checkIn,
      }
    }),
]

export const getGuests = () => delay(buildGuests())

const notes: Record<string, GuestNote[]> = {
  "anita-gurung": [
    {
      id: 1,
      author: "Sabin Karki",
      date: "2026-12-22",
      text: "Asked for a quiet room. Moved from 202 to 206 before arrival.",
    },
    {
      id: 2,
      author: "Sarita Poudel",
      date: "2026-10-12",
      text: "Celebrated a birthday here. Sent a cake from the kitchen.",
    },
  ],
}

export function getGuest(guestId: string) {
  const guest = buildGuests().find((item) => item.id === guestId)
  if (!guest) return delay(null)
  return delay({
    ...guest,
    notes: notes[guestId] ?? [],
    reservations: reservations.filter((item) => toId(item.guest) === guestId),
  })
}

export function createGuest(values: GuestFormValues) {
  const guest: Guest = {
    ...values,
    id: toId(values.name),
    group: "New",
    stays: 0,
    nights: 0,
    spent: 0,
    lastStay: TODAY,
  }
  added.unshift(guest)
  return delay(guest)
}

export function addGuestNote(guestId: string, text: string) {
  const list = notes[guestId] ?? []
  notes[guestId] = [
    { id: list.length + 1, author: "Bimal Pandey", date: TODAY, text },
    ...list,
  ]
  return delay(notes[guestId])
}
