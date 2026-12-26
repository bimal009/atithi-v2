import {
  MemberVariables,
  requireAuth,
  requireMember,
} from "@/lib/api/middleware";
import { db } from "@/lib/db/db";
import { Hono } from "hono";

export const chatRoutes = new Hono<{
  Variables: MemberVariables;
}>()
  .use(requireAuth, requireMember)
  .get("/", async (c) => {
    const messages = await db.query.message.findMany({
      where: { conversationId: c.req.param("conversationId") },
    });
    return c.json(messages);
  });
