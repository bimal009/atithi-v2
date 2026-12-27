import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";

import {
  gmailNoticeSchema,
  gmailWebhookSchema,
  metaWebhookSchema,
} from "@/features/integrations/schema";
import { receiveMessage } from "@/lib/chat/receive";
import { TEMPLATE_STATUS, type MessageType } from "@/lib/core/types";
import { db } from "@/lib/db/db";
import { conversation, message, messageTemplate } from "@/lib/db/schema";
import { googleAuth } from "@/lib/integrations/gmail";
import { syncInbox } from "@/lib/integrations/gmail-sync";
import { decrypt } from "@/lib/encrypt";
import { saveMedia } from "@/lib/media";
import { captureError } from "@/lib/posthog";

// Public: Meta calls these. The signature proves a message really came from Meta.
function signedByMeta(body: string, header = "") {
  const expected = `sha256=${createHmac("sha256", process.env.META_APP_SECRET!).update(body).digest("hex")}`;
  return (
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
  document: "file",
  fallback: "link",
};

const graph = `https://graph.facebook.com/${process.env.GRAPH_VERSION}`;

export const webhookRoutes = new Hono()
  // Meta calls this once, when the webhook address is saved in the app settings.
  .get("/meta", (c) => {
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
  // Messenger, Instagram and WhatsApp all use this one address.
  .post("/meta", async (c) => {
    const body = await c.req.text();
    if (!signedByMeta(body, c.req.header("x-hub-signature-256"))) {
      return c.text("Forbidden", 403);
    }
    const payload = metaWebhookSchema.parse(JSON.parse(body));

    if (payload.object === "whatsapp_business_account") {
      for (const { field, value } of payload.entry.flatMap(
        (entry) => entry.changes ?? [],
      )) {
        if (
          field === "message_template_status_update" &&
          value.message_template_id
        ) {
          const status = TEMPLATE_STATUS.safeParse(
            value.event === "REINSTATED" ? "APPROVED" : value.event,
          );
          if (status.success) {
            await db
              .update(messageTemplate)
              .set({
                whatsappStatus: status.data,
                whatsappReason:
                  value.reason && value.reason !== "NONE" ? value.reason : null,
              })
              .where(eq(messageTemplate.whatsappId, value.message_template_id));
          }
          continue;
        }
        if (field !== "messages" || !value.metadata) continue;
        const source = await db.query.integration.findFirst({
          where: {
            provider: "whatsapp",
            externalAccountId: value.metadata.phone_number_id,
          },
        });
        if (!source) continue;

        // WhatsApp accepts a message first and says later that it could not be delivered.
        const failed =
          value.statuses
            ?.filter((item) => item.status === "failed")
            .map((item) => item.id) ?? [];
        if (failed.length) {
          await db
            .update(message)
            .set({ status: "failed" })
            .where(
              and(
                inArray(message.externalMessageId, failed),
                inArray(
                  message.conversationId,
                  db
                    .select({ id: conversation.id })
                    .from(conversation)
                    .where(eq(conversation.integrationId, source.id)),
                ),
              ),
            );
        }

        for (const item of value.messages ?? []) {
          const media = item.image ?? item.audio ?? item.video ?? item.document;
          const type = media ? (attachmentTypes[item.type] ?? "file") : "text";
          let content = item.text?.body ?? media?.caption ?? `[${item.type}]`;
          if (media) {
            try {
              // WhatsApp sends an id. The link behind it opens only with the token, for 5 minutes.
              const headers = {
                Authorization: `Bearer ${decrypt(source.accessToken)}`,
              };
              const res = await fetch(`${graph}/${media.id}`, { headers });
              const { url } = (await res.json()) as { url: string };
              content = await saveMedia(url, source.propertyId, headers);
            } catch (error) {
              captureError(error, { propertyId: source.propertyId });
            }
          }
          await receiveMessage(source, {
            contactId: item.from,
            contactName: value.contacts?.find(
              (contact) => contact.wa_id === item.from,
            )?.profile?.name,
            externalMessageId: item.id,
            replyToExternalId: item.context?.id,
            type,
            content,
          });
          if (media?.caption && content !== media.caption) {
            await receiveMessage(source, {
              contactId: item.from,
              externalMessageId: `${item.id}:caption`,
              type: "text",
              content: media.caption,
            });
          }
        }
      }
      return c.text("OK");
    }

    if (payload.object !== "page" && payload.object !== "instagram")
      return c.text("OK");
    for (const entry of payload.entry) {
      const source = await db.query.integration.findFirst({
        where: {
          provider: payload.object === "page" ? "messenger" : "instagram",
          externalAccountId: entry.id,
        },
      });
      if (!source) continue;

      for (const event of entry.messaging ?? []) {
        if (!event.message || event.message.is_echo) continue;

        const { mid, text, attachments, reply_to } = event.message;
        // One row for each Meta message, so only its first attachment is kept.
        const attachment = attachments?.[0];
        let type: MessageType = "text";
        if (attachment) type = attachmentTypes[attachment.type] ?? "file";
        else if (text && /^https?:\/\/\S+$/.test(text)) type = "link";
        const url = attachment?.payload?.url ?? attachment?.url;
        // A shared link comes with the words around it, which are worth keeping.
        let content =
          type === "text" || type === "link" ? (text ?? url) : (url ?? text);
        if (url && content === url && type !== "link") {
          content = await saveMedia(url, source.propertyId).catch((error) => {
            captureError(error, { propertyId: source.propertyId });
            return url;
          });
        }

        await receiveMessage(source, {
          contactId: event.sender.id,
          externalMessageId: mid,
          replyToExternalId: reply_to?.mid,
          type,
          content: content ?? "[attachment]",
        });
      }
    }
    return c.text("OK");
  })
  // Google Pub/Sub calls this when a connected mailbox changes. It proves who it is with a signed token.
  .post("/gmail", async (c) => {
    const token = c.req.header("authorization")?.replace(/^Bearer /, "") ?? "";
    const claims = await googleAuth()
      .verifyIdToken({
        idToken: token,
        audience: process.env.GMAIL_WEBHOOK_AUDIENCE!,
      })
      .then((ticket) => ticket.getPayload())
      .catch(() => null);
    if (
      !claims?.email_verified ||
      claims.email !== process.env.GMAIL_WEBHOOK_ACCOUNT
    ) {
      return c.text("Forbidden", 403);
    }

    const { message: notice } = gmailWebhookSchema.parse(await c.req.json());
    const { emailAddress, historyId } = gmailNoticeSchema.parse(
      JSON.parse(Buffer.from(notice.data, "base64").toString("utf8")),
    );
    const source = await db.query.integration.findFirst({
      where: {
        provider: "gmail",
        externalAccountId: emailAddress.toLowerCase(),
        status: "active",
      },
    });
    if (source) await syncInbox(source, historyId);
    return c.text("OK");
  });
