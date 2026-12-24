import type { Room, RoomType } from "../schema"

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index)

export const roomTypes: RoomType[] = [
  {
    id: "deluxe-lake-view",
    code: "DLX",
    name: "Deluxe Lake View",
    description:
      "Corner and front rooms on the second floor with a private balcony facing Phewa Lake and Machhapuchhre.",
    image: "/images/deluxe.jpg",
    bed: "1 king bed",
    size: 32,
    adults: 2,
    maxGuests: 3,
    rate: 9800,
    extraAdult: 1800,
    child: 900,
    numbers: range(201, 216),
    amenities: [
      "Lake view",
      "Private balcony",
      "Air conditioning",
      "Heater",
      "Free Wi-Fi",
      "Smart TV",
      "Tea and coffee",
      "Mini fridge",
      "Work desk",
    ],
  },
  {
    id: "standard-garden",
    code: "STD",
    name: "Standard Garden",
    description: "Ground floor rooms that open onto the garden.",
    image: "/images/standard.jpg",
    bed: "1 queen bed",
    size: 22,
    adults: 2,
    maxGuests: 2,
    rate: 6400,
    extraAdult: 1800,
    child: 900,
    numbers: range(101, 114),
    amenities: ["Heater", "Free Wi-Fi", "Smart TV", "Tea and coffee"],
  },
  {
    id: "twin-mountain-view",
    code: "TWN",
    name: "Twin Mountain View",
    description: "Third floor rooms with two beds and a clear view of the range.",
    image: "/images/twin.jpg",
    bed: "2 single beds",
    size: 26,
    adults: 2,
    maxGuests: 2,
    rate: 8200,
    extraAdult: 1800,
    child: 900,
    numbers: range(301, 308),
    amenities: ["Air conditioning", "Heater", "Free Wi-Fi", "Smart TV", "Work desk"],
  },
  {
    id: "family-suite",
    code: "STE",
    name: "Family Suite",
    description: "Two connected rooms with a sitting area and a wide balcony.",
    image: "/images/suite.jpg",
    bed: "1 king, 2 single",
    size: 54,
    adults: 3,
    maxGuests: 5,
    rate: 16500,
    extraAdult: 1800,
    child: 900,
    numbers: range(309, 312),
    amenities: [
      "Lake view",
      "Private balcony",
      "Air conditioning",
      "Heater",
      "Free Wi-Fi",
      "Smart TV",
      "Bathtub",
      "Mini fridge",
      "Safe",
    ],
  },
]

const reserved = [105, 211, 304, 310]
const available = [104, 109, 112, 113, 203, 209, 215, 301, 312]
const dirty = [104, 206, 304]
const cleaning = [110, 214]
const inspected = [310, 312]
const closed: Record<number, { note: string; until: string }> = {
  108: { note: "Leaking window", until: "2026-12-24" },
  307: { note: "Geyser fault", until: "2026-12-26" },
}

export const rooms: Room[] = roomTypes
  .flatMap((type) =>
    type.numbers.map(
      (number): Room => ({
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
        cleaning: dirty.includes(number)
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
