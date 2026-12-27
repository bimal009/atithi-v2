import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import {
  quickReplyFormSchema,
  replyListSchema,
  templateFormSchema,
} from "@/features/inbox/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import {
  conflict,
  created,
  fail,
  notFound,
  ok,
  paginated,
} from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { messageTemplate, quickReply } from "@/lib/db/schema";
import {
  removeTemplate,
  submitTemplate,
} from "@/lib/integrations/whatsapp-template";
import { captureError } from "@/lib/posthog";

export const replyRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("replies"))
  .get(
    "/template/:propertyId",
    zValidator("query", replyListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { page, limit, q } = c.req.valid("query");
      const search = { ilike: `%${q}%` };
      const where = {
        propertyId: c.get("property").id,
        OR: [{ name: search }, { text: search }],
      };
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
    zValidator("json", templateFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const found = await db.query.messageTemplate.findFirst({
        where: {
          id: c.req.param("templateId"),
          property: c.get("access"),
        },
      });
      if (!found) return notFound(c, "Template not found.");
      const values = c.req.valid("json");
      // WhatsApp fixes these two when it first gets the template.
      if (
        found.whatsappId &&
        (values.category !== found.category ||
          values.language !== found.language)
      ) {
        return conflict(
          c,
          "WhatsApp does not let you change the category or language. Make a new template.",
        );
      }
      const [row] = await db
        .update(messageTemplate)
        .set({
          ...values,
          // WhatsApp still has the old text until this is approved again.
          ...(values.text !== found.text && {
            whatsappStatus: null,
            whatsappReason: null,
          }),
        })
        .where(eq(messageTemplate.id, found.id))
        .returning();
      return ok(c, row, "Saved.");
    },
  )
  .post("/template/:templateId/submit", async (c) => {
    const found = await db.query.messageTemplate.findFirst({
      where: {
        id: c.req.param("templateId"),
        property: c.get("access"),
      },
      with: {
        property: {
          with: { integrations: { where: { provider: "whatsapp" } } },
        },
      },
    });
    if (!found) return notFound(c, "Template not found.");
    const [whatsapp] = found.property.integrations;
    if (!whatsapp)
      return conflict(c, "Connect WhatsApp in Integrations first.");

    try {
      const values = await submitTemplate(whatsapp, found);
      const [row] = await db
        .update(messageTemplate)
        .set(values)
        .where(eq(messageTemplate.id, found.id))
        .returning();
      return ok(c, row, "Sent for approval.");
    } catch (error) {
      return fail(
        c,
        400,
        "submit_failed",
        error instanceof Error
          ? error.message
          : "WhatsApp could not be reached.",
      );
    }
  })
  .delete("/template/:templateId", async (c) => {
    const found = await db.query.messageTemplate.findFirst({
      where: {
        id: c.req.param("templateId"),
        property: c.get("access"),
      },
      with: {
        property: {
          with: { integrations: { where: { provider: "whatsapp" } } },
        },
      },
    });
    if (!found) return notFound(c, "Template not found.");
    const [whatsapp] = found.property.integrations;
    if (whatsapp && found.whatsappId) {
      // One that is already gone from WhatsApp must not block the delete here.
      await removeTemplate(whatsapp, found).catch((error) =>
        captureError(error, { propertyId: found.propertyId }),
      );
    }
    await db.delete(messageTemplate).where(eq(messageTemplate.id, found.id));
    return ok(c, found.id, "Deleted.");
  })
  .delete("/quick/:quickReplyId", async (c) => {
    const found = await db.query.quickReply.findFirst({
      where: {
        id: c.req.param("quickReplyId"),
        property: c.get("access"),
      },
      columns: { id: true },
    });
    if (!found) return notFound(c, "Quick reply not found.");
    await db.delete(quickReply).where(eq(quickReply.id, found.id));
    return ok(c, found.id, "Deleted.");
  })
  .get(
    "/quick/:propertyId",
    zValidator("query", replyListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { page, limit, q } = c.req.valid("query");
      const search = { ilike: `%${q}%` };
      const where = {
        propertyId: c.get("property").id,
        OR: [{ shortcut: search }, { text: search }],
      };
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
