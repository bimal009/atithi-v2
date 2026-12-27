import "server-only";

import { auth, gmail, type gmail_v1 } from "@googleapis/gmail";
import { eq } from "drizzle-orm";
import { simpleParser } from "mailparser";
import { createTransport } from "nodemailer";

import { db } from "@/lib/db/db";
import { integration } from "@/lib/db/schema";
import { decrypt, encrypt } from "@/lib/encrypt";

type Integration = typeof integration.$inferSelect;

export const googleAuth = () =>
  new auth.OAuth2({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GMAIL_REDIRECT_URI,
  });

export const gmailClient = (client: ReturnType<typeof googleAuth>) =>
  gmail({ version: "v1", auth: client, timeout: 15_000 });

export const openGmail = async (row: Integration) => {
  const client = googleAuth();
  const accessToken = decrypt(row.accessToken);
  client.setCredentials({
    access_token: accessToken,
    refresh_token: decrypt(row.refreshToken!),
    expiry_date: row.accessTokenExpiresAt?.getTime(),
  });

  try {
    await client.getAccessToken();
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes("invalid_grant")) {
      throw error;
    }
    await db
      .update(integration)
      .set({ status: "expired", connected: false })
      .where(eq(integration.id, row.id));
    throw new Error(
      `${row.accountName} must be connected again from Integrations.`,
    );
  }

  const { access_token, expiry_date } = client.credentials;
  if (access_token && expiry_date && access_token !== accessToken) {
    await db
      .update(integration)
      .set({
        accessToken: encrypt(access_token),
        accessTokenExpiresAt: new Date(expiry_date),
      })
      .where(eq(integration.id, row.id));
  }
  return gmailClient(client);
};

export const readEmail = async (client: gmail_v1.Gmail, id: string) => {
  const { data } = await client.users.messages.get({
    userId: "me",
    id,
    format: "raw",
  });
  const mail = await simpleParser(Buffer.from(data.raw!, "base64url"));
  return { mail, threadId: data.threadId, labelIds: data.labelIds ?? [] };
};

export const watchInbox = async (row: Integration) => {
  const client = await openGmail(row);
  const { data } = await client.users.watch({
    userId: "me",
    requestBody: {
      topicName: process.env.GMAIL_PUBSUB_TOPIC,
      labelIds: ["INBOX"],
      labelFilterBehavior: "INCLUDE",
    },
  });
  await db
    .update(integration)
    .set({ connected: true, syncCursor: row.syncCursor ?? data.historyId })
    .where(eq(integration.id, row.id));
};

const composer = createTransport({ streamTransport: true, buffer: true });

export const sendEmail = async (
  row: Integration,
  to: string,
  text: string,
  lastMessageId?: string | null,
) => {
  const client = await openGmail(row);
  const last = lastMessageId
    ? await readEmail(client, lastMessageId).catch(() => null)
    : null;
  const subject = last?.mail.subject ?? "Your message";

  const { message } = await composer.sendMail({
    from: row.externalAccountId,
    to: { name: "", address: to },
    subject: !last || /^re:/i.test(subject) ? subject : `Re: ${subject}`,
    inReplyTo: last?.mail.messageId,
    references: last?.mail.messageId,
    text,
  });

  const { data } = await client.users.messages.send({
    userId: "me",
    requestBody: {
      raw: (message as Buffer).toString("base64url"),
      threadId: last?.threadId,
    },
  });
  return data.id ?? undefined;
};
