import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import {
  requireAuth,
  requireMember,
  requireMemberProperty,
  requireProperty,
  requireRole,
  type MemberPropertyVariables,
} from "@/lib/api/middleware";
import { notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { integration } from "@/lib/db/schema";
import { decrypt } from "@/lib/encrypt";

export const integrationsRoutes = new Hono<{ Variables: MemberPropertyVariables }>()
  .use(requireAuth, requireMember, requireRole("Owner", "Admin"))
  .get("/:propertyId", zValidator("query", PageQuerySchema, (result) => {
    if (!result.success) throw result.error;
  }), requireProperty, requireMemberProperty, async (c) => {
    const { page, limit } = c.req.valid("query");
    const propertyId = c.get("property").id;

    const rows = await db.query.integration.findMany({
      where: { propertyId },
      columns: {
        id: true,
        provider: true,
        accountName: true,
        externalAccountId: true,
        status: true,
        connected: true,
      },
      orderBy: { createdAt: "asc", id: "asc" },
      limit,
      offset: (page - 1) * limit,
    });
    const total = await db.$count(integration, eq(integration.propertyId, propertyId));
    return paginated(c, rows, { page, limit }, total);
  })
  .delete("/:integrationId", async (c) => {
    const person = c.get("member");
    const found = await db.query.integration.findFirst({
      where: {
        id: c.req.param("integrationId"),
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
      return notFound(c, "Connection not found.");
    }

    if (found.provider === "messenger") {
      await fetch(
        `https://graph.facebook.com/${process.env.GRAPH_VERSION}/${found.externalAccountId}/subscribed_apps`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${decrypt(found.accessToken)}` },
        },
      ).catch(() => null);
    }
    await db.delete(integration).where(eq(integration.id, found.id));
    return ok(c, found.id, "Disconnected.");
  });
