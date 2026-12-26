import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { sendChatSchema } from "@/features/message/schema";
import {
  MemberVariables,
  requireAuth,
  requireMember,
} from "@/lib/api/middleware";
import { chat } from "@/lib/chat/chat";
import { db } from "@/lib/db/db";

export const chatRoutes = new Hono<{
  Variables: MemberVariables;
}>()
  .use(requireAuth, requireMember)
  .get("/", async (c) => {
    const messages = await db.query.message.findMany({
      where: { conversationId: c.req.param("conversationId") },
    });
    return c.json(messages);
  })
  .post(
    "/",
    zValidator("json", sendChatSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const propertyId = c.get("member").propertyId;
      const { conversationId, message, role, replyToId, type } =
        c.req.valid("json");
      const newMessage = await chat(
        conversationId,
        propertyId ?? "",
        message,
        role,
        replyToId ?? undefined,
        type,
      );
      return c.json(newMessage);
    },
  );
