import { z } from "zod";

export const floorSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  name: z.string().min(1, "Enter a name").max(40, "Keep it under 40 characters"),
  level: z.number("Enter the level").int().min(-5).max(100),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type FloorRecord = z.infer<typeof floorSchema>;

export const createFloorSchema = floorSchema.pick({ name: true, level: true });
export type CreateFloor = z.infer<typeof createFloorSchema>;

export const updateFloorSchema = createFloorSchema.partial();
export type UpdateFloor = z.infer<typeof updateFloorSchema>;
