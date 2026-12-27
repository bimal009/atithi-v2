import { type InferSelectModel } from "drizzle-orm";

import type { CreateMessage } from "@/features/message/schema";
import { db } from "@/lib/db/db";
import { conversation, type integration } from "@/lib/db/schema";
import { decrypt } from "@/lib/encrypt";
import { createMessage } from "./actions/message";
import { queueAnswer } from "./chat";

type Incoming = Pick<CreateMessage, "type" | "content"> & {
  contactId: string;
  contactName?: string;
  externalMessageId: string;
  replyToExternalId?: string;
};

// Messenger and Instagram send only an id. Meta shares names only with apps allowed to read them.
const getContactName = async (source: InferSelectModel<typeof integration>, contactId: string) => {
  const fields = source.provider === "instagram" ? "name,username" : "first_name,last_name";
  const profile = await fetch(`https://graph.facebook.com/${process.env.GRAPH_VERSION}/${contactId}?fields=${fields}`, {
    headers: { Authorization: `Bearer ${decrypt(source.accessToken)}` },
    signal: AbortSignal.timeout(3000),
  })
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null);
  return (
    profile?.name ||
    profile?.username ||
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    undefined
  );
};

// Every channel ends here: save the message, tell the team, and let the assistant answer.
export const receiveMessage = async (
  source: InferSelectModel<typeof integration>,
  { contactId, contactName, externalMessageId, replyToExternalId, type, content }: Incoming,
) => {
  const known = await db.query.conversation.findFirst({
    where: { propertyId: source.propertyId, channel: source.provider, externalContactId: contactId },
    with: { messages: { where: { externalMessageId }, limit: 1 } },
  });
  // Meta and Google sometimes send the same message again.
  if (known?.messages.length) return;

  const name =
    contactName ??
    known?.contactName ??
    (source.provider === "messenger" || source.provider === "instagram"
      ? await getContactName(source, contactId)
      : undefined);

  const [thread] = await db
    .insert(conversation)
    .values({
      propertyId: source.propertyId,
      channel: source.provider,
      integrationId: source.id,
      externalContactId: contactId,
      contactName: name,
      // Emails are answered by the team, because a mailbox also gets mail that is not from guests.
      handledBy: source.provider === "gmail" ? "staff" : "bot",
    })
    .onConflictDoUpdate({
      target: [conversation.propertyId, conversation.channel, conversation.externalContactId],
      set: { integrationId: source.id, contactName: name },
    })
    .returning();

  const original = replyToExternalId
    ? await db.query.message.findFirst({
        where: { conversationId: thread.id, externalMessageId: replyToExternalId },
        columns: { id: true },
      })
    : undefined;
  await createMessage({ type, content, replyToId: original?.id ?? null, externalMessageId }, thread.id, "guest");

  if (source.provider === "gmail") return;
  const found = await db.query.property.findFirst({
    where: { id: source.propertyId },
    with: { assistant: true },
  });
  if (found?.assistant) queueAnswer(thread, found, found.assistant);
};
