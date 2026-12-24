import type { Venue, VenueBooking } from "../schema"

export const venues: Venue[] = [
  {
    id: "banquet-hall",
    name: "Grand Banquet Hall",
    description: "Indoor hall with a stage, sound system and attached kitchen.",
    capacity: 400,
    price: 1450,
    priceUnit: "Per plate",
    image: "/images/heritage.jpg",
  },
  {
    id: "garden-lawn",
    name: "Garden Lawn",
    description: "Open lawn for weddings and evening receptions.",
    capacity: 600,
    price: 1250,
    priceUnit: "Per plate",
    image: "/images/lumbini.jpg",
  },
  {
    id: "meeting-room",
    name: "Meeting Room",
    description: "Projector, whiteboard and tea service.",
    capacity: 30,
    price: 12000,
    priceUnit: "Per day",
    image: "/images/standard.jpg",
  },
]

export const bookings: VenueBooking[] = [
  { id: "VB-101", venueId: "banquet-hall", customer: "Sushil Thapa", phone: "9847012345", occasion: "Wedding", date: "2026-12-27", slot: "Full day", guests: 350, advance: 100000 },
  { id: "VB-102", venueId: "garden-lawn", customer: "Anita Gurung", phone: "9806123456", occasion: "Reception", date: "2026-12-30", slot: "Evening", guests: 450, advance: 150000 },
  { id: "VB-103", venueId: "meeting-room", customer: "Ramesh Adhikari", phone: "9857098765", occasion: "Meeting", date: "2027-01-04", slot: "Morning", guests: 22, advance: 5000 },
]
