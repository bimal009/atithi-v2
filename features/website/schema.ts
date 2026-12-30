import { z } from "zod";

const color = z.string().regex(/^#[0-9a-f]{6}$/i, "Pick a colour");

export const siteColorsSchema = z.object({
  primary: color,
  secondary: color,
  background: color,
  text: color,
});

export type SiteColors = z.infer<typeof siteColorsSchema>;

// The app's own theme from globals.css, as hex for the colour pickers.
export const defaultSiteColors: SiteColors = {
  primary: "#ca3500",
  secondary: "#f1f4f6",
  background: "#ffffff",
  text: "#192029",
};

export const MAX_GALLERY_SECTIONS = 8;
// For each section.
export const MAX_GALLERY_IMAGES = 12;

export const websiteFormSchema = z.object({
  colors: siteColorsSchema,
  menu: z.object({
    items: z
      .array(z.object({ label: z.string().min(1, "Enter a label") }))
      .max(6),
    button: z.string().min(1, "Enter the button text").max(20, "Keep it short"),
  }),
  hero: z.object({
    heading: z
      .string()
      .min(3, "Write a heading")
      .max(60, "Keep it under 60 characters"),
    text: z.string().max(200, "Keep it under 200 characters"),
    imageId: z.string().nullable(),
  }),
  about: z.object({
    visible: z.boolean(),
    heading: z.string().min(1, "Write a heading"),
    subheading: z.string().max(60, "Keep it under 60 characters"),
    text: z.string().max(400, "Keep it under 400 characters"),
    imageId: z.string().nullable(),
    years: z.number().int().min(1, "At least 1").nullable(),
    highlights: z
      .array(
        z.object({
          title: z.string().min(1, "Enter a title").max(40, "Keep it short"),
          text: z.string().max(120, "Keep it under 120 characters"),
        }),
      )
      .max(2),
  }),
  rooms: z.object({
    visible: z.boolean(),
    heading: z.string().min(1, "Write a heading"),
    text: z.string().max(160, "Keep it under 160 characters"),
    showPrice: z.boolean(),
  }),
  amenities: z.object({
    visible: z.boolean(),
    heading: z.string().min(1, "Write a heading").max(50, "Keep it under 50 characters"),
  }),
  venues: z.object({
    visible: z.boolean(),
    heading: z.string().min(1, "Write a heading").max(50, "Keep it under 50 characters"),
  }),
  info: z.object({
    visible: z.boolean(),
    heading: z.string().min(1, "Write a heading").max(50, "Keep it under 50 characters"),
    items: z
      .array(
        z.object({
          title: z.string().min(1, "Enter a title").max(60, "Keep it under 60 characters"),
          text: z.string().min(1, "Write the answer").max(300, "Keep it under 300 characters"),
        }),
      )
      .max(6),
  }),
  gallery: z.object({
    visible: z.boolean(),
    heading: z.string().min(1, "Write a heading"),
    sections: z
      .array(
        z.object({
          name: z.string().trim().min(1, "Name this section").max(30, "Keep it short"),
          imageIds: z.array(z.string()).max(MAX_GALLERY_IMAGES),
        }),
      )
      .max(MAX_GALLERY_SECTIONS),
  }),
  reviews: z.object({
    visible: z.boolean(),
    heading: z.string().min(1, "Write a heading"),
    items: z
      .array(
        z.object({
          quote: z
            .string()
            .min(1, "Enter what they said")
            .max(160, "Keep it under 160 characters"),
          name: z.string().min(1, "Enter a name"),
          from: z.string().max(40, "Keep it short"),
        }),
      )
      .max(6),
  }),
  brand: z.object({
    logoId: z.string().nullable(),
    show: z.enum(["name", "logo", "both"]),
  }),
  // An empty field uses the property's own detail.
  contact: z.object({
    phone: z.string().trim().regex(/^(\+?[0-9 -]{7,20})?$/, "Enter a number like 9812345678"),
    whatsapp: z.string().trim().regex(/^(\+?[0-9 -]{7,20})?$/, "Enter a number like 9812345678"),
    email: z.union([z.literal(""), z.email("Enter a valid email")]),
    address: z.string().trim().max(120, "Keep it under 120 characters"),
    map: z
      .string()
      .trim()
      .max(120, "Keep it under 120 characters")
      .refine((value) => !value.includes("://"), "Enter coordinates or a place name, not a link"),
  }),
  social: z.object({
    facebook: z.string().trim().max(200, "Keep it under 200 characters").regex(/^(https?:\/\/\S+)?$/, "Paste the full link, starting with https://"),
    instagram: z.string().trim().max(200, "Keep it under 200 characters").regex(/^(https?:\/\/\S+)?$/, "Paste the full link, starting with https://"),
    tiktok: z.string().trim().max(200, "Keep it under 200 characters").regex(/^(https?:\/\/\S+)?$/, "Paste the full link, starting with https://"),
  }),
  closing: z.object({
    visible: z.boolean(),
    heading: z
      .string()
      .min(1, "Write a heading")
      .max(30, "Keep it under 30 characters"),
    text: z.string().max(120, "Keep it under 120 characters"),
  }),
});

export type WebsiteFormValues = z.infer<typeof websiteFormSchema>;

export const websiteContentSchema = websiteFormSchema.extend({
  propertyId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type WebsiteContentRecord = z.infer<typeof websiteContentSchema>;

// What a site says until the first save, written from the property's details.
export function defaultWebsiteContent(property: {
  name: string;
  description: string | null;
  province: string;
}): WebsiteFormValues {
  const about = property.description ?? "";
  return {
    colors: defaultSiteColors,
    menu: {
      items: [{ label: "Rooms" }, { label: "Contact" }],
      button: "Book now",
    },
    hero: {
      heading: property.name.slice(0, 60),
      text: about.slice(0, 200),
      imageId: null,
    },
    about: {
      visible: true,
      heading: "A comfortable stay",
      subheading: `in the heart of ${property.province}`.slice(0, 60),
      text: about.slice(0, 400),
      years: null,
      highlights: [],
      imageId: null,
    },
    rooms: { visible: true, heading: "Our rooms", text: "", showPrice: true },
    amenities: { visible: true, heading: "Everything you need for your stay" },
    venues: { visible: true, heading: "Celebrations and gatherings" },
    info: { visible: true, heading: "Good to know", items: [] },
    gallery: { visible: true, heading: "Gallery", sections: [] },
    reviews: { visible: true, heading: "What guests say", items: [] },
    brand: { logoId: null, show: "both" },
    contact: { phone: "", whatsapp: "", email: "", address: "", map: "" },
    social: { facebook: "", instagram: "", tiktok: "" },
    closing: { visible: true, heading: "Book your stay", text: "" },
  };
}

export const templateIds = ["haven"] as const;

export type WebsiteTemplate = {
  id: (typeof templateIds)[number];
  name: string;
  description: string;
};

export const bookingEngineSchema = z.object({
  arrivalTime: z.boolean(),
  idNumber: z.boolean(),
  prices: z.enum(["Total with tax", "Before tax"]),
  secondCurrency: z.enum(["None", "USD, for guidance", "INR, for guidance"]),
  discount: z
    .number("Enter a number")
    .min(0)
    .max(50, "50% is the most you can give"),
});

export type BookingEngineValues = z.infer<typeof bookingEngineSchema>;

export const seoSchema = z.object({
  title: z
    .string()
    .min(10, "Write at least 10 characters")
    .max(60, "Google cuts titles after 60 characters"),
  description: z
    .string()
    .min(30, "Write at least 30 characters")
    .max(155, "Google cuts this after 155 characters"),
  indexed: z.boolean(),
  hotelData: z.boolean(),
});

export type SeoValues = z.infer<typeof seoSchema>;

export const domainSchema = z.object({
  domain: z
    .string()
    .regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/, "Enter a domain like yourhotel.com"),
});

export type DomainValues = z.infer<typeof domainSchema>;

export const websiteSchema = z.object({
  template: z.enum(templateIds),
  content: websiteFormSchema,
  bookingEngine: bookingEngineSchema,
  seo: seoSchema,
});

export const updateWebsiteSchema = websiteSchema.partial().extend({
  publish: z.boolean().optional(),
  // Empty removes the domain.
  customDomain: z
    .string()
    .trim()
    .toLowerCase()
    .transform((value) => value.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, ""))
    .pipe(z.union([z.literal(""), z.string().regex(/^([a-z0-9-]+\.)+[a-z]{2,}$/, "Enter a domain like yourhotel.com")]))
    .optional(),
});

export type UpdateWebsite = z.infer<typeof updateWebsiteSchema>;
