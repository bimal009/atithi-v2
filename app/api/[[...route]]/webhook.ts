import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { Hono } from "hono";

import { metaWebhookSchema } from "@/features/integrations/schema";
import type { MessageType } from "@/lib/core/types";
import { db } from "@/lib/db/db";
import { decrypt } from "@/lib/encrypt";
import { conversation, message, notification } from "@/lib/db/schema";

// Public: Meta calls these. The signature proves a message really came from Meta.
function signedByMeta(body: string, header: string | undefined) {
  const expected = `sha256=${createHmac("sha256", process.env.META_APP_SECRET!).update(body).digest("hex")}`;
  return (
    !!header &&
    header.length === expected.length &&
    timingSafeEqual(Buffer.from(header), Buffer.from(expected))
  );
}

// Meta's attachment names. Anything else, such as a location, is kept as a file.
const attachmentTypes: Record<string, MessageType> = {
  image: "image",
  audio: "voice",
  video: "video",
  file: "file",
  fallback: "link",
};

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
            set: { integrationId: page.id },
          })
          .returning({ id: conversation.id, contactName: conversation.contactName });

        if (!thread.contactName) {
          // Meta shares names only with apps allowed to read them.
          const profile = await fetch(
            `https://graph.facebook.com/${process.env.GRAPH_VERSION}/${event.sender.id}?fields=first_name,last_name`,
            {
              headers: { Authorization: `Bearer ${decrypt(page.accessToken)}` },
              signal: AbortSignal.timeout(3000),
            },
          )
            .then((res) => (res.ok ? res.json() : null))
            .catch(() => null);
          const contactName = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");
          if (contactName) {
            await db.update(conversation).set({ contactName }).where(eq(conversation.id, thread.id));
          }
        }

        const { mid, text, attachments, reply_to } = event.message;
        // One row for each Meta message, so only its first attachment is kept.
        const attachment = attachments?.[0];
        let type: MessageType = "text";
        if (attachment) type = attachmentTypes[attachment.type] ?? "file";
        else if (text && /^https?:\/\/\S+$/.test(text)) type = "link";
        const url = attachment?.payload?.url ?? attachment?.url;
        // A shared link comes with the words around it, which are worth keeping.
        const content = type === "text" || type === "link" ? (text ?? url) : (url ?? text);

        const original = reply_to?.mid
          ? await db.query.message.findFirst({
              where: { conversationId: thread.id, externalMessageId: reply_to.mid },
            })
          : undefined;

        const [saved] = await db
          .insert(message)
          .values({
            conversationId: thread.id,
            role: "guest",
            type,
            content: content ?? "[attachment]",
            replyToId: original?.id,
            externalMessageId: mid,
          })
          .onConflictDoNothing()
          .returning({ id: message.id });
        // A message Meta sends again must not reopen an answered chat.
        if (saved) {
          const [chat] = await db
            .update(conversation)
            .set({ status: "waiting", lastMessageAt: new Date() })
            .where(eq(conversation.id, thread.id))
            .returning({ contactName: conversation.contactName });

          // One unread notification for each chat, so a burst of messages does not fill the list.
          const href = `/properties/${page.propertyId}/inbox?chat=${thread.id}`;
          await db
            .delete(notification)
            .where(and(eq(notification.propertyId, page.propertyId), eq(notification.href, href), isNull(notification.readAt)));
          await db.insert(notification).values({
            propertyId: page.propertyId,
            kind: "message",
            title: `Message from ${chat.contactName ?? "a guest"}`,
            description: type === "text" || type === "link" ? (content ?? "") : "Sent an attachment",
            href,
          });
        }
      }
    }
    return c.text("OK");
  });
