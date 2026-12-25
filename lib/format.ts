import { differenceInCalendarDays, format, parseISO } from "date-fns"

export const formatNumber = (value: number) =>
  Math.round(value).toLocaleString("en-IN")

export const formatNpr = (value: number) => `NPR ${formatNumber(value)}`

// Hotels run on Nepal time, and the server does not.
export const todayDate = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date())

export const formatDate = (date: string, pattern = "d MMM") =>
  format(parseISO(date), pattern)

export const countNights = (checkIn: string, checkOut: string) =>
  differenceInCalendarDays(parseISO(checkOut), parseISO(checkIn))

export const plural = (count: number, word: string) =>
  `${formatNumber(count)} ${word}${count === 1 ? "" : "s"}`
