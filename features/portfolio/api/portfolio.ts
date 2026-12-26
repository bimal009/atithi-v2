import { addDays, format, parseISO } from "date-fns"

import { TODAY, type Channel } from "@/lib/constants"
import { delay } from "@/lib/delay"
import { getProperties } from "@/features/properties/api/properties"

import type { NewBooking, PortfolioAlert } from "../schema"

const noStats = { rooms: 0, occupied: 0, arrivals: 0, departures: 0, averageRate: 0, revenue: 0 }

const getPortfolioProperties = async () =>
  (await getProperties()).items.map((property) => ({ ...property, ...noStats }))

const nextDay = (index: number) =>
  format(addDays(parseISO(TODAY), index), "yyyy-MM-dd")

const alerts: PortfolioAlert[] = []

const newBookings: NewBooking[] = []

const thisYear = [73, 76, 81, 79, 74, 77, 84, 91, 93, 86, 75, 66, 61, 58]
const lastYear = [64, 66, 70, 69, 65, 66, 72, 78, 81, 76, 68, 60, 56, 54]

export const getOverview = async () =>
  delay({
    properties: await getPortfolioProperties(),
    alerts,
    newBookings,
    forecast: thisYear.map((value, index) => ({
      label: format(parseISO(nextDay(index)), "d MMM"),
      thisYear: value,
      lastYear: lastYear[index],
    })),
    sources: [
      { label: "Direct website", value: 1130, text: "60%" },
      { label: "WhatsApp", value: 452, text: "24%" },
      { label: "Messenger", value: 207, text: "11%" },
      { label: "Instagram", value: 94, text: "5%" },
    ],
  })

// Rooms sold per property for the next 14 nights.
export const getOccupancy = async () =>
  delay({
    days: Array.from({ length: 14 }, (_, index) => nextDay(index)),
    rows: (await getPortfolioProperties())
      .filter((property) => property.rooms > 0)
      .map((property, row) => ({
        property,
        sold: Array.from({ length: 14 }, (_, index) => {
          if (index === 0) return property.occupied
          const wave = 0.18 * Math.sin((index + row) / 2.2)
          const newYear = index > 5 && index < 10 ? 0.14 : index > 9 ? -0.16 : 0
          const sold = Math.round(property.occupied + property.rooms * (wave + newYear))
          return Math.max(1, Math.min(property.rooms, sold))
        }),
      })),
  })

const dailyRevenue = [
  41, 43, 47, 58, 62, 55, 48, 46, 52, 57, 68, 71, 60, 54, 55, 59, 66, 74, 77, 69,
  63, 70, 82,
]

const channelRevenue: { channel: Channel; revenue: number }[] = [
  { channel: "direct", revenue: 8263700 },
  { channel: "whatsapp", revenue: 3305500 },
  { channel: "messenger", revenue: 1515000 },
  { channel: "instagram", revenue: 688600 },
]

export const getAnalytics = async () =>
  delay({
    properties: await getPortfolioProperties(),
    daily: dailyRevenue.map((value, index) => ({
      label: `${index + 1}`,
      revenue: value * 10000,
    })),
    channels: channelRevenue,
  })
