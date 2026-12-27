import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { quickReplyFormSchema, replyListSchema, templateFormSchema } from "@/features/inbox/schema";
import {
  requireAuth,
  requireOrganization,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { conflict, created, notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { messageTemplate, quickReply } from "@/lib/db/schema";

export const replyRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization)
  .get(
    "/template/:propertyId",
    zValidator("query", PageQuerySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { page, limit } = c.req.valid("query");
      const where = { propertyId: c.get("property").id };
      const [rows, matches] = await Promise.all([
        db.query.messageTemplate.findMany({
          where,
          orderBy: { name: "asc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.messageTemplate.findMany({ where, columns: { id: true } }),
      ]);
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .post(
    "/template/:propertyId",
    zValidator("json", templateFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const [row] = await db
        .insert(messageTemplate)
        .values({ ...c.req.valid("json"), propertyId: c.get("property").id })
        .returning();
      return created(c, row);
    },
  )
  .patch(
    "/template/:templateId",
    zValidator("json", templateFormSchema.partial(), (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const found = await db.query.messageTemplate.findFirst({
        where: {
          id: c.req.param("templateId"),
          property: { organizationId: c.get("organization").id },
        },
        columns: { id: true },
      });
      if (!found) return notFound(c, "Template not found.");
      const [row] = await db
        .update(messageTemplate)
        .set(c.req.valid("json"))
        .where(eq(messageTemplate.id, found.id))
        .returning();
      return ok(c, row, "Saved.");
    },
  )
  .get(
    "/quick/:propertyId",
    zValidator("query", replyListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { page, limit, q } = c.req.valid("query");
      const search = { ilike: `%${q}%` };
      const where = { propertyId: c.get("property").id, OR: [{ shortcut: search }, { text: search }] };
      const [rows, matches] = await Promise.all([
        db.query.quickReply.findMany({
          where,
          orderBy: { shortcut: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.quickReply.findMany({ where, columns: { id: true } }),
      ]);
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .post(
    "/quick/:propertyId",
    zValidator("json", quickReplyFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const [row] = await db
        .insert(quickReply)
        .values({ ...c.req.valid("json"), propertyId: c.get("property").id })
        .onConflictDoNothing()
        .returning();
      if (!row) return conflict(c, "That shortcut is already used.");
      return created(c, row);
    },
  );
