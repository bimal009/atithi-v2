import { z } from "zod";

export const assistantLanguages = ["Nepali", "English", "Hindi"] as const;
export const assistantLanguageSchema = z.enum(assistantLanguages, "Choose a language");
export type AssistantLanguage = z.infer<typeof assistantLanguageSchema>;

export const chatSenders = ["guest", "assistant"] as const;
export const chatSenderSchema = z.enum(chatSenders);
export type ChatSender = z.infer<typeof chatSenderSchema>;

export const welcomeMessage = "Namaste! Ask me about rooms, prices or how to reach us.";

export const MAX_INSTRUCTION_WORDS = 150;
export const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

export const assistantSchema = z.object({
  propertyId: z.string(),
  name: z.string().min(2, "Enter a name"),
  language: assistantLanguageSchema,
  // Empty until someone is chosen.
  handOverMemberId: z.string().nullable(),
  answerQuestions: z.boolean(),
  checkRooms: z.boolean(),
  holdRooms: z.boolean(),
  confirmBookings: z.boolean(),
  offerDiscounts: z.boolean(),
  websiteChat: z.boolean(),
  instructions: z
    .string()
    .trim()
    .max(1000, "1000 characters at most")
    .refine((text) => countWords(text) <= MAX_INSTRUCTION_WORDS, `${MAX_INSTRUCTION_WORDS} words at most`),
  updatedAt: z.date(),
});

export type AssistantRecord = z.infer<typeof assistantSchema>;

export const createAssistantSchema = assistantSchema.pick({
  name: true,
  language: true,
  handOverMemberId: true,
  answerQuestions: true,
  checkRooms: true,
  holdRooms: true,
  confirmBookings: true,
  offerDiscounts: true,
  websiteChat: true,
  instructions: true,
});

export type CreateAssistant = z.infer<typeof createAssistantSchema>;

export const updateAssistantSchema = createAssistantSchema.partial();
export type UpdateAssistant = z.infer<typeof updateAssistantSchema>;

// Shown until the property saves its own settings.
export const defaultAssistant = (propertyName: string): CreateAssistant => ({
  name: `${propertyName} assistant`,
  language: "Nepali",
  handOverMemberId: null,
  answerQuestions: true,
  checkRooms: true,
  holdRooms: false,
  confirmBookings: false,
  offerDiscounts: false,
  websiteChat: false,
  instructions: "",
});

export const chatMessageSchema = z.object({
  id: z.string(),
  chatId: z.string(),
  from: chatSenderSchema,
  text: z.string().trim().min(1, "Type a message").max(500),
  createdAt: z.date(),
});

export type ChatMessageRecord = z.infer<typeof chatMessageSchema>;

export const createChatMessageSchema = chatMessageSchema.pick({ text: true });
export type CreateChatMessage = z.infer<typeof createChatMessageSchema>;

export type ChatMessage = Pick<ChatMessageRecord, "id" | "from" | "text">;
