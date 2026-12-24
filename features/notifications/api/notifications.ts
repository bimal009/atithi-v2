import { delay } from "@/lib/delay"

import type { Notification } from "../schema"

const base = "/properties/himalayan-retreat"

let notifications: Notification[] = [
  {
    id: "n2",
    kind: "booking",
    title: "New reservation",
    description: "Nisha Shrestha, Deluxe Lake View, 23 to 25 Dec.",
    time: "38 min ago",
    href: `${base}/reservations/HA-24829`,
    unread: true,
  },
  {
    id: "n3",
    kind: "message",
    title: "Kabita Rai asked about 24 Dec",
    description: "Standard Garden, 2 adults. Waiting 41 minutes.",
    time: "41 min ago",
    href: `${base}/inbox?chat=kabita-rai`,
    unread: true,
  },
  {
    id: "n4",
    kind: "payment",
    title: "Payment recorded",
    description: "Prakash Adhikari paid NPR 24,611 by eSewa.",
    time: "2 h ago",
    href: `${base}/payments`,
    unread: false,
  },
  {
    id: "n5",
    kind: "maintenance",
    title: "Room 307 out of order",
    description: "Geyser fault reported by Laxmi Pariyar.",
    time: "3 h ago",
    href: `${base}/maintenance`,
    unread: false,
  },
]

export const getNotifications = () => delay(notifications)

export function markAllRead() {
  notifications = notifications.map((item) => ({ ...item, unread: false }))
  return delay(notifications)
}
