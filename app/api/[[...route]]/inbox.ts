import { zValidator } from "@hono/zod-validator";
import { and, eq, isNull } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

import {
  replySchema,
  conversationStateSchema,
  newConversationSchema,
} from "@/features/inbox/schema";
import {
  requireAuth,
  requireMember,
  requireMemberProperty,
  requireProperty,
  type MemberPropertyVariables,
} from "@/lib/api/middleware";
import { created, fail, notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import {
  createConversation,
  updateConversation,
} from "@/lib/chat/actions/conversation";
import { createMessage } from "@/lib/chat/actions/message";
import { db } from "@/lib/db/db";
import { message, notification } from "@/lib/db/schema";
import { CONVERSATION_STATUS } from "@/lib/core/types";
import { decrypt } from "@/lib/encrypt";

type Where = NonNullable<
  NonNullable<Parameters<typeof db.query.conversation.findMany>[0]>["where"]
>;

export const inboxRoutes = new Hono<{ Variables: MemberPropertyVariables }>()
  .use(requireAuth, requireMember)
  .get(
    "/waiting",
    zValidator(
      "query",
      PageQuerySchema.extend({
        property: z.string().default("All"),
        order: z.enum(["newest", "oldest"]).default("newest"),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    async (c) => {
      const { page, limit, property: name, order } = c.req.valid("query");
      const person = c.get("member");
      const where: Where = {
        status: "waiting",
        property:
          person.role === "Owner"
            ? { organizationId: person.organizationId }
            : {
                organizationId: person.organizationId,
                members: { memberId: person.id },
              },
      };
      const all = await db.query.conversation.findMany({
        where,
        columns: { id: true },
        with: { property: { columns: { name: true } } },
        orderBy: {
          lastMessageAt: order === "oldest" ? "asc" : "desc",
          id: "asc",
        },
      });
      const matches = all.filter(
        (item) => name === "All" || item.property.name === name,
      );
      const ids = matches
        .slice((page - 1) * limit, page * limit)
        .map((item) => item.id);
      const rows = await db.query.conversation.findMany({
        where: { AND: [where, { id: { in: ids } }] },
        with: {
          property: { columns: { id: true, name: true } },
          messages: { orderBy: { createdAt: "desc" }, limit: 1 },
        },
        orderBy: {
          lastMessageAt: order === "oldest" ? "asc" : "desc",
          id: "asc",
        },
      });
      const names = [...new Set(all.map((item) => item.property.name))];
      const stats = names.map((key) => ({
        key,
        value: all.filter((item) => item.property.name === key).length,
      }));
      return paginated(c, rows, { page, limit }, matches.length, stats);
    },
  )
  .get(
    "/:propertyId",
    zValidator(
      "query",
      PageQuerySchema.extend({
        q: z.string().trim().default(""),
        status: CONVERSATION_STATUS.optional(),
      }),
      (result) => {
        if (!result.success) throw result.error;
      },
    ),
    requireProperty,
    requireMemberProperty,
    async (c) => {
      const { page, limit, q, status } = c.req.valid("query");
      const propertyId = c.get("property").id;
      const search: Where = { propertyId };
      if (q)
        search.OR = [
          { contactName: { ilike: `%${q}%` } },
          { externalContactId: { ilike: `%${q}%` } },
        ];
      const where: Where = status ? { AND: [search, { status }] } : search;
      const rows = await db.query.conversation.findMany({
        where,
        with: {
          property: { columns: { id: true, name: true } },
          messages: { orderBy: { createdAt: "desc" }, limit: 1 },
        },
        orderBy: { lastMessageAt: "desc", id: "asc" },
        limit,
        offset: (page - 1) * limit,
      });
      const all = await db.query.conversation.findMany({
        where: search,
        columns: { status: true },
      });
      const stats = CONVERSATION_STATUS.options.map((key) => ({
        key,
        value: all.filter((item) => item.status === key).length,
      }));
      const total = status
        ? all.filter((item) => item.status === status).length
        : all.length;
      return paginated(c, rows, { page, limit }, total, stats);
    },
  )
  .get("/conversation/:conversationId", async (c) => {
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
      with: {
        property: { columns: { id: true, name: true } },
        messages: { orderBy: { createdAt: "desc" }, limit: 1 },
      },
    });
    if (!found) {
      return notFound(c, "Conversation not found.");
    }
    return ok(c, found);
  })
  .get(
    "/conversation/:conversationId/messages",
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
        message,
        eq(message.conversationId, found.id),
      );
      return paginated(c, rows, { page, limit }, total);
    },
  )
  .post(
    "/:propertyId",
    zValidator("json", newConversationSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    requireMemberProperty,
    async (c) => {
      const propertyId = c.get("property").id;
      const row = await createConversation(
        {
          channel: "website",
          integrationId: null,
          externalContactId: crypto.randomUUID(),
          contactName: c.req.valid("json").name,
        },
        propertyId,
      );
      await updateConversation(row.id, propertyId, {
        status: "open",
        handledBy: "staff",
      });
      return created(c, { id: row.id });
    },
  )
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
          property:
            person.role === "Owner"
              ? { organizationId: person.organizationId }
              : {
                  organizationId: person.organizationId,
                  members: { memberId: person.id },
                },
        },
        with: { integration: true },
      });
      if (!found) {
        return notFound(c, "Conversation not found.");
      }
      const { text } = c.req.valid("json");

      if (found.channel === "messenger" && !found.integration) {
        return fail(
          c,
          400,
          "not_connected",
          "The Facebook Page is no longer connected.",
        );
      }
      const row = await createMessage(
        { type: "text", content: text, replyToId: null },
        found.id,
        "staff",
        "processing",
      );
      let externalMessageId: string | undefined;
      if (found.channel === "messenger" && found.integration) {
        let problem = "Messenger could not be reached.";
        try {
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
          if (res.ok) externalMessageId = data.message_id;
          else problem = data.error.message;
        } catch (error) {
          console.error(error);
        }
        if (!externalMessageId) {
          await db
            .update(message)
            .set({ status: "failed" })
            .where(eq(message.id, row.id));
          return fail(c, 400, "send_failed", problem);
        }
      }
      await db
        .update(message)
        .set({ status: "completed", externalMessageId })
        .where(eq(message.id, row.id));
      // The reply answers whatever the guest was waiting on.
      await db
        .update(message)
        .set({ status: "completed", isRead: true })
        .where(
          and(eq(message.conversationId, found.id), eq(message.role, "guest")),
        );
      await updateConversation(found.id, found.propertyId, {
        status: "open",
        handledBy: "staff",
      });
      return created(c, {
        ...row,
        status: "completed" as const,
        externalMessageId,
      });
    },
  )
  .post("/conversation/:conversationId/read", async (c) => {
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
    await db
      .update(message)
      .set({ isRead: true })
      .where(
        and(eq(message.conversationId, found.id), eq(message.isRead, false)),
      );
    await db
      .update(notification)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notification.propertyId, found.propertyId),
          eq(notification.href, `/properties/${found.propertyId}/inbox?chat=${found.id}`),
          isNull(notification.readAt),
        ),
      );
    return ok(c, { id: found.id }, "Read.");
  })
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
      const row = await updateConversation(
        found.id,
        found.propertyId,
        c.req.valid("json"),
      );
      return ok(c, row, "Saved.");
    },
  );
