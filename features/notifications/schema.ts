import { z } from "zod";

import { PageQuerySchema } from "@/lib/types/schema/responses";

export const notificationKinds = [
  "booking",
  "payment",
  "venue",
  "maintenance",
  "message",
] as const;

export const notificationListSchema = PageQuerySchema.extend({
  tab: z.enum(["all", "unread"]).default("all"),
});
