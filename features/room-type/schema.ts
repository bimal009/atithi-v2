import { z } from "zod";

import { ROOM_AMENITIES } from "@/lib/amenities";
import { MAX_ROOM_IMAGES } from "@/lib/constants";

export const amenities = Object.keys(ROOM_AMENITIES) as [
  keyof typeof ROOM_AMENITIES,
];

export const bedTypes = [
  "1 single bed",
  "2 single beds",
  "3 single beds",
  "4 single beds",
  "1 double bed",
  "2 double beds",
  "1 queen bed",
  "2 queen beds",
  "1 king bed",
  "2 king beds",
  "1 double, 1 single",
  "1 queen, 1 single",
  "1 king, 1 single",
  "1 king, 2 single",
  "1 bunk bed",
  "2 bunk beds",
  "Dormitory bunk",
  "1 sofa bed",
  "1 king, 1 sofa bed",
  "Floor mattresses",
] as const;

export const bedTypeSchema = z.enum(bedTypes, "Choose a bed");
export type BedType = z.infer<typeof bedTypeSchema>;

export const roomTypeSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  name: z.string().min(2, "Enter a name"),
  code: z.string().min(2, "2 to 4 letters").max(4, "2 to 4 letters"),
  description: z.string().max(300, "Keep it under 300 characters").nullable(),
  // File ids in display order, the first one is the cover.
  imageIds: z.array(z.string()).max(MAX_ROOM_IMAGES),
  bed: bedTypeSchema,
  size: z.number("Enter the size").int().positive("Enter the size"),
  adults: z.number("Enter a number").int().min(1, "At least 1"),
  maxGuests: z.number("Enter a number").int().min(1, "At least 1"),
  maxChildren: z.number("Enter a number").int().min(0),
  rate: z.number("Enter a price").int().positive("Enter a price"),
  extraAdult: z.number("Enter a price").int().min(0),
  child: z.number("Enter a price").int().min(0),
  amenities: z.array(z.enum(amenities)),
  // Plans this room is sold on. A price replaces the plan's extra and discount.
  ratePlans: z.array(
    z.object({
      ratePlanId: z.string(),
      price: z.number().int().positive("Enter a price above 0").nullable(),
    }),
  ),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RoomTypeRecord = z.infer<typeof roomTypeSchema>;

const guestsFit = {
  path: ["maxGuests"],
  message: "Cannot be lower than adults",
  // Runs even while other fields are still empty.
  when: () => true,
};

const childrenFit = {
  path: ["maxChildren"],
  message: "Must be fewer than maximum guests",
  when: () => true,
};

export const createRoomTypeSchema = roomTypeSchema
  .pick({
    name: true,
    code: true,
    description: true,
    imageIds: true,
    bed: true,
    size: true,
    adults: true,
    maxGuests: true,
    maxChildren: true,
    rate: true,
    extraAdult: true,
    child: true,
    amenities: true,
    ratePlans: true,
  })
  .refine((values) => values.maxGuests >= values.adults, guestsFit)
  .refine((values) => values.maxChildren < values.maxGuests, childrenFit);

export type CreateRoomType = z.infer<typeof createRoomTypeSchema>;

export const updateRoomTypeSchema = roomTypeSchema
  .pick({
    name: true,
    code: true,
    description: true,
    imageIds: true,
    bed: true,
    size: true,
    adults: true,
    maxGuests: true,
    maxChildren: true,
    rate: true,
    extraAdult: true,
    child: true,
    amenities: true,
    ratePlans: true,
  })
  .partial()
  .refine(
    (values) =>
      values.maxGuests === undefined ||
      values.adults === undefined ||
      values.maxGuests >= values.adults,
    guestsFit,
  )
  .refine(
    (values) =>
      values.maxGuests === undefined ||
      values.maxChildren === undefined ||
      values.maxChildren < values.maxGuests,
    childrenFit,
  );

export type UpdateRoomType = z.infer<typeof updateRoomTypeSchema>;

export const roomTypeFormSchema = createRoomTypeSchema;
export type RoomTypeFormValues = CreateRoomType;

// Shape used by the screens that still run on sample data.
export type SampleRoomType = Omit<
  RoomTypeFormValues,
  "imageIds" | "maxChildren" | "ratePlans"
> & {
  id: string;
  image: string;
  numbers: number[];
};
