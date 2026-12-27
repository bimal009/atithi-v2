import { differenceInCalendarDays, eachDayOfInterval, format, getDay, parseISO, subDays } from "date-fns"

import { SERVICE_CHARGE_RATE, VAT_RATE } from "@/lib/constants"

// The booking form shows these numbers and the API saves them, so both use this file.

type Plan = {
  extraPerNight: number
  discountPercent: number
  taxIncluded: boolean
  minNights: number
  maxNights: number | null
  minAdvanceDays: number | null
  maxAdvanceDays: number | null
  validFrom: string | null
  validTo: string | null
  weekdays: number[] | null
}

// The check-out day is not a night.
export function stayNights(checkIn: string, checkOut: string) {
  if (!(checkOut > checkIn)) return []
  return eachDayOfInterval({ start: parseISO(checkIn), end: subDays(parseISO(checkOut), 1) }).map(
    (day) => format(day, "yyyy-MM-dd")
  )
}

export function nightlyPrices({
  checkIn,
  checkOut,
  basePrice,
  datePrices,
  plan,
  fixedPrice,
}: {
  checkIn: string
  checkOut: string
  basePrice: number
  datePrices: { date: string; price: number }[]
  plan?: Plan
  // The rate plan's own price for this room type.
  fixedPrice?: number | null
}) {
  return stayNights(checkIn, checkOut).map((date) => {
    const base = datePrices.find((item) => item.date === date)?.price ?? basePrice
    if (!plan) return { date, price: base }
    const planPrice = Math.round(((base + plan.extraPerNight) * (100 - plan.discountPercent)) / 100)
    return { date, price: fixedPrice ?? planPrice }
  })
}

export function stayTotals(nights: { price: number }[], taxIncluded: boolean) {
  const rooms = nights.reduce((sum, night) => sum + night.price, 0)
  const serviceCharge = taxIncluded ? 0 : Math.round(rooms * SERVICE_CHARGE_RATE)
  const vat = taxIncluded ? 0 : Math.round((rooms + serviceCharge) * VAT_RATE)
  return { rooms, serviceCharge, vat, total: rooms + serviceCharge + vat }
}

// Why a rate plan cannot be used for this stay, or null when it can.
export function planProblem(plan: Plan, checkIn: string, checkOut: string, today: string) {
  const nights = stayNights(checkIn, checkOut)
  const daysAhead = differenceInCalendarDays(parseISO(checkIn), parseISO(today))

  if (nights.length < plan.minNights) return `Needs at least ${plan.minNights} nights`
  if (plan.maxNights !== null && nights.length > plan.maxNights) return `At most ${plan.maxNights} nights`
  if (plan.minAdvanceDays !== null && daysAhead < plan.minAdvanceDays) {
    return `Book ${plan.minAdvanceDays} days ahead`
  }
  if (plan.maxAdvanceDays !== null && daysAhead > plan.maxAdvanceDays) {
    return `Opens ${plan.maxAdvanceDays} days before arrival`
  }
  if (nights.some((date) => (plan.validFrom && date < plan.validFrom) || (plan.validTo && date > plan.validTo))) {
    return "Not on sale for these dates"
  }
  if (plan.weekdays?.length && nights.some((date) => !plan.weekdays!.includes(getDay(parseISO(date))))) {
    return "Not sold on some of these days"
  }
  return null
}
