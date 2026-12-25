import type { AvailabilityDay } from "../schema"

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
