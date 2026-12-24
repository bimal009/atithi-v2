import { z } from "zod";

export const organizationSizes = ["Just one", "2 to 5", "6 or more"] as const;
export const organizationSizeSchema = z.enum(organizationSizes);
export type OrganizationSize = z.infer<typeof organizationSizeSchema>;

export const organizationSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  name: z.string().min(2, "Enter the registered name"),
  pan: z.string().regex(/^\d{9}$/, "Enter 9 digits, as on your registration"),
  phone: z.string().regex(/^\d{10}$/, "Enter 10 digits"),
  email: z.email("Enter a valid email"),
  size: organizationSizeSchema,
  address: z.string().min(5, "Enter the address").nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Organization = z.infer<typeof organizationSchema>;

export const createOrganizationSchema = organizationSchema.pick({
  name: true,
  pan: true,
  phone: true,
  email: true,
  size: true,
});

export type CreateOrganization = z.infer<typeof createOrganizationSchema>;

export const updateOrganizationSchema = organizationSchema
  .pick({
    name: true,
    pan: true,
    phone: true,
    email: true,
    size: true,
    address: true,
  })
  .partial();

export type UpdateOrganization = z.infer<typeof updateOrganizationSchema>;
