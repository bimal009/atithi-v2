import { EmptyFilter } from "drizzle-orm/relations";

import { activeStatuses } from "@/features/reservations/schema";
import { db } from "@/lib/db/db";
import { RoomTypeFilters } from "./roomTypes";

export const checkAvailability = async (
  propertyId: string,
  checkIn: string,
  checkOut: string,
  filters: Partial<RoomTypeFilters> = {},
  roomTypeId?: string,
) => {
  const children = filters.children ?? 0;
  const guests = (filters.adults ?? 0) + children;
  const { bed, amenities } = filters;

  return db.query.room.findMany({
    where: {
      propertyId,
      roomTypeId: roomTypeId ?? EmptyFilter,
      status: { ne: "Out of order" },
      NOT: {
        reservations: {
          status: { in: activeStatuses },
          checkIn: { lt: checkOut },
          checkOut: { gt: checkIn },
          OR: [
            { status: { ne: "Pending" } },
            { holdExpiresAt: { isNull: true } },
            { holdExpiresAt: { gt: new Date() } },
          ],
        },
      },
      roomType: {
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
        amenities: amenities?.length
          ? { arrayContains: amenities }
          : EmptyFilter,
      },
    },
    columns: { propertyId: false, createdAt: false, updatedAt: false },
    with: {
      roomType: {
        columns: { propertyId: false, createdAt: false, updatedAt: false },
      },
    },
  });
};
