import { z } from "zod"

export const priorities = ["Normal", "High", "Urgent"] as const

export const issueFormSchema = z.object({
  title: z.string().min(3, "Say what is wrong"),
  place: z.string().min(2, "Enter a room or place"),
  priority: z.enum(priorities),
  description: z.string().max(500),
})

export type IssueFormValues = z.infer<typeof issueFormSchema>

export type Issue = IssueFormValues & {
  id: string
  reported: string
  reportedBy: string
  status: "Open" | "In progress" | "Resolved"
  assignee: string | null
}
