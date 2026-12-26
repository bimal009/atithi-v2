import { createHmac, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";

import { metaWebhookSchema } from "@/features/integrations/schema";
import { db } from "@/lib/db/db";
import { conversation, message } from "@/lib/db/schema";

// Public: Meta calls these. The signature proves a message really came from Meta.
function signedByMeta(body: string, header: string | undefined) {
  const expected = `sha256=${createHmac("sha256", process.env.META_APP_SECRET!).update(body).digest("hex")}`;
  return (
    !!header &&
    header.length === expected.length &&
    timingSafeEqual(Buffer.from(header), Buffer.from(expected))
  );
}

export const metaWebhookRoutes = new Hono()
  // Meta calls this once, when the webhook address is saved in the app settings.
  .get("/", (c) => {
    const token = process.env.META_VERIFY_TOKEN;
    if (
      token &&
      c.req.query("hub.mode") === "subscribe" &&
      c.req.query("hub.verify_token") === token
    ) {
      return c.text(c.req.query("hub.challenge") ?? "");
    }
    return c.text("Forbidden", 403);
  })
  .post("/", async (c) => {
    const body = await c.req.text();
    if (!signedByMeta(body, c.req.header("x-hub-signature-256"))) {
      return c.text("Forbidden", 403);
    }
    const payload = metaWebhookSchema.parse(JSON.parse(body));
    if (payload.object !== "page") return c.text("OK");

    for (const entry of payload.entry) {
      const page = await db.query.integration.findFirst({
        where: { provider: "messenger", externalAccountId: entry.id },
      });
      if (!page) continue;

      for (const event of entry.messaging ?? []) {
        if (!event.message || event.message.is_echo) continue;

        const [thread] = await db
          .insert(conversation)
          .values({
            propertyId: page.propertyId,
            channel: "messenger",
            integrationId: page.id,
            externalContactId: event.sender.id,
          })
          .onConflictDoUpdate({
            target: [
              conversation.propertyId,
              conversation.channel,
              conversation.externalContactId,
            ],
            set: { integrationId: page.id, lastMessageAt: new Date() },
          })
          .returning({ id: conversation.id });

        await db
          .insert(message)
          .values({
            conversationId: thread.id,
            role: "guest",
            content: event.message.text ?? "[attachment]",
            externalMessageId: event.message.mid,
          })
          .onConflictDoNothing();
      }
    }
    return c.text("OK");
  });
