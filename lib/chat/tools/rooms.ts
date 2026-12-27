import { tool, type ToolRuntime } from "langchain";
import { z } from "zod";

import { todayDate } from "@/lib/format";
import { checkAvailability } from "../actions/availability";
import { getQuote } from "../actions/quote";
import { getRoomTypes, roomTypeFiltersSchema } from "../actions/roomTypes";

export const contextSchema = z.object({
  propertyId: z.string(),
});

export const getRoomTypesTool = tool(
  async (filters, config: ToolRuntime) => {
    const { propertyId } = contextSchema.parse(config.context);
    return getRoomTypes(propertyId, filters);
  },
  {
    name: "get_room_types",
    description:
      "List the property's room types. Set every filter to null to list all. Only set filters the guest mentioned. basePrice is the price per night, not the final price. This does not show availability.",
    schema: roomTypeFiltersSchema,
  },
);

export const checkAvailabilityTool = tool(
  async ({ checkIn, checkOut, roomTypeId, ...filters }, config: ToolRuntime) => {
    const { propertyId } = contextSchema.parse(config.context);
    if (checkIn < todayDate() || checkOut <= checkIn) {
      return "Those dates cannot be booked: check-in cannot be in the past, and check-out must be after it. Ask the guest for the dates again.";
    }
    return checkAvailability(
      propertyId,
      checkIn,
      checkOut,
      filters,
      roomTypeId ?? undefined,
    );
  },
  {
    name: "check_availability",
    description:
      "List the free rooms for the stay dates. Only set filters the guest mentioned. An empty result means no matching room is free.",
    schema: roomTypeFiltersSchema.extend({
      checkIn: z.iso.date().describe("Arrival date as yyyy-MM-dd"),
      checkOut: z.iso.date().describe("Leaving date as yyyy-MM-dd"),
      roomTypeId: z
        .string()
        .nullable()
        .describe("Room type ID copied from get_room_types, or null for all"),
    }),
  },
);

export const getQuoteTool = tool(
  async (
    { checkIn, checkOut, roomTypeId, ratePlanId, adults, children },
    config: ToolRuntime,
  ) => {
    const { propertyId } = contextSchema.parse(config.context);
    return getQuote(
      propertyId,
      checkIn,
      checkOut,
      roomTypeId,
      ratePlanId,
      adults,
      children,
    );
  },
  {
    name: "get_quote",
    description:
      "Get the exact total price of a stay, including service charge and VAT. It does not check availability or book anything.",
    schema: z.object({
      checkIn: z.iso.date().describe("Arrival date as yyyy-MM-dd"),
      checkOut: z.iso.date().describe("Leaving date as yyyy-MM-dd"),
      roomTypeId: z.string().describe("Room type ID copied from get_room_types"),
      ratePlanId: z
        .string()
        .nullable()
        .describe("Rate plan ID copied from get_room_types, or null for none"),
      adults: z.int().min(1),
      children: z.int().min(0),
    }),
  },
);
