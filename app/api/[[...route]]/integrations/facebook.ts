import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";

import {
  requireAuth,
  requireMember,
  requireMemberProperty,
  requireProperty,
  requireRole,
  type MemberPropertyVariables,
} from "@/lib/api/middleware";
import { fail, forbidden, notFound, ok } from "@/lib/api/response";
import { db } from "@/lib/db/db";
import { integration } from "@/lib/db/schema";
import { decrypt, encrypt } from "@/lib/encrypt";

const graph = `https://graph.facebook.com/${process.env.GRAPH_VERSION}`;

const cookie = {
  httpOnly: true,
  secure: true,
  sameSite: "Lax" as const,
  path: "/",
  maxAge: 600,
};

export const facebookRoutes = new Hono<{
  Variables: MemberPropertyVariables;
}>()
  .use(requireAuth, requireMember, requireRole("Owner", "Admin"))
  .get("/:propertyId/connect", requireProperty, requireMemberProperty, async (c) => {
    const found = c.get("property");
    const current = await db.query.integration.findFirst({
      where: { propertyId: found.id, provider: "messenger" },
    });
    if (current) {
      const error = "A Page is already connected. Disconnect it first.";
      return c.redirect(
        `/properties/${found.id}/integrations/messenger?${new URLSearchParams({ error })}`,
      );
    }

    const state = crypto.randomUUID();
    setCookie(c, "fb_state", state, cookie);
    setCookie(c, "fb_property", found.id, cookie);

    const params = new URLSearchParams({
      client_id: process.env.META_APP_ID!,
      redirect_uri: process.env.FB_REDIRECT_URI!,
      config_id: process.env.MESSENGER_CONFIGURATION_ID!,
      response_type: "code",
      state,
    });
    return c.redirect(
      `https://www.facebook.com/${process.env.GRAPH_VERSION}/dialog/oauth?${params}`,
    );
  })
  .get("/callback", async (c) => {
    const code = c.req.query("code");
    const state = getCookie(c, "fb_state");
    const savedPropertyId = getCookie(c, "fb_property");
    deleteCookie(c, "fb_state", { path: "/" });
    deleteCookie(c, "fb_property", { path: "/" });

    if (!state || !savedPropertyId || c.req.query("state") !== state) {
      return c.json(
        { error: "Invalid request. Start again from Integrations." },
        400,
      );
    }
    const back = (error?: string) =>
      c.redirect(
        `/properties/${savedPropertyId}/integrations/messenger${error ? `?${new URLSearchParams({ error })}` : ""}`,
      );
    if (!code) return back("The connection was cancelled.");

    const person = c.get("member");
    const found = await db.query.property.findFirst({
      where:
        person.role === "Owner"
          ? { id: savedPropertyId, organizationId: person.organizationId }
          : {
              id: savedPropertyId,
              organizationId: person.organizationId,
              members: { memberId: person.id },
            },
    });
    if (!found) {
      return forbidden(c, "Only an owner or admin can connect Facebook.");
    }
    const propertyId = found.id;

    const shortRes = await fetch(
      `${graph}/oauth/access_token?${new URLSearchParams({
        client_id: process.env.META_APP_ID!,
        client_secret: process.env.META_APP_SECRET!,
        code,
        redirect_uri: process.env.FB_REDIRECT_URI!,
      })}`,
    );
    const short = await shortRes.json();
    if (!shortRes.ok) return back(short.error.message);

    const longRes = await fetch(
      `${graph}/oauth/access_token?${new URLSearchParams({
        client_id: process.env.META_APP_ID!,
        client_secret: process.env.META_APP_SECRET!,
        grant_type: "fb_exchange_token",
        fb_exchange_token: short.access_token,
      })}`,
    );
    const long = await longRes.json();
    if (!longRes.ok) return back(long.error.message);

    const pagesRes = await fetch(
      `${graph}/me/accounts?fields=id,name,access_token`,
      {
        headers: { Authorization: `Bearer ${long.access_token}` },
      },
    );
    const pages = await pagesRes.json();
    if (!pagesRes.ok) return back(pages.error.message);
    if (!pages.data?.length) return back("No Facebook Page was selected.");
    if (pages.data.length > 1) return back("Select only one Page.");

    const page = pages.data[0];
    const current = await db.query.integration.findFirst({
      where: { propertyId, provider: "messenger" },
    });
    if (current && current.externalAccountId !== page.id) {
      return back("A Page is already connected. Disconnect it first.");
    }
    const accessToken = encrypt(page.access_token);
    const [saved] = await db
      .insert(integration)
      .values({
        propertyId,
        provider: "messenger",
        externalAccountId: page.id,
        accountName: page.name,
        accessToken,
      })
      .onConflictDoUpdate({
        target: [integration.provider, integration.externalAccountId],
        set: {
          accessToken,
          accountName: page.name,
          status: "active",
          updatedAt: new Date(),
        },
        setWhere: eq(integration.propertyId, propertyId),
      })
      .returning({ id: integration.id });
    if (!saved) {
      return back(`${page.name} is connected to another property.`);
    }

    return back();
  })
  .post("/:integrationId/subscribe", async (c) => {
    const person = c.get("member");
    const found = await db.query.integration.findFirst({
      where: {
        id: c.req.param("integrationId"),
        provider: "messenger",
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

    const res = await fetch(
      `${graph}/${found.externalAccountId}/subscribed_apps?subscribed_fields=messages`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${decrypt(found.accessToken)}` },
      },
    );
    const data = await res.json();
    if (!res.ok) return fail(c, 400, "subscribe_failed", data.error.message);

    await db
      .update(integration)
      .set({ connected: true, status: "active", updatedAt: new Date() })
      .where(eq(integration.id, found.id));
    return ok(c, { connected: true }, "Subscribed.");
  });
