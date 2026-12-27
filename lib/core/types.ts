import z from "zod";

export const CHAT_TYPE = z.enum([
  "lead",
  "customer",
  "important",
  "general",
  "spam",
]);

export const CHAT_TYPE_SCORE: Record<ChatType, number> = {
  important: 100,
  customer: 80,
  lead: 60,
  general: 40,
  spam: 20,
};
export type ChatType = z.infer<typeof CHAT_TYPE>;

export const CHAT_INTENT = z.enum([
  "check_availability",
  "check_price",
  "book_room",
  "view_booking",
  "cancel_booking",
  "venue_booking",
  "hotel_info",
  "room_info",
  "talk_to_human",
  "greeting",
  "unclear",
  "unknown",
]);

export type ChatIntent = z.infer<typeof CHAT_INTENT>;

export const intentResultSchema = z.object({
  intent: CHAT_INTENT,
  type: CHAT_TYPE,
  clarification: z
    .string()
    .nullable()
    .describe(
      "Only when intent is unclear: one short question in the guest's language and script. Otherwise null.",
    ),
});

export type IntentResult = z.infer<typeof intentResultSchema>;
export const INTEGRATION_PROVIDER = z.enum([
  "whatsapp",
  "messenger",
  "instagram",
  "gmail",
]);
export type IntegrationProvider = z.infer<typeof INTEGRATION_PROVIDER>;

export const INTEGRATION_STATUS = z.enum([
  "active",
  "expired",
  "revoked",
  "error",
]);
export type IntegrationStatus = z.infer<typeof INTEGRATION_STATUS>;

export const CONVERSATION_CHANNEL = z.enum([
  "website",
  "whatsapp",
  "messenger",
  "instagram",
  "gmail",
]);
export type ConversationChannel = z.infer<typeof CONVERSATION_CHANNEL>;

export const HANDLED_BY = z.enum(["bot", "staff"]);
export type HandledBy = z.infer<typeof HANDLED_BY>;

export const MESSAGE_ROLE = z.enum(["guest", "bot", "staff"]);
export type MessageRole = z.infer<typeof MESSAGE_ROLE>;

export const MESSAGE_TYPE = z.enum([
  "text",
  "image",
  "voice",
  "video",
  "file",
  "link",
]);
export type MessageType = z.infer<typeof MESSAGE_TYPE>;

export const MESSAGE_STATUS = z.enum([
  "pending",
  "processing",
  "processed",
  "completed",
  "failed",
]);
export type MessageStatus = z.infer<typeof MESSAGE_STATUS>;

export const CONVERSATION_STATUS = z.enum(["waiting", "open", "closed"]);
export type ConversationStatus = z.infer<typeof CONVERSATION_STATUS>;

export const TEMPLATE_CATEGORY = z.enum(["utility", "marketing"]);
export type TemplateCategory = z.infer<typeof TEMPLATE_CATEGORY>;

// WhatsApp's own review of a template.
export const TEMPLATE_STATUS = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
  "PAUSED",
  "DISABLED",
]);
export type TemplateStatus = z.infer<typeof TEMPLATE_STATUS>;
