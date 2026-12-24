import { z } from "zod"

export const paymentMethods = ["Cash", "eSewa", "Khalti", "Fonepay", "Card"] as const
export const paymentStatuses = ["Paid", "Queued", "Refunded", "Failed"] as const
export const invoiceStatuses = ["Paid", "Partial", "Unpaid", "Overdue", "Refunded"] as const

export const paymentSchema = z.object({
  id: z.string(),
  guest: z.string(),
  reservationId: z.string(),
  method: z.enum(paymentMethods),
  receivedAt: z.string(),
  amount: z.number(),
  status: z.enum(paymentStatuses),
})

export type Payment = z.infer<typeof paymentSchema>

export const paymentFormSchema = z.object({
  guest: z.string().min(2, "Enter the guest name"),
  reservationId: z.string().regex(/^HA-\d{5}$/, "Looks like HA-24817"),
  method: z.enum(paymentMethods),
  amount: z.number("Enter an amount").positive("Enter an amount"),
})

export type PaymentFormValues = z.infer<typeof paymentFormSchema>

export const invoiceSchema = z.object({
  id: z.string(),
  billedTo: z.string(),
  address: z.string(),
  reservationId: z.string(),
  roomType: z.string(),
  nights: z.number(),
  rate: z.number(),
  issuedOn: z.iso.date(),
  paid: z.number(),
  status: z.enum(invoiceStatuses),
})

export type Invoice = z.infer<typeof invoiceSchema>
