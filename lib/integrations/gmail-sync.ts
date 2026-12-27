import { eq } from "drizzle-orm";
import { convert } from "html-to-text";

import { receiveMessage } from "@/lib/chat/receive";
import { db } from "@/lib/db/db";
import { integration } from "@/lib/db/schema";
import { openGmail, readEmail } from "./gmail";

type Email = Awaited<ReturnType<typeof readEmail>>;

const MAX_EMAIL_LENGTH = 5000;

const SKIPPED_LABELS = [
  "SENT",
  "SPAM",
  "DRAFT",
  "CATEGORY_PROMOTIONS",
  "CATEGORY_SOCIAL",
  "CATEGORY_FORUMS",
];

const isNotFound = (error: unknown) =>
  error instanceof Error && "status" in error && error.status === 404;

// Newsletters and automatic replies are not guests. The parser puts every List- header under "list".
const isAutomatic = ({ mail, labelIds }: Email) =>
  mail.headers.has("list") ||
  /bulk|list|junk/i.test(String(mail.headers.get("precedence") ?? "")) ||
  /auto-/i.test(String(mail.headers.get("auto-submitted") ?? "")) ||
  /no-?reply|mailer-daemon/i.test(mail.from?.text ?? "") ||
  labelIds.some((label) => SKIPPED_LABELS.includes(label));

const readContent = ({ mail }: Email) => {
  // The parser gives no text for an HTML email with a picture inside it.
  const body =
    mail.text ??
    convert(mail.html || "", {
      selectors: [{ selector: "img", format: "skip" }],
    });
  // The older emails quoted under a reply are already in the chat.
  const text = body
    .split(/\n(?=On [^\n]{5,200}\n?[^\n]{0,100}wrote:|>)/)[0]
    .trim();
  // Pictures inside the text, such as a logo in a signature, are left out.
  const files = mail.attachments
    .filter((item) => !item.related)
    .map((item) => item.filename ?? "file");

  return (
    [mail.subject, text, files.length && `Attachments: ${files.join(", ")}`]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, MAX_EMAIL_LENGTH) || "[empty email]"
  );
};

export const syncInbox = async (
  row: typeof integration.$inferSelect,
  latestHistoryId: string,
) => {
  const client = await openGmail(row);
  const ids = new Set<string>();
  let pageToken: string | undefined;
  try {
    do {
      const { data } = await client.users.history.list({
        userId: "me",
        startHistoryId: row.syncCursor ?? latestHistoryId,
        historyTypes: ["messageAdded"],
        labelId: "INBOX",
        pageToken,
      });
      for (const { messagesAdded } of data.history ?? []) {
        for (const { message } of messagesAdded ?? []) {
          if (message?.id) ids.add(message.id);
        }
      }
      pageToken = data.nextPageToken ?? undefined;
    } while (pageToken);
  } catch (error) {
    // Google forgets old changes after about a week, so start again from now.
    if (!isNotFound(error)) throw error;
  }

  for (const id of ids) {
    const email = await readEmail(client, id).catch((error) => {
      // Deleted before it could be read.
      if (isNotFound(error)) return null;
      throw error;
    });
    if (!email || isAutomatic(email)) continue;

    const sender = email.mail.from?.value[0];
    const address = sender?.address?.toLowerCase();
    if (!address || address === row.externalAccountId) continue;

    await receiveMessage(row, {
      contactId: address,
      contactName: sender?.name || undefined,
      externalMessageId: id,
      type: "text",
      content: readContent(email),
    });
  }
  await db
    .update(integration)
    .set({ syncCursor: latestHistoryId })
    .where(eq(integration.id, row.id));
};
