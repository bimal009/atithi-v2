import { delay } from "@/lib/delay"

import type { AssistantValues } from "../schema"

let assistant: AssistantValues = {
  name: "Himalayan Retreat assistant",
  language: "Nepali",
  handOverTo: "Front desk",
  answerQuestions: true,
  checkRooms: true,
  holdRooms: true,
  confirmBookings: false,
  offerDiscounts: false,
  websiteChat: true,
  instructions: "",
}

export const getAssistant = () => delay(assistant)

export function saveAssistant(values: AssistantValues) {
  assistant = values
  return delay(assistant)
}

// Sample replies until the assistant is connected to a model.
export function getChatReply(text: string) {
  const question = text.toLowerCase()
  if (/price|cost|rate|kati/.test(question))
    return delay("A Standard Garden room is NPR 6,400 a night before tax. Which dates do you have in mind?")
  if (/room|available|kotha/.test(question))
    return delay("Yes, we have rooms free. How many people, and from which date?")
  if (/check.?in|check.?out|time/.test(question))
    return delay("Check-in starts at 14:00 and check-out is by 12:00.")
  return delay("I am not sure about that. I will ask the front desk and they will reply soon.")
}
