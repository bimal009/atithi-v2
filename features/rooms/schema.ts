import { z } from "zod"

export const roomStatuses = [
  "Available",
  "Reserved",
  "Occupied",
  "Out of order",
] as const

export const cleaningStatuses = ["Dirty", "Cleaning", "Clean", "Inspected"] as const

export const amenities = [
  "Lake view",
  "Private balcony",
  "Air conditioning",
  "Heater",
  "Free Wi-Fi",
  "Smart TV",
  "Tea and coffee",
  "Bathtub",
  "Mini fridge",
  "Safe",
  "Work desk",
  "Wheelchair access",
] as const

export const bedTypes = [
  "1 king bed",
  "1 queen bed",
  "2 single beds",
  "1 king, 2 single",
] as const

export const roomTypeFormSchema = z
  .object({
    name: z.string().min(2, "Enter a name"),
    code: z.string().min(2, "2 to 4 letters").max(4, "2 to 4 letters"),
    description: z.string().max(300, "Keep it under 300 characters"),
    bed: z.enum(bedTypes, "Choose a bed"),
    size: z.number("Enter the size").positive("Enter the size"),
    adults: z.number("Enter a number").int().min(1, "At least 1"),
    maxGuests: z.number("Enter a number").int().min(1, "At least 1"),
    rate: z.number("Enter a price").positive("Enter a price"),
    extraAdult: z.number("Enter a price").min(0),
    child: z.number("Enter a price").min(0),
    amenities: z.array(z.enum(amenities)),
  })
  .refine((values) => values.maxGuests >= values.adults, {
    path: ["maxGuests"],
    message: "Cannot be lower than adults",
  })

export type RoomTypeFormValues = z.infer<typeof roomTypeFormSchema>

export type RoomType = RoomTypeFormValues & {
  id: string
  image: string
  numbers: number[]
}

export const roomSchema = z.object({
  number: z.number(),
  floor: z.number(),
  roomTypeId: z.string(),
  status: z.enum(roomStatuses),
  cleaning: z.enum(cleaningStatuses),
  note: z.string().optional(),
  until: z.string().optional(),
})

export type Room = z.infer<typeof roomSchema>
export type RoomStatus = Room["status"]
