import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { connectWhatsappSchema } from "@/features/integrations/schema";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { created, fail } from "@/lib/api/response";
import { saveIntegration } from "@/lib/integrations/connect";

const graph = `https://graph.facebook.com/${process.env.GRAPH_VERSION}`;

const call = async (path: string, token: string, body?: object) => {
  const res = await fetch(`${graph}${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? "WhatsApp could not be reached.");
  return data;
};

export const whatsappRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("integrations"))
  // The signup window opens in the browser and hands back a code, which works once.
  .post(
    "/:propertyId/connect",
    zValidator("json", connectWhatsappSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { code, pin } = c.req.valid("json");
      const appToken = `${process.env.META_APP_ID}|${process.env.META_APP_SECRET}`;
      try {
        const { access_token: token } = await call(
          `/oauth/access_token?${new URLSearchParams({
            client_id: process.env.META_APP_ID!,
            client_secret: process.env.META_APP_SECRET!,
            code,
          })}`,
          appToken,
        );
        const { data: granted } = await call(
          `/debug_token?${new URLSearchParams({ input_token: token })}`,
          appToken,
        );
        const accounts: string[] =
          granted.granular_scopes?.find(
            (item: { scope: string }) => item.scope === "whatsapp_business_management",
          )?.target_ids ?? [];
        if (accounts.length !== 1) throw new Error("Choose one WhatsApp Business account.");

        const { data: numbers } = await call(
          `/${accounts[0]}/phone_numbers?fields=id,display_phone_number,verified_name`,
          token,
        );
        if (numbers.length !== 1) throw new Error("Choose an account with one phone number.");
        const [number] = numbers;

        await call(`/${number.id}/register`, token, { messaging_product: "whatsapp", pin });
        await call(`/${accounts[0]}/subscribed_apps`, token, {});

        const { id } = await saveIntegration({
          propertyId: c.get("property").id,
          provider: "whatsapp",
          externalAccountId: number.id,
          parentAccountId: accounts[0],
          accountName: `${number.verified_name}, ${number.display_phone_number}`,
          accessToken: token,
          connected: true,
        });
        return created(c, { id }, "Connected.");
      } catch (error) {
        return fail(c, 400, "connect_failed", error instanceof Error ? error.message : "WhatsApp could not be reached.");
      }
    },
  );
