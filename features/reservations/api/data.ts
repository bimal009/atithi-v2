import type { Channel } from "@/lib/constants"
import { countNights } from "@/lib/format"
import { rooms } from "@/features/room/api/data"
import { roomTypes } from "@/features/room-type/api/data"

import type { SampleReservation, ReservationStatus } from "../schema"

const SERVICE_AND_VAT = 1.1 * 1.13

export const stayTotal = (rate: number, checkIn: string, checkOut: string) =>
  Math.round(rate * countNights(checkIn, checkOut) * SERVICE_AND_VAT)

const typeOf = (room: number) =>
  roomTypes.find((type) => type.numbers.includes(room))!

function stay(
  id: number,
  guest: string,
  room: number,
  checkIn: string,
  checkOut: string,
  channel: Channel,
  status: ReservationStatus = "Confirmed",
  paidShare = 0,
  phone = "+977 984-1000000",
  country = "Kathmandu, Nepal",
  adults = 2,
  children = 0
): SampleReservation {
  const type = typeOf(room)
  const total = stayTotal(type.basePrice, checkIn, checkOut)
  return {
    id: `HA-${id}`,
    propertyId: "himalayan-retreat",
    guest,
    phone,
    country,
    adults,
    children,
    roomType: type.name,
    room: status === "Cancelled" ? null : room,
    checkIn,
    checkOut,
    channel,
    status,
    total,
    paidAmount: Math.round(total * paidShare),
  }
}

const named = [
  stay(24817, "Anita Gurung", 206, "2026-12-22", "2026-12-25", "direct", "Checked in", 0.5, "+977 984-1523076"),
  stay(24822, "Prakash Adhikari", 310, "2026-12-23", "2026-12-27", "direct", "Confirmed", 0.3, "+977 985-6021148", "Butwal, Nepal", 2, 2),
  stay(24824, "Emma Lindqvist", 304, "2026-12-23", "2026-12-26", "direct", "Confirmed", 1, "+46 70 418 22 65", "Uppsala, Sweden"),
  stay(24829, "Nisha Shrestha", 211, "2026-12-23", "2026-12-25", "whatsapp", "Confirmed", 0, "+977 981-8840217", "Lalitpur, Nepal"),
  stay(24835, "Gopal Khadka", 105, "2026-12-23", "2026-12-24", "whatsapp", "Confirmed", 0, "+977 986-7315402", "Baglung, Nepal", 1),
  stay(24808, "Daniel Okafor", 302, "2026-12-19", "2026-12-24", "direct", "Checked in", 1, "+44 7700 900418", "Leeds, United Kingdom", 1),
  stay(24831, "Rohan Mehta", 203, "2026-12-24", "2026-12-28", "direct", "Confirmed", 0, "+91 98204 41573", "Pune, India", 2, 1),
  stay(24833, "Kabita Rai", 109, "2026-12-24", "2026-12-26", "messenger", "Pending", 0, "+977 980-6129384", "Dharan, Nepal"),
  stay(24836, "Bikash Tamang", 112, "2026-12-26", "2026-12-28", "direct", "Pending", 0, "+977 984-9027716", "Hetauda, Nepal"),
  stay(24838, "Claire Fontaine", 312, "2026-12-28", "2027-01-02", "whatsapp", "Confirmed", 0.2, "+33 6 39 98 14 07", "Lyon, France", 3),
  stay(24811, "Suresh Thapa", 104, "2026-12-20", "2026-12-23", "whatsapp", "Checked out", 1, "+977 985-1107339", "Pokhara, Nepal"),
  stay(24840, "Dipendra Chaudhary", 113, "2026-12-27", "2026-12-29", "direct", "Cancelled", 0, "+977 981-4478120", "Tulsipur, Nepal", 1),
  stay(24799, "Tenzin Sherpa", 214, "2026-12-20", "2026-12-26", "direct", "Checked in", 0.4, "+977 980-3341870", "Namche, Nepal"),
  stay(24827, "Mina Pun", 104, "2026-12-24", "2026-12-27", "direct"),
  stay(24828, "Yusuf Rahman", 105, "2026-12-26", "2026-12-30", "whatsapp", "Confirmed", 0.3, "+880 1711-204418", "Sylhet, Bangladesh"),
  stay(24842, "Asmita Lama", 108, "2026-12-28", "2026-12-31", "direct"),
  stay(24843, "Sofia Marino", 109, "2026-12-29", "2027-01-01", "direct", "Confirmed", 1, "+39 347 220 4185", "Bologna, Italy"),
  stay(24845, "Deepak Oli", 112, "2026-12-30", "2027-01-02", "direct"),
  stay(24846, "Ingrid Moen", 203, "2026-12-29", "2027-01-02", "direct", "Confirmed", 0.3, "+47 412 60 377", "Bergen, Norway"),
  stay(24847, "Kiran Bajracharya", 206, "2026-12-26", "2026-12-31", "direct", "Confirmed", 0.3),
  stay(24848, "Priyanka Das", 209, "2026-12-25", "2026-12-29", "whatsapp", "Confirmed", 0, "+91 98310 66204", "Kolkata, India"),
  stay(24849, "Lars Becker", 211, "2026-12-27", "2027-01-01", "direct", "Confirmed", 1, "+49 171 408 2219", "Leipzig, Germany"),
  stay(24850, "Alina Popa", 214, "2026-12-28", "2027-01-02", "direct", "Confirmed", 0, "+40 722 318 604", "Cluj, Romania"),
  stay(24851, "Sunil Hamal", 302, "2026-12-25", "2026-12-28", "direct"),
  stay(24852, "Rita Bohara", 304, "2026-12-27", "2026-12-31", "whatsapp"),
  stay(24853, "Hugo Martin", 307, "2026-12-28", "2027-01-01", "direct", "Confirmed", 1, "+33 7 56 78 02 41", "Nantes, France"),
  stay(24854, "Sharma family", 310, "2026-12-29", "2027-01-02", "direct", "Confirmed", 0.3, "+977 985-5110462", "Bharatpur, Nepal", 3, 2),
]

