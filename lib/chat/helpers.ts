import { PastMessage } from "./type";

export const parsePastMessages = (messages: PastMessage[]): string =>
  messages
    .map(
      (msg) =>
        `${msg.role}: ${msg.type === "text" ? msg.content : `[${msg.type} sent]`}`,
    )
    .join("\n");
