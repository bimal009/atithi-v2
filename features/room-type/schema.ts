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
  bed: bedTypeSchema,
  sizeSqM: z.number("Enter the size").int().positive("Enter the size"),
  adults: z.number("Enter a number").int().min(1, "At least 1"),
  maxGuests: z.number("Enter a number").int().min(1, "At least 1"),
  maxChildren: z.number("Enter a number").int().min(0),
  basePrice: z.number("Enter a price").int().positive("Enter a price"),
  extraAdultPrice: z.number("Enter a price").int().min(0),
  childPrice: z.number("Enter a price").int().min(0),
  amenities: z.array(z.enum(amenities)),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RoomTypeRecord = z.infer<typeof roomTypeSchema>;

export const roomTypeImageSchema = z.object({
  roomTypeId: z.string(),
  fileId: z.string(),
  position: z.number().int().min(0),
});
export type RoomTypeImageRecord = z.infer<typeof roomTypeImageSchema>;

export const roomTypePriceSchema = z.object({
  roomTypeId: z.string(),
  date: z.iso.date(),
  price: z.number().int().positive(),
});
export type RoomTypePriceRecord = z.infer<typeof roomTypePriceSchema>;

export const ratePlanRoomTypeSchema = z.object({
  ratePlanId: z.string(),
  roomTypeId: z.string(),
  extraPerNight: z.number().int().min(0, "Enter 0 or more").nullable(),
});
export type RatePlanRoomTypeRecord = z.infer<typeof ratePlanRoomTypeSchema>;

export const roomTypeRatePlanSchema = ratePlanRoomTypeSchema.pick({
  ratePlanId: true,
  extraPerNight: true,
});
export type RoomTypeRatePlan = z.infer<typeof roomTypeRatePlanSchema>;

const guestsFit = {
  path: ["maxGuests"],
  message: "Cannot be lower than adults",
  when: () => true,
};

const childrenFit = {
  path: ["maxChildren"],
  message: "Must be fewer than maximum guests",
  when: () => true,
};

const roomTypeWriteSchema = roomTypeSchema.pick({
  name: true,
  code: true,
  description: true,
  bed: true,
  sizeSqM: true,
  adults: true,
  maxGuests: true,
  maxChildren: true,
  basePrice: true,
  extraAdultPrice: true,
  childPrice: true,
  amenities: true,
});

export const createRoomTypeSchema = roomTypeWriteSchema
  .extend({
    imageIds: z.array(z.string()).max(MAX_ROOM_IMAGES),
    ratePlans: z.array(roomTypeRatePlanSchema),
  })
  .refine((values) => values.maxGuests >= values.adults, guestsFit)
  .refine((values) => values.maxChildren < values.maxGuests, childrenFit);

export type CreateRoomType = z.infer<typeof createRoomTypeSchema>;

export const updateRoomTypeSchema = roomTypeWriteSchema
  .extend({
    imageIds: z.array(z.string()).max(MAX_ROOM_IMAGES),
    ratePlans: z.array(roomTypeRatePlanSchema),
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

export type SampleRoomType = Omit<
  RoomTypeFormValues,
  "imageIds" | "maxChildren" | "ratePlans"
> & {
  id: string;
  image: string;
  numbers: number[];
};
