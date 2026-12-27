import "server-only";

import { LangChainCallbackHandler } from "@posthog/ai/langchain";
import { after } from "next/server";
import { PostHog } from "posthog-node";

export const posthog = process.env.NEXT_PUBLIC_POSTHOG_KEY
  ? new PostHog(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
      waitUntil: (promise) => after(() => promise),
    })
  : null;

export const captureError = (
  error: unknown,
  properties: Record<string, string> = {},
) => {
  console.error(error);
  posthog?.captureException(error, {
    distinctId: properties.propertyId,
    properties,
  });
};

export const traceAi = (
  feature: string,
  propertyId?: string,
  conversationId?: string,
) =>
  posthog
    ? [
        new LangChainCallbackHandler({
          client: posthog,
          distinctId: propertyId,
          properties: { feature, propertyId, $ai_session_id: conversationId },
          options: { process_person_profile: false },
          privacyMode: true,
        }),
      ]
    : [];

// Voyage is called directly, so its calls are recorded here.
export const trackEmbedding = (
  propertyId: string,
  model: string,
  tokens: number,
  startedAt: number,
) => {
  posthog?.capture({
    distinctId: propertyId,
    event: "$ai_embedding",
    properties: {
      propertyId,
      feature: "knowledge",
      $ai_provider: "voyage",
      $ai_model: model,
      $ai_input_tokens: tokens,
      $ai_latency: (Date.now() - startedAt) / 1000,
      $process_person_profile: false,
    },
  });
};
