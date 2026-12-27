import { tool, type ToolRuntime } from "langchain";
import { z } from "zod";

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
      "List the property's room types. Set every filter to null to list all. Only set filters the guest mentioned. basePrice is the price per night, not the final price. Does not check availability.",
    schema: roomTypeFiltersSchema,
  },
);
