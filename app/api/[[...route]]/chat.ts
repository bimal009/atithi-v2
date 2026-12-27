import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { sendChatSchema } from "@/features/message/schema";
import {
  MemberVariables,
  requireAuth,
  requireMember,
} from "@/lib/api/middleware";
import { created, notFound, paginated } from "@/lib/api/response";
import { chat } from "@/lib/chat/chat";
import { db } from "@/lib/db/db";
import { message as messageTable } from "@/lib/db/schema";
import { PageQuerySchema } from "@/lib/types/schema/responses";

export const chatRoutes = new Hono<{
  Variables: MemberVariables;
}>()
  .use(requireAuth, requireMember)
  .get(
    "/:conversationId",
    zValidator("query", PageQuerySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const { page, limit } = c.req.valid("query");
      const person = c.get("member");
      const found = await db.query.conversation.findFirst({
        where: {
          id: c.req.param("conversationId"),
          property:
            person.role === "Owner"
              ? { organizationId: person.organizationId }
              : {
                  organizationId: person.organizationId,
                  members: { memberId: person.id },
                },
        },
      });
      if (!found) {
        return notFound(c, "Conversation not found.");
      }
      const rows = await db.query.message.findMany({
        where: { conversationId: found.id },
        orderBy: { createdAt: "desc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const total = await db.$count(
        messageTable,
        eq(messageTable.conversationId, found.id),
      );
      return paginated(c, rows, { page, limit }, total);
    },
  )
  .post(
    "/",
    zValidator("json", sendChatSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const person = c.get("member");
      const { conversationId, message, role, replyToId, type } =
        c.req.valid("json");
      const found = await db.query.conversation.findFirst({
        where: {
          id: conversationId,
          property:
            person.role === "Owner"
              ? { organizationId: person.organizationId }
              : {
                  organizationId: person.organizationId,
                  members: { memberId: person.id },
                },
        },
        with: { property: { with: { assistant: true } } },
      });
      if (!found) {
        return notFound(c, "Conversation not found.");
      }
      if (!found.property.assistant) {
        return notFound(c, "Assistant not found.");
      }
      const newMessage = await chat(
        found,
        found.property,
        found.property.assistant,
        {
          type: type ?? "text",
          content: message,
          replyToId: replyToId ?? null,
        },
        role,
      );
      return created(c, newMessage);
    },
  );
