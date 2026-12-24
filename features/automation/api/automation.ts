import { delay } from "@/lib/delay"

import type { AssistantValues, Automation, AutomationFormValues } from "../schema"

const automations: Automation[] = [
  { id: "booking-confirmation", name: "Booking confirmation", trigger: "A reservation is confirmed", waitHours: 0, sendBy: "WhatsApp", fallback: "Send by email", message: "Namaste {guest_name}, your {room_type} is confirmed from {check_in} to {check_out}.", createTask: false, runs: 184, result: "98% delivered", status: "Active" },
  { id: "arrival-details", name: "Arrival details", trigger: "1 day before check-in", waitHours: 0, sendBy: "WhatsApp", fallback: "Send by email", message: "Namaste {guest_name}, we are ready for you tomorrow. Check-in starts at 14:00. Map: {map_link}", createTask: false, runs: 131, result: "96% delivered", status: "Active" },
  { id: "unpaid-deposit", name: "Unpaid deposit follow-up", trigger: "A booking is pending", waitHours: 2, sendBy: "WhatsApp", fallback: "Send by email", message: "Namaste {guest_name}, your room is held until 20:00. Reply here to arrange the {deposit} deposit.", createTask: true, runs: 23, result: "57% paid", status: "Active" },
  { id: "review-request", name: "Review request", trigger: "1 day after check-out", waitHours: 0, sendBy: "WhatsApp", fallback: "Send by email", message: "Thank you for staying with us, {guest_name}. A short review helps us a lot: {review_link}", createTask: false, runs: 97, result: "34 reviews", status: "Active" },
  { id: "birthday-greeting", name: "Birthday greeting", trigger: "On the guest birthday", waitHours: 0, sendBy: "Email", fallback: "Do nothing", message: "Happy birthday {guest_name}, from everyone at {property}.", createTask: false, runs: 8, result: "100% delivered", status: "Paused" },
]

let assistant: AssistantValues = {
  name: "Himalayan Retreat assistant",
  languages: "Nepali and English",
  handOverTo: "Front desk",
  answerQuestions: true,
  checkRooms: true,
  holdRooms: true,
  confirmBookings: false,
  offerDiscounts: false,
}

export const getAutomations = () => delay(automations.map((item) => ({ ...item })))

export function getAutomation(automationId: string) {
  const automation = automations.find((item) => item.id === automationId)
  if (!automation) return delay(null)
  return delay({
    ...automation,
    daily: [4, 5, 3, 6, 7, 6, 4, 4, 5, 6, 8, 9, 7, 5, 5, 6, 6, 7, 8, 6, 4, 5, 5].map(
      (messages, index) => ({ label: `${index + 1}`, messages })
    ),
    recent: [
      { guest: "Rohan Mehta", reservationId: "HA-24831", sent: "23 Dec, 10:00", by: "WhatsApp", result: "Delivered" as const },
      { guest: "Mina Pun", reservationId: "HA-24827", sent: "23 Dec, 10:00", by: "WhatsApp", result: "Delivered" as const },
      { guest: "Emma Lindqvist", reservationId: "HA-24824", sent: "22 Dec, 10:00", by: "Email", result: "Delivered" as const },
      { guest: "Nisha Shrestha", reservationId: "HA-24829", sent: "22 Dec, 10:00", by: "WhatsApp", result: "Failed" as const },
    ],
  })
}

export function saveAutomation(automationId: string, values: AutomationFormValues) {
  const automation = automations.find((item) => item.id === automationId)!
  return delay({ ...Object.assign(automation, values) })
}

export function setAutomationStatus(automationId: string, status: Automation["status"]) {
  const automation = automations.find((item) => item.id === automationId)!
  automation.status = status
  return delay({ ...automation })
}

export const getAssistant = () => delay(assistant)

export function saveAssistant(values: AssistantValues) {
  assistant = values
  return delay(assistant)
}