// Fills the other occupied rooms, so the room map, the list and the calendar agree.
const walkIns = [
  "Aarati Joshi", "Bishnu Paudel", "Chandra Rana", "Diya Kapoor", "Eklavya Singh",
  "Farhan Ali", "Gita Magar", "Harka Limbu", "Isha Karmacharya", "Jeevan Subedi",
  "Karuna Thakali", "Lochan Rijal", "Manisha KC", "Nabina Tuladhar", "Oshin Rai",
  "Pasang Lama", "Rekha Ghimire", "Samir Dhakal", "Tara Bhusal", "Ujjwal Pant",
  "Vikram Nair", "Yamuna Regmi", "Zara Khan", "Amrit Dahal", "Bina Sapkota",
]
const channels: Channel[] = ["direct", "whatsapp", "direct", "messenger", "instagram"]
const takenRooms = [206, 214, 302]

const inHouse = rooms
  .filter((room) => room.status === "Occupied" && !takenRooms.includes(room.number))
  .map((room, index) =>
    stay(
      24750 + index,
      walkIns[index],
      room.number,
      `2026-12-${20 + (index % 3)}`,
      `2026-12-${index % 9 === 0 ? 23 : 24 + (index % 4)}`,
      channels[index % channels.length],
      "Checked in",
      index % 2 ? 1 : 0.3,
      `+977 984-${1200000 + index * 7919}`
    )
  )

const other = (
  id: number,
  propertyId: string,
  guest: string,
  roomType: string,
  room: number,
  checkIn: string,
  checkOut: string,
  channel: Channel,
  status: ReservationStatus,
  total: number
): SampleReservation => ({
  id: `HA-${id}`,
  propertyId,
  guest,
  phone: "+977 985-7044126",
  country: "Nepal",
  adults: 2,
  children: 0,
  roomType,
  room,
  checkIn,
  checkOut,
  channel,
  status,
  total,
  paidAmount: 0,
})

export const reservations: SampleReservation[] = [
  ...named,
  ...inHouse,
  other(24826, "thamel-courtyard", "Arjun Basnet", "Courtyard Double", 204, "2026-12-23", "2026-12-25", "direct", "Checked in", 18595),
  other(24819, "rapti-riverside", "Mei Tanaka", "River Cottage", 12, "2026-12-22", "2026-12-25", "direct", "Checked in", 33561),
  other(24790, "maya-garden", "Hari Gurung", "Garden Double", 6, "2027-01-02", "2027-01-04", "direct", "Confirmed", 10243),
  other(24841, "siddhartha-guest-house", "Sushil Neupane", "Standard Twin", 8, "2026-12-23", "2026-12-24", "messenger", "Pending", 3667),
  other(24801, "patan-heritage", "Olivia Hartmann", "Newari Attic", 3, "2026-12-21", "2026-12-24", "direct", "Checked in", 18570),
  other(24844, "thamel-courtyard", "Ramesh Yadav", "Courtyard Single", 109, "2026-12-24", "2026-12-26", "whatsapp", "Confirmed", 14419),
]
