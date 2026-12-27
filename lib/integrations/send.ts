import "server-only";

import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

import { subHours } from "date-fns";

import type { ConversationRecord } from "@/features/conversation/schema";
import type { CreateMessage } from "@/features/message/schema";
import { templateLanguageCodes } from "@/features/inbox/schema";
import { db } from "@/lib/db/db";
import type { messageTemplate } from "@/lib/db/schema";
import { sendEmail } from "./gmail";
import { decrypt } from "@/lib/encrypt";

const instagramSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 0,
  lengthFunction: (text) => Buffer.byteLength(text),
  separators: ["\n\n", "\n", "। ", ". ", " ", ""],
});

type SentTemplate = Pick<
  typeof messageTemplate.$inferSelect,
  "whatsappName" | "whatsappStatus" | "language"
> & { values: Record<string, string> };

export const sendToChannel = async (
  conversation: ConversationRecord,
  { type, content }: Pick<CreateMessage, "type" | "content">,
  template?: SentTemplate,
): Promise<string | undefined> => {
  if (conversation.channel === "website") return undefined;

  const row = conversation.integrationId
    ? await db.query.integration.findFirst({
        where: { id: conversation.integrationId },
        with: {
          conversations: {
            where: { id: conversation.id },
            with: {
              messages: {
                where: {
                  role: "guest",
                  externalMessageId: { isNotNull: true },
                },
                orderBy: { createdAt: "desc" },
                limit: 1,
              },
            },
          },
        },
      })
    : undefined;
  if (!row) throw new Error("This account is no longer connected.");

  const to = conversation.externalContactId;
  if (row.provider === "gmail") {
    return sendEmail(
      row,
      to,
      content,
      row.conversations[0]?.messages[0]?.externalMessageId,
    );
  }

  const lastGuestMessage = row.conversations[0]?.messages[0];
  // After 24 hours WhatsApp takes only a template that Meta approved.
  const needsTemplate =
    row.provider === "whatsapp" &&
    (!lastGuestMessage ||
      lastGuestMessage.createdAt < subHours(new Date(), 24));
  if (needsTemplate && template?.whatsappStatus !== "APPROVED") {
    throw new Error(
      "The guest last wrote more than 24 hours ago, so WhatsApp allows only an approved template.",
    );
  }

  const token = decrypt(row.accessToken);
  const parts =
    row.provider === "instagram" && type === "text"
      ? await instagramSplitter.splitText(content)
      : [content];

  let externalMessageId: string | undefined;
  for (const part of parts) {
    const res = await fetch(
      `https://graph.facebook.com/${process.env.GRAPH_VERSION}/${row.externalAccountId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          row.provider === "whatsapp"
            ? {
                messaging_product: "whatsapp",
                to,
                ...(needsTemplate && template
                  ? {
                      type: "template",
                      template: {
                        name: template.whatsappName,
                        language: {
                          code: templateLanguageCodes[template.language],
                        },
                        components: [
                          {
                            type: "body",
                            parameters: Object.entries(template.values).map(
                              ([parameter_name, text]) => ({
                                type: "text",
                                parameter_name,
                                text,
                              }),
                            ),
                          },
                        ],
                      },
                    }
                  : type === "image"
                    ? { type, image: { link: part } }
                    : { type, text: { body: part } }),
              }
            : {
                recipient: { id: to },
                ...(row.provider === "messenger" && {
                  messaging_type: "RESPONSE",
                }),
                message:
                  type === "image"
                    ? { attachment: { type: "image", payload: { url: part } } }
                    : { text: part },
              },
        ),
        signal: AbortSignal.timeout(15_000),
      },
    ).catch(() => null);
    if (!res) throw new Error("The message could not be sent. Try again.");
    const data = await res.json();
    if (!res.ok)
      throw new Error(data.error?.message ?? "The message could not be sent.");
    externalMessageId = data.message_id ?? data.messages?.[0]?.id;
  }
  return externalMessageId;
};
