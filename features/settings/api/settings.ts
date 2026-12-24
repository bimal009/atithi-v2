import { delay } from "@/lib/delay"

import type { Settings } from "../schema"

const alert = (name: string, inApp: boolean, email: boolean, whatsapp: boolean) => ({
  name,
  inApp,
  email,
  whatsapp,
})

let settings: Settings = {
  general: {
    name: "Himalayan Retreat",
    phone: "+977 61-465820",
    email: "stay@himalayanretreat.com.np",
    address: "Lakeside Marg, Pokhara-6, Kaski, Gandaki Province",
    invoiceDates: "AD and BS together",
    checkIn: "14:00",
    checkOut: "11:00",
    prefix: "HA",
  },
  policies: {
    cancellation: "Flexible",
    noShow: "First night",
    takeDeposit: true,
    deposit: 30,
    releaseAfter: 4,
    houseRules:
      "Quiet hours from 22:00 to 6:00. Smoking is allowed in the garden only.\nPhoto ID is required at check-in. Foreign guests need a passport.",
  },
  taxes: {
    serviceCharge: 10,
    vat: 13,
    display: "With tax on the website",
    vatNumber: "609 482 175",
  },
  notifications: {
    alerts: [
      alert("New reservation", true, true, true),
      alert("Cancellation or change", true, true, false),
      alert("Guest waiting over 30 minutes", true, false, true),
      alert("Payment received", true, false, false),
      alert("Room out of order", true, false, false),
      alert("Daily summary at 08:00", false, true, false),
    ],
    quietTime: true,
  },
  security: {
    twoStep: true,
    logoutAfter: "15 minutes",
    hotelNetworkOnly: false,
    pinForRefunds: true,
    pinForDiscounts: true,
    pinForExport: true,
    hideIdPhotos: true,
    hidePhones: true,
  },
}

export const getSettings = () => delay(settings)

export function saveSettings(values: Partial<Settings>) {
  settings = { ...settings, ...values }
  return delay(settings)
}
