import { tool, type ToolRuntime } from "langchain";
import { z } from "zod";

import { todayDate } from "@/lib/format";
import { getRoomTypes, roomTypeFiltersSchema } from "../actions/roomTypes";

export const contextSchema = z.object({
  propertyId: z.string(),
});

export const getRoomTypesTool = tool(
  async (filters, config: ToolRuntime) => {
    const { propertyId } = contextSchema.parse(config.context);
    const { checkIn, checkOut } = filters;
    if (checkIn && checkOut && (checkIn < todayDate() || checkOut <= checkIn)) {
      return "Those dates cannot be booked: check-in cannot be in the past, and check-out must be after it. Ask the guest for the dates again.";
    }
    return getRoomTypes(propertyId, filters);
  },
  {
    name: "get_room_types",
    description:
      "List the property's room types. Set every filter to null to list all. Only set filters the guest mentioned. basePrice is the price per night, not the final price. With both checkIn and checkOut, freeRooms is how many rooms of each type are free for those nights; without them, availability is unknown.",
    schema: roomTypeFiltersSchema,
  },
);
