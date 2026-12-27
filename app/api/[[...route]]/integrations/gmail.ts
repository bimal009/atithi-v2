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
import { connectPage, finishConnect, saveIntegration, startConnect } from "@/lib/integrations/connect";
import { gmailClient, googleAuth, watchInbox } from "@/lib/integrations/gmail";

const scopes = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
];

export const gmailRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("integrations"))
  .get("/:propertyId/connect", requireProperty, (c) =>
    c.redirect(
      googleAuth().generateAuthUrl({
        scope: scopes,
        // Google gives the long lasting token only when it asks again.
        access_type: "offline",
        prompt: "consent",
        state: startConnect(c, "gmail"),
      }),
    ),
  )
  .get("/callback", async (c) => {
    const found = await finishConnect(c, "gmail");
    if (!found) return fail(c, 400, "invalid_state", "Start again from Integrations.");
    const code = c.req.query("code");
    if (!code) return c.redirect(connectPage(found.id, "gmail", "The connection was cancelled."));

    try {
      const client = googleAuth();
      const { tokens } = await client.getToken(code);
      // Google lets people untick a permission.
      if (!scopes.every((scope) => tokens.scope?.split(" ").includes(scope))) {
        throw new Error("Allow both reading and sending email.");
      }
      if (!tokens.access_token || !tokens.refresh_token || !tokens.expiry_date) {
        throw new Error("Google refused the connection.");
      }

      client.setCredentials(tokens);
      const { data } = await gmailClient(client).users.getProfile({ userId: "me" });
      const saved = await saveIntegration({
        propertyId: found.id,
        provider: "gmail",
        externalAccountId: data.emailAddress!.toLowerCase(),
        accountName: data.emailAddress,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        accessTokenExpiresAt: new Date(tokens.expiry_date),
        scopes,
      });
      await watchInbox(saved);
    } catch (error) {
      const problem = error instanceof Error ? error.message : "Google could not be reached.";
      return c.redirect(connectPage(found.id, "gmail", problem));
    }
    return c.redirect(connectPage(found.id, "gmail"));
  });
