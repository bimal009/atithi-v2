import { z } from "zod";

const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a time like 14:00");

export const generalSchema = z.object({
  name: z.string().min(2, "Enter the property name"),
  phone: z.string().min(8, "Enter a phone number"),
  email: z.email("Enter a valid email"),
  address: z.string().min(5, "Enter the address"),
  invoiceDates: z.enum(["AD and BS together", "AD only", "BS only"]),
  checkIn: time,
  checkOut: time,
  prefix: z.string().min(1, "Enter a prefix").max(4, "4 letters at most"),
});

export const cancellationRules = {
  Flexible: "Free until 48 hours before check-in, then the first night is charged.",
  Moderate: "Free until 7 days before check-in, then half the stay is charged.",
  Strict: "Free until 30 days before check-in, then the full stay is charged.",
} as const

export const policiesSchema = z.object({
  cancellation: z.enum(["Flexible", "Moderate", "Strict"]),
  noShow: z.enum(["First night", "Full stay"]),
  takeDeposit: z.boolean(),
  deposit: z.number("Enter a number").min(0).max(100, "100% at most"),
  releaseAfter: z.number("Enter a number").min(1, "At least 1 hour"),
  houseRules: z.string().max(500),
});

export const taxesSchema = z.object({
  serviceCharge: z.number("Enter a number").min(0).max(100),
  vat: z.number("Enter a number").min(0).max(100),
  display: z.enum(["With tax on the website", "Before tax on the website"]),
  vatNumber: z.string().regex(/^([\d ]{9,11})?$/, "Nine digits"),
});

export const alertChannels = ["inApp", "email", "whatsapp"] as const;

export const notificationsSchema = z.object({
  alerts: z.array(
    z.object({
      name: z.string(),
      inApp: z.boolean(),
      email: z.boolean(),
      whatsapp: z.boolean(),
    }),
  ),
  quietTime: z.boolean(),
});

export const securitySchema = z.object({
  twoStep: z.boolean(),
  logoutAfter: z.enum(["15 minutes", "30 minutes", "1 hour"]),
  hotelNetworkOnly: z.boolean(),
  pinForRefunds: z.boolean(),
  pinForDiscounts: z.boolean(),
  pinForExport: z.boolean(),
  hideIdPhotos: z.boolean(),
  hidePhones: z.boolean(),
});

export const settingsSchema = z.object({
  general: generalSchema,
  policies: policiesSchema,
  taxes: taxesSchema,
  notifications: notificationsSchema,
  security: securitySchema,
});

export const updateSettingsSchema = settingsSchema.partial();

export const staySchema = generalSchema.pick({
  invoiceDates: true,
  checkIn: true,
  checkOut: true,
  prefix: true,
});

export type GeneralValues = z.infer<typeof generalSchema>;
export type PoliciesValues = z.infer<typeof policiesSchema>;
export type TaxesValues = z.infer<typeof taxesSchema>;
export type NotificationsValues = z.infer<typeof notificationsSchema>;
export type SecurityValues = z.infer<typeof securitySchema>;
export type StayValues = z.infer<typeof staySchema>;
export type Settings = z.infer<typeof settingsSchema>;
