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
import { fail } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { integration } from "@/lib/db/schema";
import { connectPage, finishConnect, saveIntegration, startConnect } from "@/lib/integrations/connect";

const graph = `https://graph.facebook.com/${process.env.GRAPH_VERSION}`;

// Meta's Unified login: people sign in with Instagram or Facebook. The configuration holds the permissions.
export const instagramRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("integrations"))
  .get("/:propertyId/connect", requireProperty, (c) =>
    c.redirect(
      `https://www.facebook.com/${process.env.GRAPH_VERSION}/dialog/oauth?${new URLSearchParams({
        client_id: process.env.META_APP_ID!,
        config_id: process.env.INSTAGRAM_CONFIGURATION_ID!,
        redirect_uri: process.env.INSTAGRAM_REDIRECT_URI!,
        response_type: "code",
        prompt: "login",
        state: startConnect(c, "instagram"),
      })}`,
    ),
  )
  .get("/callback", async (c) => {
    const found = await finishConnect(c, "instagram");
    if (!found) return fail(c, 400, "invalid_state", "Start again from Integrations.");
    const code = c.req.query("code");
    if (!code) return c.redirect(connectPage(found.id, "instagram", "The connection was cancelled."));

    try {
      const tokenRes = await fetch(
        `${graph}/oauth/access_token?${new URLSearchParams({
          client_id: process.env.META_APP_ID!,
          client_secret: process.env.META_APP_SECRET!,
          redirect_uri: process.env.INSTAGRAM_REDIRECT_URI!,
          code,
        })}`,
      );
      const token = await tokenRes.json();
      if (!tokenRes.ok) throw new Error(token.error.message);

      const headers = { Authorization: `Bearer ${token.access_token}` };
      const accountsRes = await fetch(`${graph}/me/assigned_instagram_accounts?fields=id,username`, { headers });
      const accounts: { data: { id: string; username: string }[]; error?: { message: string } } =
        await accountsRes.json();
      if (!accountsRes.ok) throw new Error(accounts.error?.message);

      // The token covers the whole business, so it can also list the account of another property.
      const taken = await db.query.integration.findMany({
        where: {
          provider: "instagram",
          externalAccountId: { in: accounts.data.map((account) => account.id) },
          propertyId: { ne: found.id },
        },
        columns: { externalAccountId: true },
      });
      const free = accounts.data.filter(
        (account) => !taken.some((row) => row.externalAccountId === account.id),
      );
      if (free.length !== 1) {
        throw new Error("Choose one Instagram account that is not connected to another property.");
      }
      const [account] = free;

      const saved = await saveIntegration({
        propertyId: found.id,
        provider: "instagram",
        externalAccountId: account.id,
        accountName: `@${account.username}`,
        accessToken: token.access_token,
      });

      const subscribeRes = await fetch(`${graph}/${account.id}/subscribed_apps?subscribed_fields=messages`, {
        method: "POST",
        headers,
      });
      const subscribed = await subscribeRes.json();
      if (!subscribeRes.ok) throw new Error(subscribed.error.message);
      await db.update(integration).set({ connected: true }).where(eq(integration.id, saved.id));
    } catch (error) {
      const problem = error instanceof Error ? error.message : "Instagram could not be reached.";
      return c.redirect(connectPage(found.id, "instagram", problem));
    }
    return c.redirect(connectPage(found.id, "instagram"));
  });
