import { z } from "zod";

export const propertyTypes = [
  "Hotel",
  "Resort",
  "Guest house",
  "Boutique hotel",
  "Homestay",
  "Lodge",
  "Villa",
  "Apartment",
] as const;

export const propertyTypeSchema = z.enum(propertyTypes, "Choose a type");
export type PropertyType = z.infer<typeof propertyTypeSchema>;

export const provinces = [
  "Koshi",
  "Madhesh",
  "Bagmati",
  "Gandaki",
  "Lumbini",
  "Karnali",
  "Sudurpashchim",
] as const;

export const provinceSchema = z.enum(provinces, "Choose a province");
export type Province = z.infer<typeof provinceSchema>;

export const propertyStatuses = ["Live", "Setup"] as const;
export const propertyStatusSchema = z.enum(propertyStatuses);
export type PropertyStatus = z.infer<typeof propertyStatusSchema>;

export const propertySchema = z.object({
  id: z.string(),
  organizationId: z.string(),
  name: z.string().min(2, "Enter the property name"),
  type: propertyTypeSchema,
  description: z.string().max(300, "Keep it under 300 characters").nullable(),
  coverFileId: z.string().nullish(),
  address: z.string().min(3, "Enter the street and ward"),
  province: provinceSchema,
  phone: z.string().regex(/^[\d-]{8,12}$/, "Enter a valid phone number"),
  email: z.email("Enter a valid email"),
  status: propertyStatusSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type PropertyRecord = z.infer<typeof propertySchema>;

export const createPropertySchema = propertySchema.pick({
  name: true,
  type: true,
  description: true,
  coverFileId: true,
  address: true,
  province: true,
  phone: true,
  email: true,
});

export type CreateProperty = z.infer<typeof createPropertySchema>;

export const updatePropertySchema = propertySchema
  .pick({
    name: true,
    type: true,
    description: true,
    coverFileId: true,
    address: true,
    province: true,
    phone: true,
    email: true,
    status: true,
  })
  .partial();

export type UpdateProperty = z.infer<typeof updatePropertySchema>;

export const propertyFormSchema = createPropertySchema;
export type PropertyFormValues = CreateProperty;

export const propertyListingSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: propertyTypeSchema,
  status: propertyStatusSchema,
  address: z.string(),
  province: provinceSchema,
  phone: z.string(),
  email: z.string(),
  description: z.string(),
  coverFileId: z.string().nullable(),
  image: z.string(),
  rooms: z.number(),
  occupied: z.number(),
  arrivals: z.number(),
  departures: z.number(),
  averageRate: z.number(),
  revenue: z.number(),
  manager: z.string().nullable(),
});

export type Property = z.infer<typeof propertyListingSchema>;
