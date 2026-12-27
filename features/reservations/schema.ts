import { z } from "zod";

import { CHANNELS, type Channel } from "@/lib/constants";

export const reservationStatuses = [
  "Pending",
  "Confirmed",
  "Checked in",
  "Checked out",
  "Cancelled",
] as const;

export const reservationSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  guest: z.string(),
  phone: z.string(),
  country: z.string(),
  adults: z.number(),
  children: z.number(),
  roomType: z.string(),
  room: z.number().nullable(),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  channel: z.enum(Object.keys(CHANNELS) as [Channel, ...Channel[]]),
  status: z.enum(reservationStatuses),
  total: z.number(),
  paidAmount: z.number(),
});

export type SampleReservation = z.infer<typeof reservationSchema>;
export type ReservationStatus = SampleReservation["status"];

export const activeStatuses: ReservationStatus[] = [
  "Pending",
  "Confirmed",
  "Checked in",
];

export const nationalities = [
  "Nepali",
  "Indian",
  "British",
  "French",
  "Other",
] as const;
export const bookingSources = [
  "Phone",
  "Walk-in",
  "WhatsApp",
  "Messenger",
  "Instagram",
] as const;
export const paymentMethods = [
  "Cash",
  "eSewa",
  "Khalti",
  "Fonepay",
  "Card",
] as const;

export const SOURCE_CHANNEL: Record<(typeof bookingSources)[number], Channel> =
  {
    Phone: "direct",
    "Walk-in": "direct",
    WhatsApp: "whatsapp",
    Messenger: "messenger",
    Instagram: "instagram",
  };

export const NO_PLAN = "room-only";

export const reservationFormSchema = z
  .object({
    checkIn: z.iso.date("Choose a date"),
    checkOut: z.iso.date("Choose a date"),
    adults: z.number("Enter a number").int().min(1, "At least 1 adult"),
    children: z.number("Enter a number").int().min(0),
    roomTypeId: z.string().min(1, "Choose a room"),
    ratePlanId: z.string(),
    guest: z.string().min(2, "Enter the guest name"),
    phone: z
      .string()
      .regex(
        /^\+?[\d\s-]{10,20}$/,
        "Enter a full mobile number with the country code",
      ),
    email: z.union([z.literal(""), z.email("Enter a valid email")]),
    nationality: z.enum(nationalities),
    note: z.string().max(300, "Keep it under 300 characters"),
    source: z.enum(bookingSources),
  })
  .refine((values) => values.checkOut > values.checkIn, {
    path: ["checkOut"],
    message: "Check-out must be after check-in",
  });

export type ReservationFormValues = z.infer<typeof reservationFormSchema>;

export const statusChangeSchema = z.object({
  status: z.enum(reservationStatuses),
});

export const paymentSchema = z.object({
  amount: z
    .number("Enter an amount")
    .int("Whole rupees only")
    .positive("Enter an amount"),
  method: z.enum(paymentMethods),
});

export type PaymentValues = z.infer<typeof paymentSchema>;

// Here, not in search-params, because the API reads them too and nuqs only runs in the browser.
export const reservationTabs = [
  "All",
  "Arriving today",
  "In house",
  "Pending",
  "Cancelled",
] as const;
