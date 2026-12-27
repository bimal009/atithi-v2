import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import { audioUploadSchema, imageUploadSchema } from "@/features/message/media";
import {
  requireAccess,
  requireAuth,
  requireOrganization,
  requirePlan,
  requireProperty,
  type PropertyVariables,
} from "@/lib/api/middleware";
import { ok } from "@/lib/api/response";
import { describeImage, transcribeAudio } from "@/lib/chat/ai/media";

// The chat reads photos and voice messages with the same two functions.
export const mediaRoutes = new Hono<{ Variables: PropertyVariables }>()
  .use(requireAuth, requireOrganization, requirePlan, requireAccess("inbox"))
  .post(
    "/image/:propertyId",
    zValidator("form", imageUploadSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const { file } = c.req.valid("form");
      const data = Buffer.from(await file.arrayBuffer()).toString("base64");
      const text = await describeImage(`data:${file.type};base64,${data}`, c.get("property").id);
      return ok(c, { text });
    },
  )
  .post(
    "/audio/:propertyId",
    zValidator("form", audioUploadSchema, (result) => {
      if (!result.success) throw result.error;
    }),
    requireProperty,
    async (c) => {
      const text = await transcribeAudio(await c.req.valid("form").file.arrayBuffer(), c.get("property").id);
      return ok(c, { text });
    },
  );
