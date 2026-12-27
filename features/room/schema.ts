import { z } from "zod";

export const roomStatuses = [
  "Available",
  "Reserved",
  "Occupied",
  "Out of order",
] as const;

export const roomStatusSchema = z.enum(roomStatuses);
export type RoomStatus = z.infer<typeof roomStatusSchema>;

export const cleaningStatuses = [
  "Dirty",
  "Cleaning",
  "Clean",
  "Inspected",
] as const;
export const cleaningStatusSchema = z.enum(cleaningStatuses);
export type CleaningStatus = z.infer<typeof cleaningStatusSchema>;

export const roomSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  roomTypeId: z.string(),
  number: z
    .number("Enter the room number")
    .int()
    .positive("Enter the room number"),
  floorId: z.string().min(1, "Choose a floor"),
  status: roomStatusSchema,
  cleaningStatus: cleaningStatusSchema,
  note: z.string().max(300, "Keep it under 300 characters").nullable(),
  // The day a closed room should be usable again, as yyyy-MM-dd.
  closedUntil: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RoomRecord = z.infer<typeof roomSchema>;

export const createRoomSchema = roomSchema.pick({
  roomTypeId: true,
  number: true,
  floorId: true,
  status: true,
  cleaningStatus: true,
  note: true,
});

export type CreateRoom = z.infer<typeof createRoomSchema>;

export const updateRoomSchema = roomSchema
  .pick({
    roomTypeId: true,
    number: true,
    floorId: true,
    status: true,
    cleaningStatus: true,
    note: true,
    closedUntil: true,
  })
  .partial();

export type UpdateRoom = z.infer<typeof updateRoomSchema>;

export type SampleRoom = {
  number: number;
  floor: number;
  roomTypeId: string;
  status: RoomStatus;
  cleaningStatus: CleaningStatus;
  note?: string;
  closedUntil?: string;
};
