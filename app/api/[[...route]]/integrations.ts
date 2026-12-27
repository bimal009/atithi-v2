import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";

import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { notFound, ok, paginated } from "@/lib/api/response";
import { PageQuerySchema } from "@/lib/types/schema/responses";
import { db } from "@/lib/db/db";
import { integration, messageTemplate } from "@/lib/db/schema";
import { decrypt } from "@/lib/encrypt";
import { googleAuth } from "@/lib/integrations/gmail";
import { captureError } from "@/lib/posthog";

export const integrationsRoutes = new Hono<{
  Variables: PropertyVariables;
}>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("integrations"))
  .get(
    "/:propertyId",
    zValidator("query", PageQuerySchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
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
      const total = await db.$count(
        integration,
        eq(integration.propertyId, propertyId),
      );
      return paginated(c, rows, { page, limit }, total);
    },
  )
  .delete("/:integrationId", async (c) => {
    const found = await db.query.integration.findFirst({
      where: {
        id: c.req.param("integrationId"),
        property:
          c.get("access"),
      },
    });
    if (!found) {
      return notFound(c, "Connection not found.");
    }

    // Stop the messages first. A token that no longer works must not block the disconnect.
    try {
      if (found.provider === "gmail") {
        await googleAuth().revokeToken(decrypt(found.refreshToken!));
      } else {
        const graph = `https://graph.facebook.com/${process.env.GRAPH_VERSION}`;
        const url = {
          messenger: `${graph}/${found.externalAccountId}/subscribed_apps`,
          whatsapp: `${graph}/${found.parentAccountId}/subscribed_apps`,
          instagram: `${graph}/${found.externalAccountId}/subscribed_apps`,
        }[found.provider];
        await fetch(url, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${decrypt(found.accessToken)}` },
        });
      }
    } catch (error) {
      captureError(error, { propertyId: found.propertyId });
    }
    await db.delete(integration).where(eq(integration.id, found.id));
    if (found.provider === "whatsapp") {
      // Approved templates belong to that WhatsApp account, not to the next one.
      await db
        .update(messageTemplate)
        .set({
          whatsappId: null,
          whatsappName: null,
          whatsappStatus: null,
          whatsappReason: null,
        })
        .where(eq(messageTemplate.propertyId, found.propertyId));
    }
    return ok(c, found.id, "Disconnected.");
  });
