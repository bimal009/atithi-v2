import { z } from "zod"

export const siteThemes = ["forest", "lake", "brick", "slate"] as const
export const siteSections = ["menu", "hero", "rooms", "about", "footer"] as const
export type SiteSection = (typeof siteSections)[number]

export const websiteFormSchema = z.object({
  theme: z.enum(siteThemes),
  menu: z.object({
    items: z.array(z.object({ label: z.string().min(1, "Enter a label") })).max(6),
    button: z.string().min(1, "Enter the button text").max(20, "Keep it short"),
  }),
  hero: z.object({
    heading: z.string().min(3, "Write a heading").max(60, "Keep it under 60 characters"),
    text: z.string().max(200, "Keep it under 200 characters"),
  }),
  rooms: z.object({
    visible: z.boolean(),
    heading: z.string().min(1, "Write a heading"),
    showPrice: z.boolean(),
  }),
  about: z.object({
    visible: z.boolean(),
    heading: z.string().min(1, "Write a heading"),
    text: z.string().max(400, "Keep it under 400 characters"),
  }),
})

export type WebsiteFormValues = z.infer<typeof websiteFormSchema>

export const templateIds = ["haven", "courtyard", "riverbank", "lodge"] as const

export type WebsiteTemplate = {
  id: (typeof templateIds)[number]
  name: string
  description: string
}

export const bookingEngineSchema = z.object({
  arrivalTime: z.boolean(),
  idNumber: z.boolean(),
  prices: z.enum(["Total with tax", "Before tax"]),
  secondCurrency: z.enum(["None", "USD, for guidance", "INR, for guidance"]),
  discount: z.number("Enter a number").min(0).max(50, "50% is the most you can give"),
})

export type BookingEngineValues = z.infer<typeof bookingEngineSchema>

export const seoSchema = z.object({
  title: z.string().min(10, "Write at least 10 characters").max(60, "Google cuts titles after 60 characters"),
  description: z.string().min(30, "Write at least 30 characters").max(155, "Google cuts this after 155 characters"),
  indexed: z.boolean(),
  hotelData: z.boolean(),
})

export type SeoValues = z.infer<typeof seoSchema>

export const domainSchema = z.object({
  domain: z.string().regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/, "Enter a domain like yourhotel.com"),
})

export type DomainValues = z.infer<typeof domainSchema>

export const websiteSchema = z.object({
  template: z.enum(templateIds),
  content: websiteFormSchema,
  bookingEngine: bookingEngineSchema,
  seo: seoSchema,
})

export const updateWebsiteSchema = websiteSchema.partial().extend({
  publish: z.boolean().optional(),
})

export type UpdateWebsite = z.infer<typeof updateWebsiteSchema>
