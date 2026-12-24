import { z } from "zod";

import { ROOM_AMENITIES } from "@/lib/amenities";

export const amenities = Object.keys(ROOM_AMENITIES) as [
  keyof typeof ROOM_AMENITIES,
];

export const bedTypes = [
  "1 king bed",
  "1 queen bed",
  "2 single beds",
  "1 king, 2 single",
] as const;

export const bedTypeSchema = z.enum(bedTypes, "Choose a bed");
export type BedType = z.infer<typeof bedTypeSchema>;

export const roomTypeSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  name: z.string().min(2, "Enter a name"),
  code: z.string().min(2, "2 to 4 letters").max(4, "2 to 4 letters"),
  description: z.string().max(300, "Keep it under 300 characters").nullable(),
  coverFileId: z.string().nullish(),
  bed: bedTypeSchema,
  size: z.number("Enter the size").int().positive("Enter the size"),
  adults: z.number("Enter a number").int().min(1, "At least 1"),
  maxGuests: z.number("Enter a number").int().min(1, "At least 1"),
  rate: z.number("Enter a price").int().positive("Enter a price"),
  extraAdult: z.number("Enter a price").int().min(0),
  child: z.number("Enter a price").int().min(0),
  amenities: z.array(z.enum(amenities)),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RoomTypeRecord = z.infer<typeof roomTypeSchema>;

const guestsFit = {
  path: ["maxGuests"],
  message: "Cannot be lower than adults",
};

export const createRoomTypeSchema = roomTypeSchema
  .pick({
    name: true,
    code: true,
    description: true,
    bed: true,
    size: true,
    adults: true,
    maxGuests: true,
    rate: true,
    extraAdult: true,
    child: true,
    amenities: true,
  })
  .refine((values) => values.maxGuests >= values.adults, guestsFit);

export type CreateRoomType = z.infer<typeof createRoomTypeSchema>;

export const updateRoomTypeSchema = roomTypeSchema
  .pick({
    name: true,
    code: true,
    description: true,
    coverFileId: true,
    bed: true,
    size: true,
    adults: true,
    maxGuests: true,
    rate: true,
    extraAdult: true,
    child: true,
    amenities: true,
  })
  .partial()
  .refine(
    (values) =>
      values.maxGuests === undefined ||
      values.adults === undefined ||
      values.maxGuests >= values.adults,
    guestsFit,
  );

export type UpdateRoomType = z.infer<typeof updateRoomTypeSchema>;

export const roomTypeFormSchema = createRoomTypeSchema;
export type RoomTypeFormValues = CreateRoomType;

export type RoomType = RoomTypeFormValues & {
  id: string;
  image: string;
  numbers: number[];
};
