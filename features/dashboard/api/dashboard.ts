import { delay } from "@/lib/delay"

import type { Night } from "../schema"

const nights: Night[] = [
  { date: "2026-12-23", sold: 31, free: 9, rate: 9800 },
  { date: "2026-12-24", sold: 34, free: 6, rate: 9800 },
  { date: "2026-12-25", sold: 37, free: 3, rate: 11200 },
  { date: "2026-12-26", sold: 38, free: 2, rate: 11200 },
  { date: "2026-12-27", sold: 38, free: 2, rate: 9800 },
  { date: "2026-12-28", sold: 37, free: 3, rate: 9800 },
  { date: "2026-12-29", sold: 40, free: 0, rate: 12500 },
]

export const getNextNights = () => delay(nights)
