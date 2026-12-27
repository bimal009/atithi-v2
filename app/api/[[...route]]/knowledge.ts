import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { knowledgeFormSchema, knowledgeListSchema } from "@/features/assistant/knowledge";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok, paginated } from "@/lib/api/response";
import { saveKnowledge } from "@/lib/chat/actions/knowledge";
import { db } from "@/lib/db/db";
import { knowledge } from "@/lib/db/schema";

export const knowledgeRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("assistant"))
  .get(
    "/:propertyId",
    zValidator("query", knowledgeListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { page, limit, q } = c.req.valid("query");
      const search = { ilike: `%${q}%` };
      const where = { propertyId: c.get("property").id, OR: [{ title: search }, { content: search }] };
      const [rows, matches] = await Promise.all([
        db.query.knowledge.findMany({
          where,
          orderBy: { title: "asc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.knowledge.findMany({ where, columns: { id: true } }),
      ]);
      return paginated(c, rows, { page, limit }, matches.length);
    },
  )
  .post(
    "/:propertyId",
    zValidator("json", knowledgeFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const row = await saveKnowledge(c.get("property").id, c.req.valid("json"));
      return created(c, row);
    },
  )
  .put(
    "/:knowledgeId",
    zValidator("json", knowledgeFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const found = await db.query.knowledge.findFirst({
        where: {
          id: c.req.param("knowledgeId"),
          property: c.get("access"),
        },
        columns: { id: true, propertyId: true },
      });
      if (!found) return notFound(c, "Entry not found.");
      const row = await saveKnowledge(found.propertyId, c.req.valid("json"), found.id);
      return ok(c, row, "Saved.");
    },
  )
  .delete("/:knowledgeId", async (c) => {
    const found = await db.query.knowledge.findFirst({
      where: {
        id: c.req.param("knowledgeId"),
        property: c.get("access"),
      },
      columns: { id: true },
    });
    if (!found) return notFound(c, "Entry not found.");
    await db.delete(knowledge).where(eq(knowledge.id, found.id));
    return ok(c, found.id, "Deleted.");
  });
