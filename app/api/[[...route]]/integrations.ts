import { eq } from "drizzle-orm";
import { Hono } from "hono";

import {
  requireAuth,
  requireMember,
  requireRole,
  type MemberVariables,
} from "@/lib/api/middleware";
import { notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { integration } from "@/lib/db/schema";
import { decrypt } from "@/lib/encrypt";

export const integrationsRoutes = new Hono<{ Variables: MemberVariables }>()
  .use(requireAuth, requireMember, requireRole("Owner", "Admin"))
  .get("/:propertyId", async (c) => {
    const propertyId = c.req.param("propertyId");
    const person = c.get("member");
    if (person.propertyId && person.propertyId !== propertyId) {
      return notFound(c, "Property not found.");
    }

    const rows = await db.query.integration.findMany({
      where: {
        propertyId,
        property: { organizationId: person.organizationId },
      },
      columns: {
        id: true,
        provider: true,
        accountName: true,
        externalAccountId: true,
        status: true,
        connected: true,
      },
      orderBy: { createdAt: "asc" },
    });
    return ok(c, rows);
  })
  .delete("/:integrationId", async (c) => {
    const person = c.get("member");
    const found = await db.query.integration.findFirst({
      where: {
        id: c.req.param("integrationId"),
        property: { organizationId: person.organizationId },
      },
    });
    if (
      !found ||
      (person.propertyId && person.propertyId !== found.propertyId)
    ) {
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
