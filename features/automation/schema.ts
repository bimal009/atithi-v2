import { z } from "zod"

export const triggers = [
  "A reservation is confirmed",
  "A booking is pending",
  "1 day before check-in",
  "1 day after check-out",
  "On the guest birthday",
] as const
export const sendMethods = ["WhatsApp", "Email"] as const
export const fallbacks = ["Send by email", "Do nothing"] as const

export const automationFormSchema = z.object({
  name: z.string().min(3, "Enter a name"),
  trigger: z.enum(triggers),
  waitHours: z.number("Enter a number").int().min(0, "0 or more").max(720, "30 days at most"),
  sendBy: z.enum(sendMethods),
  fallback: z.enum(fallbacks),
  message: z.string().min(10, "Write at least a sentence").max(500),
  createTask: z.boolean(),
})

export type AutomationFormValues = z.infer<typeof automationFormSchema>

export type Automation = AutomationFormValues & {
  id: string
  runs: number
  result: string
  status: "Active" | "Paused" | "Draft"
}
