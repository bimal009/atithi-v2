import { z } from "zod"

import { PageQuerySchema } from "@/lib/types/schema/responses"

export const priorities = ["Normal", "High", "Urgent"] as const
export const issueStatuses = ["Open", "In progress", "Resolved"] as const

export const issueSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  title: z.string().min(3, "Say what is wrong"),
  place: z.string().min(2, "Enter a room or place"),
  priority: z.enum(priorities),
  description: z.string().max(500),
  assignee: z.string().trim().max(60),
  status: z.enum(issueStatuses),
  reportedBy: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const issueFormSchema = issueSchema.pick({
  title: true,
  place: true,
  priority: true,
  description: true,
  assignee: true,
})

export const updateIssueSchema = issueSchema.pick({ status: true, assignee: true }).partial()

export const issueListSchema = PageQuerySchema.extend({
  q: z.string().trim().default(""),
  tab: z.enum(["open", "resolved"]).default("open"),
})

export type IssueFormValues = z.infer<typeof issueFormSchema>
export type UpdateIssue = z.infer<typeof updateIssueSchema>
