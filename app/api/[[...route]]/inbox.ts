import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { replySchema, conversationStateSchema } from "@/features/inbox/schema";
import {
  requireAuth,
  requireMember,
  type MemberVariables,
} from "@/lib/api/middleware";
import { created, fail, notFound, ok } from "@/lib/api/response";
import { updateConversation } from "@/lib/chat/conversation";
import { createMessage } from "@/lib/chat/message";
import { db } from "@/lib/db/db";
import { message } from "@/lib/db/schema";
import { decrypt } from "@/lib/encrypt";

export const inboxRoutes = new Hono<{ Variables: MemberVariables }>()
  .use(requireAuth, requireMember)
  .get("/waiting", async (c) => {
    const person = c.get("member");
    const rows = await db.query.conversation.findMany({
      where: {
        status: "waiting",
        propertyId: person.propertyId ?? undefined,
        property: { organizationId: person.organizationId },
      },
      with: {
        property: { columns: { id: true, name: true } },
        messages: { orderBy: { createdAt: "desc" }, limit: 100 },
      },
      orderBy: { lastMessageAt: "desc" },
    });
    return ok(c, rows);
  })
  .get("/:propertyId", async (c) => {
    const propertyId = c.req.param("propertyId");
    const person = c.get("member");
    if (person.propertyId && person.propertyId !== propertyId) {
      return notFound(c, "Property not found.");
    }
    const rows = await db.query.conversation.findMany({
      where: {
        propertyId,
        property: { organizationId: person.organizationId },
      },
      with: {
        property: { columns: { id: true, name: true } },
        messages: { orderBy: { createdAt: "desc" }, limit: 100 },
      },
      orderBy: { lastMessageAt: "desc" },
    });
    return ok(c, rows);
  })
  .post(
    "/conversation/:conversationId/message",
    zValidator("json", replySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const person = c.get("member");
      const found = await db.query.conversation.findFirst({
        where: {
          id: c.req.param("conversationId"),
          propertyId: person.propertyId ?? undefined,
          property: { organizationId: person.organizationId },
        },
        with: { integration: true },
      });
      if (!found) return notFound(c, "Conversation not found.");
      const { text } = c.req.valid("json");

      let externalMessageId: string | undefined;
      if (found.channel === "messenger") {
        if (!found.integration) {
          return fail(
            c,
            400,
            "not_connected",
            "The Facebook Page is no longer connected.",
          );
        }
        const res = await fetch(
          `https://graph.facebook.com/${process.env.GRAPH_VERSION}/${found.integration.externalAccountId}/messages`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${decrypt(found.integration.accessToken)}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              recipient: { id: found.externalContactId },
              messaging_type: "RESPONSE",
              message: { text },
            }),
          },
        );
        const data = await res.json();
        if (!res.ok) return fail(c, 400, "send_failed", data.error.message);
        externalMessageId = data.message_id;
      }

      const row = await createMessage(
        { type: "text", content: text, replyToId: null },
        found.id,
        found.propertyId,
        "staff",
      );
      if (externalMessageId) {
        await db
          .update(message)
          .set({ externalMessageId })
          .where(eq(message.id, row.id));
      }
      await updateConversation(found.id, found.propertyId, {
        status: "open",
        handledBy: "staff",
      });
      return created(c, row);
    },
  )
  .patch(
    "/conversation/:conversationId",
    zValidator("json", conversationStateSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const person = c.get("member");
      const found = await db.query.conversation.findFirst({
        where: {
          id: c.req.param("conversationId"),
          propertyId: person.propertyId ?? undefined,
          property: { organizationId: person.organizationId },
        },
      });
      if (!found) return notFound(c, "Conversation not found.");
      const row = await updateConversation(
        found.id,
        found.propertyId,
        c.req.valid("json"),
      );
      return ok(c, row, "Saved.");
    },
  );
