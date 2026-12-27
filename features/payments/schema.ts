import { z } from "zod"

import { paymentMethods, paymentSchema } from "@/features/reservations/schema"
import { PageQuerySchema } from "@/lib/types/schema/responses"

export const invoiceStatuses = ["Paid", "Partial", "Unpaid"] as const

export const paymentListSchema = PageQuerySchema.extend({
  q: z.string().trim().default(""),
  method: z.enum(["All", ...paymentMethods]).default("All"),
})

export const paymentFormSchema = paymentSchema.extend({
  reservationId: z.string().regex(/^HA-[0-9A-F]{8}$/, "Looks like HA-1A2B3C4D"),
})

export type PaymentFormValues = z.infer<typeof paymentFormSchema>
