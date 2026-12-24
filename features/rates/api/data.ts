import type { AvailabilityDay, RatePlan } from "../schema"

export const ratePlans: RatePlan[] = [
  {
    id: "room-only",
    name: "Room only",
    priceMode: "Set a separate price for each room type",
    adjustment: "Plus an amount",
    amount: 0,
    cancellation: "Free until 48 hours before",
    payment: "30% deposit",
    breakfast: false,
    minNights: 1,
    active: true,
  },
  {
    id: "bed-and-breakfast",
    name: "Bed and breakfast",
    priceMode: "Follow another plan",
    adjustment: "Plus an amount",
    amount: 1400,
    cancellation: "Free until 48 hours before",
    payment: "30% deposit",
    breakfast: true,
    minNights: 1,
    active: true,
  },
  {
    id: "non-refundable",
    name: "Non-refundable",
    priceMode: "Follow another plan",
    adjustment: "Less a percentage",
    amount: 12,
    cancellation: "No refund after booking",
    payment: "100% when booking",
    breakfast: false,
    minNights: 1,
    active: true,
  },
  {
    id: "long-stay",
    name: "Long stay, 7 nights",
    priceMode: "Follow another plan",
    adjustment: "Less a percentage",
    amount: 18,
    cancellation: "Free until 7 days before",
    payment: "30% deposit",
    breakfast: true,
    minNights: 7,
    active: true,
  },
  {
    id: "dashain-tihar-2026",
    name: "Dashain and Tihar 2026",
    priceMode: "Follow another plan",
    adjustment: "Plus a percentage",
    amount: 25,
    cancellation: "Free until 7 days before",
    payment: "30% deposit",
    breakfast: true,
    minNights: 2,
    active: false,
  },
]

const free: Record<string, number[]> = {
  "deluxe-lake-view": [3, 1, 0, 0, 0, 1, 0, 1, 0],
  "standard-garden": [4, 4, 3, 1, 1, 2, 0, 2, 1],
  "twin-mountain-view": [1, 1, 0, 1, 1, 0, 0, 0, 1],
  "family-suite": [1, 0, 0, 0, 0, 0, 0, 0, 0],
}
const basePrice: Record<string, number> = {
  "deluxe-lake-view": 9800,
  "standard-garden": 6400,
  "twin-mountain-view": 8200,
  "family-suite": 16500,
}

export const availability: Record<string, AvailabilityDay[]> = Object.fromEntries(
  Object.entries(free).map(([roomTypeId, counts]) => [
    roomTypeId,
    counts.map((count, index) => {
      const isNewYear = index >= 6
      const increase = isNewYear ? 1.28 : index === 2 || index === 3 ? 1.14 : 1
      return {
        date: `2026-12-${23 + index}`,
        free: count,
        price: Math.round((basePrice[roomTypeId] * increase) / 100) * 100,
        minNights: isNewYear ? 2 : 1,
      }
    }),
  ])
)
