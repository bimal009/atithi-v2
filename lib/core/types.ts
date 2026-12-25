import z from "zod";

export const CHAT_TYPE = z.enum([
  "lead",
  "customer",
  "important",
  "general",
  "spam",
]);

export type ChatType = z.infer<typeof CHAT_TYPE>;


export const CHAT_INTENT = z.enum([
  "check_availability",
  "check_price",
  "book_room",
  "view_booking",
  "cancel_booking",
  "venue_booking",
  "hotel_info",
  "talk_to_human",
  "greeting",
  "unknown",
]);

export type ChatIntent = z.infer<typeof CHAT_INTENT>;

export const resultSchema = z.object({
  intent: CHAT_INTENT,
  type: CHAT_TYPE,
});
