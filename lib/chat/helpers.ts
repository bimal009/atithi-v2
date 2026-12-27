import { PastMessage } from "./type";

export const FALLBACK_MESSAGE =
  "I'm sorry, someone from our team will get back to you soon.";

// Photos and voice messages are read by their transcript.
export const messageText = ({ type, content, transcript }: Pick<PastMessage, "type" | "content" | "transcript">) => {
  if (type === "text" || type === "link") return content;
  return transcript ? `[${type}] ${transcript}` : `[${type} sent]`;
};

export const parsePastMessages = (messages: PastMessage[]): string =>
  messages
    .map(
      (msg) =>
        `${msg.role}: ${messageText(msg)}`,
    )
    .join("\n");
