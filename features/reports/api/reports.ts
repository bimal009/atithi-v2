import { delay } from "@/lib/delay"

import type { MonthReport } from "../schema"

const months: MonthReport[] = [
  { label: "Jan", revenue: 31, occupancy: 42, rate: 7100 },
  { label: "Feb", revenue: 34, occupancy: 45, rate: 7200 },
  { label: "Mar", revenue: 48, occupancy: 58, rate: 7900 },
  { label: "Apr", revenue: 52, occupancy: 61, rate: 8100 },
  { label: "May", revenue: 41, occupancy: 51, rate: 7700 },
  { label: "Jun", revenue: 24, occupancy: 33, rate: 6900 },
  { label: "Jul", revenue: 19, occupancy: 27, rate: 6700 },
  { label: "Aug", revenue: 22, occupancy: 30, rate: 6800 },
  { label: "Sep", revenue: 38, occupancy: 49, rate: 7600 },
  { label: "Oct", revenue: 66, occupancy: 79, rate: 9400 },
  { label: "Nov", revenue: 58, occupancy: 72, rate: 8900 },
  { label: "Dec", revenue: 71, occupancy: 81, rate: 9240 },
]

export const getReports = () =>
  delay({
    months,
    leadTime: [
      { label: "Same day", value: 14, text: "14%" },
      { label: "1 to 7 days", value: 31, text: "31%" },
      { label: "8 to 30 days", value: 28, text: "28%" },
      { label: "31 to 90 days", value: 19, text: "19%" },
      { label: "Over 90 days", value: 8, text: "8%" },
    ],
    countries: [
      { country: "Nepal", nights: 812, average: "1.8 nights", share: "46%" },
      { country: "India", nights: 406, average: "2.4 nights", share: "23%" },
      { country: "United Kingdom", nights: 142, average: "3.1 nights", share: "8%" },
      { country: "France", nights: 106, average: "3.6 nights", share: "6%" },
      { country: "Others", nights: 300, average: "2.9 nights", share: "17%" },
    ],
  })
