import { EmptyFilter } from "drizzle-orm/relations";
import z from "zod";

import { amenities, bedTypes } from "@/features/room-type/schema";
import { db } from "@/lib/db/db";
import { todayDate } from "@/lib/format";

export const roomTypeFiltersSchema = z.object({
  adults: z
    .int()
    .min(1)
    .nullable()
    .describe("Number of adults, or null if the guest did not say"),
  children: z
    .int()
    .min(0)
    .nullable()
    .describe("Number of children, or null if the guest did not say"),
  minSize: z
    .int()
    .positive()
    .nullable()
    .describe("Minimum room size in square metres, or null"),
  maxSize: z
    .int()
    .positive()
    .nullable()
    .describe("Maximum room size in square metres, or null"),
  minPrice: z
    .int()
    .min(0)
    .nullable()
    .describe(
      "Minimum base price per night. Approximate, ignores date pricing. Null if unused",
    ),
  maxPrice: z
    .int()
    .min(0)
    .nullable()
    .describe(
      "Maximum base price per night. Approximate, ignores date pricing. Null if unused",
    ),
  bed: z
    .array(z.enum(bedTypes))
    .nullable()
    .describe("Preferred bed types, or null"),
  amenities: z
    .array(z.enum(amenities))
    .nullable()
    .describe("Amenities the room must have, all of them, or null"),
});

export type RoomTypeFilters = z.infer<typeof roomTypeFiltersSchema>;

export const getRoomTypes = async (
  propertyId: string,
  filters: Partial<RoomTypeFilters> = {},
) => {
  const children = filters.children ?? 0;
  const guests = (filters.adults ?? 0) + children;
  const bed = filters.bed;
  const wanted = filters.amenities;
  const assistant = await db.query.assistant.findFirst({
    where: {
      propertyId,
    },
  });

  return db.query.roomType.findMany({
    where: {
      propertyId,
      maxGuests: guests ? { gte: guests } : EmptyFilter,
      maxChildren: children ? { gte: children } : EmptyFilter,
      sizeSqM: {
        gte: filters.minSize ?? EmptyFilter,
        lte: filters.maxSize ?? EmptyFilter,
      },
      basePrice: {
        gte: filters.minPrice ?? EmptyFilter,
        lte: filters.maxPrice ?? EmptyFilter,
      },
      bed: bed?.length ? { in: bed } : EmptyFilter,
      amenities: wanted?.length ? { arrayContains: wanted } : EmptyFilter,
    },
    columns: { propertyId: false, createdAt: false, updatedAt: false },
    orderBy: { basePrice: "asc" },
    with: {
      ratePlans: {
        where: {
          ratePlan: {
            OR: [
              { validTo: { isNull: true } },
              { validTo: { gte: todayDate() } },
            ],
          },
        },
        columns: {},
        with: {
          ratePlan: {
            columns: {
              name: true,
              description: true,
              mealPlan: true,
              weekdays: true,
              validFrom: true,
              validTo: true,
              discountPercent: assistant?.offerDiscounts === true,
            },
          },
        },
      },
    },
  });
};

export const getRoomTypeById = async (id: string) => {
  return db.query.roomType.findFirst({
    where: {
      id,
    },
  });
};
