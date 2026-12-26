import { PastMessage } from "./type";

export const FALLBACK_MESSAGE =
  "I'm sorry, someone from our team will get back to you soon.";

export const parsePastMessages = (messages: PastMessage[]): string =>
  messages
    .map(
      (msg) =>
        `${msg.role}: ${msg.type === "text" ? msg.content : `[${msg.type} sent]`}`,
    )
    .join("\n");
