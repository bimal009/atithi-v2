import { z } from "zod";

import { PageQuerySchema } from "@/lib/types/schema/responses";

export const knowledgeSchema = z.object({
  id: z.uuid(),
  propertyId: z.string(),
  title: z.string().trim().min(3, "Enter a title").max(120, "120 characters at most"),
  content: z
    .string()
    .trim()
    .min(10, "Write at least a sentence")
    .max(20_000, "20,000 characters at most"),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const knowledgeFormSchema = knowledgeSchema.pick({ title: true, content: true });
export type KnowledgeFormValues = z.infer<typeof knowledgeFormSchema>;

export const knowledgeListSchema = PageQuerySchema.extend({ q: z.string().trim().default("") });
