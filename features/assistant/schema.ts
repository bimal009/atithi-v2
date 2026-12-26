import { z } from "zod";

export const assistantLanguages = ["Nepali", "English", "Hindi"] as const;
export const assistantLanguageSchema = z.enum(
  assistantLanguages,
  "Choose a language",
);
export type AssistantLanguage = z.infer<typeof assistantLanguageSchema>;

export const welcomeMessage =
  "Namaste! Ask me about rooms, prices or how to reach us.";

export const MAX_INSTRUCTION_WORDS = 150;
export const countWords = (text: string) =>
  text.split(/\s+/).filter(Boolean).length;

export const assistantSchema = z.object({
  propertyId: z.string(),
  name: z.string().min(2, "Enter a name"),
  language: assistantLanguageSchema,
  handOverMemberId: z.string().nullable(),
  enabled: z.boolean(),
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
    .refine(
      (text) => countWords(text) <= MAX_INSTRUCTION_WORDS,
      `${MAX_INSTRUCTION_WORDS} words at most`,
    ),
  updatedAt: z.date(),
});

export type AssistantRecord = z.infer<typeof assistantSchema>;

export const createAssistantSchema = assistantSchema.pick({
  name: true,
  language: true,
  handOverMemberId: true,
  enabled: true,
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

export const defaultAssistant = (propertyName: string): CreateAssistant => ({
  name: `${propertyName} assistant`,
  language: "Nepali",
  handOverMemberId: null,
  enabled: true,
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
  from: z.enum(["guest", "assistant"]),
  text: z.string().trim().min(1, "Type a message").max(500),
});

export const createChatMessageSchema = chatMessageSchema.pick({ text: true });
export type CreateChatMessage = z.infer<typeof createChatMessageSchema>;

export type ChatMessage = z.infer<typeof chatMessageSchema>;
