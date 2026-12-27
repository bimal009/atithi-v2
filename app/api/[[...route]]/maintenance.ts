import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { issueFormSchema, issueListSchema, updateIssueSchema } from "@/features/maintenance/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { created, notFound, ok, paginated } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { maintenanceIssue, notification } from "@/lib/db/schema";

export const maintenanceRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("housekeeping"))
  .get(
    "/property/:propertyId",
    zValidator("query", issueListSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { page, limit, q, tab } = c.req.valid("query");
      const propertyId = c.get("property").id;
      const search = { ilike: `%${q}%` };
      const matching = { propertyId, OR: [{ id: search }, { title: search }, { place: search }] };

      const [rows, found] = await Promise.all([
        db.query.maintenanceIssue.findMany({
          where: { ...matching, status: tab === "open" ? { ne: "Resolved" } : "Resolved" },
          orderBy: { createdAt: "desc", id: "asc" },
          limit,
          offset: (page - 1) * limit,
        }),
        db.query.maintenanceIssue.findMany({ where: matching, columns: { status: true } }),
      ]);
      const resolved = found.filter((item) => item.status === "Resolved").length;
      const open = found.length - resolved;

      return paginated(c, rows, { page, limit }, tab === "open" ? open : resolved, [
        { key: "open", value: open },
        { key: "resolved", value: resolved },
      ]);
    },
  )
  .post(
    "/property/:propertyId",
    zValidator("json", issueFormSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const [row] = await db
        .insert(maintenanceIssue)
        .values({
          ...c.req.valid("json"),
          propertyId: c.get("property").id,
          reportedBy: c.get("session").user.name,
        })
        .returning();
      await db.insert(notification).values({
        propertyId: row.propertyId,
        kind: "maintenance",
        title: "New maintenance issue",
        description: `${row.title}, ${row.place}`,
        href: `/properties/${row.propertyId}/maintenance?issue=${row.id}`,
      });
      return created(c, row);
    },
  )
  .patch(
    "/:issueId",
    zValidator("json", updateIssueSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    async (c) => {
      const found = await db.query.maintenanceIssue.findFirst({
        where: {
          id: c.req.param("issueId"),
          property: c.get("access"),
        },
        columns: { id: true },
      });
      if (!found) return notFound(c, "Issue not found.");
      const [row] = await db
        .update(maintenanceIssue)
        .set(c.req.valid("json"))
        .where(eq(maintenanceIssue.id, found.id))
        .returning();
      return ok(c, row, "Saved.");
    },
  );
