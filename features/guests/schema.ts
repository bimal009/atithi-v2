import { z } from "zod"

export const guestSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  country: z.string(),
  group: z.enum(["VIP", "Returning", "New"]),
  stays: z.number(),
  nights: z.number(),
  spent: z.number(),
  lastStay: z.iso.date(),
})

export type Guest = z.infer<typeof guestSchema>

export const guestFormSchema = z.object({
  name: z.string().min(2, "Enter the guest name"),
  phone: z.string().regex(/^\+?[\d\s-]{10,20}$/, "Enter a full mobile number"),
  country: z.string().min(2, "Enter where they are from"),
})

export type GuestFormValues = z.infer<typeof guestFormSchema>

export const noteFormSchema = z.object({
  text: z.string().min(1, "Write a note first").max(300),
})

export type GuestNote = { id: number; author: string; date: string; text: string }
