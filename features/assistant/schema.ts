import { z } from "zod"

export const assistantLanguages = ["Nepali", "English", "Hindi"] as const
export const handOverOptions = ["Front desk", "Sarita Poudel"] as const
export const chatSenders = ["guest", "assistant"] as const

export const welcomeMessage = "Namaste! Ask me about rooms, prices or how to reach us."

export const assistantSchema = z.object({
  name: z.string().min(2, "Enter a name"),
  language: z.enum(assistantLanguages),
  handOverTo: z.enum(handOverOptions),
  answerQuestions: z.boolean(),
  checkRooms: z.boolean(),
  holdRooms: z.boolean(),
  confirmBookings: z.boolean(),
  offerDiscounts: z.boolean(),
  websiteChat: z.boolean(),
  // Added after the system instructions. Guests never see it.
  instructions: z.string().trim().max(1000, "1000 characters at most"),
})

export type AssistantValues = z.infer<typeof assistantSchema>

export const chatMessageSchema = z.object({
  text: z.string().trim().min(1, "Type a message").max(500),
})

export type ChatMessageValues = z.infer<typeof chatMessageSchema>

export type ChatMessage = { id: string; from: (typeof chatSenders)[number]; text: string }
