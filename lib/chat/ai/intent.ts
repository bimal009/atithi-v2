import { AIMessage } from "@langchain/core/messages";
import { PastMessage } from "../type";
import { IntentResult, intentResultSchema } from "../../core/types";
import { parsePastMessages } from "../helpers";
import { chatModel } from "../model";

const intentModel = chatModel.withStructuredOutput(intentResultSchema, {
  method: "jsonSchema",
});
export const getIntent = async (
  message: string,
  pastMessages: PastMessage[],
): Promise<IntentResult> => {
  const context = parsePastMessages(pastMessages);

  try {
    const result = await intentModel.invoke(
      [
        [
          "system",
          `You classify messages sent by hotel guests. They may be in English, Nepali, Hindi, Romanized Nepali or Romanized Hindi. There may be several lines; classify them together.

intent (what the guest wants):
- check_availability: whether rooms are free on a date
- check_price: cost of a room or package
- book_room: wants to reserve a room
- view_booking: asks about their existing booking
- cancel_booking: wants to cancel an existing booking
- venue_booking: hall or venue for a wedding, party or meeting
- hotel_info: facilities, location, parking, food, wifi, check-in time, policies or photos of the property
- room_info: room types, beds, how many a room sleeps, what is in a room, or room photos
- talk_to_human: wants staff or a call, or has a complaint or urgent problem
- greeting: greetings, thanks, goodbyes, small talk, or questions about who the assistant is
- unclear: about a stay or the hotel, but you cannot tell which of the above they want
- unknown: nothing to do with the hotel, or gibberish

clarification: only when the intent is unclear, one short question that asks which they want, in the guest's language and script, such as "Do you want to check availability or make a booking?". Otherwise null.

type (how staff should treat it):
- important: complaint, urgent or payment problem, or wants a human
- customer: refers to their own existing booking
- lead: asks about price, availability, booking or venue
- spam: ads, scams or gibberish
- general: everything else

Rules:
- - A greeting plus a hotel request takes the request's intent. A greeting plus small talk stays greeting.
- With several requests, choose the highest: talk_to_human, then cancel_booking, then book_room or venue_booking, then questions.
- A request not to cancel is not cancel_booking.
- If more than one type fits, choose the highest: important, customer, lead, general.
- Classify only the new message. Use previous messages only to understand it. A short answer to a bot question keeps the intent of that conversation.`,
        ],
        [
          "human",
          `Previous messages:\n${context || "(none)"}\n\nNew message:\n${message}`,
        ],
      ],
      {
        callbacks: [
          {
            handleLLMEnd(output) {
              const generation = output.generations[0]?.[0];
              if (
                generation &&
                "message" in generation &&
                AIMessage.isInstance(generation.message)
              ) {
                console.log(
                  "model:",
                  generation.message.response_metadata.model_name,
                );
              }
            },
          },
        ],
      },
    );
    return result;
  } catch (error) {
    console.error("getIntent failed", error);
    return { intent: "unknown", type: "general", clarification: null };
  }
};
